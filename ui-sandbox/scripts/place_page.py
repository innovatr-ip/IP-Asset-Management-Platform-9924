"""Place a Shadcn Studio registry:page file into a Vite project.

Usage: place_page.py <registry-item-url-or-json-file> <output.tsx>
Rewrites registry import paths to the project's aliases and replaces
<IconPlaceholder lucide='X' ... /> with <X ... /> imported from lucide-react.
"""
import json, re, sys, urllib.request

url, out = sys.argv[1], sys.argv[2]
item = json.load(open(url)) if not url.startswith("http") else json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "shadcn"})))
page = next(f for f in item["files"] if f["type"] == "registry:page")
src = page["content"]

src = src.replace("@/registry/radix/ui/", "@/components/ui/")
src = src.replace("@/registry/radix/components/blocks/", "@/components/shadcn-studio/blocks/")
src = src.replace("@/registry/radix/hooks/", "@/hooks/")
src = re.sub(r"^import \{ IconPlaceholder \} from .*\n", "", src, flags=re.M)

icons = set()
def swap(m):
    attrs = m.group(1)
    name = re.search(r"lucide='([^']+)'", attrs).group(1)
    icons.add(name)
    rest = re.sub(r"\s*(lucide|tabler|hugeicons|phosphor|remixicon)='[^']*'", "", attrs)
    return f"<{name}{rest}"
src = re.sub(r"<IconPlaceholder((?:\s+[a-zA-Z]+=(?:'[^']*'|\"[^\"]*\"|\{[^}]*\}))*)", swap, src)

if icons:
    src = f"import {{ {', '.join(sorted(icons))} }} from 'lucide-react'\n" + src
open(out, "w").write(src)
left = re.findall(r"@/registry/[^'\"]+", src)
print(f"wrote {out}: {len(icons)} icons; unresolved registry imports: {left}")
