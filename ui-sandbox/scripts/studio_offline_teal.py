"""Make installed Shadcn Studio shells work offline and recolor them teal.

Usage: python3 scripts/studio_offline_teal.py
Edits the git-ignored Studio files in place (src/pages and
src/components/shadcn-studio/blocks); run it again after every reinstall.

- Removes Google Fonts <link> tags and points font stacks at the embedded Geist.
- Blanks cdn.shadcnstudio.com image URLs so avatars fall back to initials.
- Shells 13 and 15 hard-code their own palettes (ember and indigo). Colors in
  that hue family are turned to teal; warm or cool tinted greys become neutral.
  The accent and loss colors are mapped to the values chosen in NOTES.md.
"""
import math, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent / "src"

# Exact values from NOTES.md
TEAL_LIGHT = (0.5, 0.1, 190)
TEAL_DARK = (0.75, 0.11, 190)
NEGATIVE = (0.55, 0.2, 27)

# Per shell: files, source hue range to turn teal, and exact overrides (lowercase hex -> oklch)
SHELLS = {
    "13": {
        "files": ["pages/DashboardShell13.tsx", "components/shadcn-studio/blocks/dashboard-shell-13"],
        "hues": (15, 80),
        "exact": {"#e6461a": TEAL_LIGHT, "#ff6a3d": TEAL_DARK, "#c8280f": NEGATIVE, "#ff6b57": (0.7, 0.17, 27)},
        "keep_vars": ["--tl-loss", "--tl-loss-soft"],
    },
    "15": {
        "files": ["pages/DashboardShell15.tsx", "components/shadcn-studio/blocks/dashboard-shell-15"],
        "hues": (255, 310),
        "exact": {"#6461ee": TEAL_LIGHT, "#6c6af2": TEAL_LIGHT, "#8583f6": TEAL_DARK},
        "keep_vars": [],
    },
}


def srgb_to_oklch(r, g, b):
    def lin(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = lin(r), lin(g), lin(b)
    l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
    m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
    s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
    l, m, s = (x ** (1 / 3) if x >= 0 else -((-x) ** (1 / 3)) for x in (l, m, s))
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360


def oklch_to_srgb(L, C, H):
    A, B = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
    s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3
    rgb = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    def enc(c):
        c = c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
        return c
    return tuple(enc(c) for c in rgb)


def in_gamut(L, C, H):
    return all(-0.0005 <= c <= 1.0005 for c in oklch_to_srgb(L, C, H))


def to_hex(L, C, H):
    while C > 0 and not in_gamut(L, C, H):
        C -= 0.002
    return "#" + "".join(f"{round(min(max(c, 0), 1) * 255):02x}" for c in oklch_to_srgb(L, max(C, 0), H))


def recolor(rgb, cfg, hexval=None):
    if hexval and hexval in cfg["exact"]:
        return to_hex(*cfg["exact"][hexval])
    L, C, H = srgb_to_oklch(*rgb)
    lo, hi = cfg["hues"]
    if C < 0.004:
        return None
    if C < 0.035:  # tinted grey -> neutral
        return to_hex(L, 0, 0)
    if lo <= H <= hi:
        return to_hex(L, min(C, 0.12), 190)
    return None


def process_shell(cfg):
    paths = []
    for f in cfg["files"]:
        p = ROOT / f
        paths += sorted(p.rglob("*.ts*")) if p.is_dir() else [p]
    for p in paths:
        if not p.exists():
            continue
        src = p.read_text()
        # protect loss colors set through named variables
        protected = {}
        for var in cfg["keep_vars"]:
            for m in re.finditer(re.escape(var) + r":(#[0-9a-fA-F]{6})", src):
                protected[m.group(1).lower()] = True

        def hex_sub(m):
            h = m.group(0).lower()
            if h in protected and h not in cfg["exact"]:
                return m.group(0)
            new = recolor(tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)), cfg, h)
            return new or m.group(0)

        def rgb_sub(m):
            sep = m.group(2)
            new = recolor((int(m.group(1)), int(m.group(3)), int(m.group(4))), cfg)
            if not new:
                return m.group(0)
            nr, ng, nb = (int(new[i:i + 2], 16) for i in (1, 3, 5))
            return f"rgb({nr}{sep}{ng}{sep}{nb}"

        out = re.sub(r"#[0-9a-fA-F]{6}(?![0-9a-fA-F])", hex_sub, src)
        out = re.sub(r"rgb\((\d+)([_ ])(\d+)\2(\d+)", rgb_sub, out)
        if out != src:
            p.write_text(out)
            print(f"recolored {p.relative_to(ROOT)}")


def strip_remote():
    files = list((ROOT / "pages").glob("*.tsx")) + list((ROOT / "components/shadcn-studio").rglob("*.ts*"))
    for p in files:
        src = p.read_text()
        out = re.sub(r"[ \t]*<link rel='(preconnect|stylesheet)' href=(\{FONTS_URL\}|'https://fonts\.[^']+')[^>]*/>\n", "", src)
        geist = """export const SANS = 'font-[family-name:"Geist_Variable",ui-sans-serif,system-ui,sans-serif]'"""
        out = re.sub(r"export const SANS = .*", lambda m: geist, out)
        out = re.sub(r"'https://cdn\.shadcnstudio\.com/[^']*'", "''", out)
        out = re.sub(r"`\$\{IMAGES\}/[^`]*`", "''", out)
        # the font URL and image base are unused now; drop them so noUnusedLocals passes
        out = re.sub(r"^\s*FONTS_URL,\n", "", out, flags=re.M)
        out = re.sub(r"\{ FONTS_URL, ", "{ ", out)
        out = re.sub(r"^const IMAGES = .*\n", "", out, flags=re.M)
        if out != src:
            p.write_text(out)
            print(f"stripped remote assets from {p.relative_to(ROOT)}")
        left = re.findall(r"https://(?:cdn\.shadcnstudio\.com|fonts\.g)[^'\"`\s]*", out)
        if left:
            print(f"  still remote in {p.relative_to(ROOT)}: {sorted(set(left))[:5]}")


if __name__ == "__main__":
    strip_remote()
    for cfg in SHELLS.values():
        process_shell(cfg)
