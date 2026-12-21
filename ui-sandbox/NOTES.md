# UI sandbox

Throwaway project for choosing a Shadcn Studio layout, colours and components
before the real single-file build. Never merged into the client app.

## Setup that works

- Vite 6, React 19, TypeScript, Tailwind CSS v4, shadcn CLI 4.24.1.
- shadcn initialised with the Radix base and the Nova preset. Shadcn Studio's
  registry serves this style (`radix-nova`).
- Shadcn Studio registries are configured in `components.json`. Pro items read
  `EMAIL` and `LICENSE_KEY` from the environment (or an untracked `.env`).
- The build inlines everything into `dist/index.html` with vite-plugin-singlefile.

## Reinstalling the Shadcn Studio files

Shadcn Studio blocks, pages and their assets are git-ignored: the licence
forbids publishing them, and this repository is public. After cloning:

```bash
npm install
npx shadcn@4.24.1 add @shadcn-studio/dashboard-shell-01 -y
npm install @tanstack/react-table@^8
python3 scripts/place_page.py https://shadcnstudio.com/r/radix-nova/dashboard-shell-01.json src/pages/DashboardShell01.tsx

# Pro shells (needs EMAIL and LICENSE_KEY). --overwrite is needed because the
# CLI otherwise stops on an overwrite prompt even with -y; it only toggles
# "use client" lines in tracked ui/ files, so revert those with git checkout.
for n in 09 13 15; do
  npx shadcn@4.24.1 add @ss-blocks/dashboard-shell-$n -y --overwrite
  python3 scripts/place_page.py https://shadcnstudio.com/r/blocks/radix-nova/dashboard-shell-$n.json src/pages/DashboardShell$n.tsx
done
git checkout src/components/ui

# Strip remote fonts and images, recolor Shells 13 and 15 teal (rerun after every reinstall)
python3 scripts/studio_offline_teal.py

npm run build                                   # MV&G sample
VITE_PAGE=DashboardShell15 npm run build        # one Studio page, teal palette
npm run build:shell15                           # MV&G sample on the Shell 15 look
```

### Shadcn Studio MCP server (optional)

Works in a cloud session. Register it once per machine (user scope):

```bash
claude mcp add --transport stdio shadcn-studio-mcp --scope user -- npx -y shadcn-studio-mcp "API_KEY=$LICENSE_KEY" "EMAIL=$EMAIL"
B=https://cdn.shadcnstudio.com/ss-assets/mcp/instructions
curl -fsSL $B/claude-instructions.md -o CLAUDE.md
curl --create-dirs -fsSL -o .claude/commands/cui.md $B/claude-command-cui.md \
  -o .claude/commands/rui.md $B/claude-command-rui.md -o .claude/commands/ftc.md $B/claude-command-ftc.md
```

Run the two `curl` lines inside `ui-sandbox/`. `CLAUDE.md` and `.claude/` are
git-ignored here. The /cui, /rui and /ftc commands load when Claude Code starts
in `ui-sandbox/`. Note: Studio's CLAUDE.md tells the agent to run whole
workflows without stopping to ask, so review what /cui installs afterwards.

## Gotchas found

1. **Page files are skipped in Vite.** Shell and page items target Next.js's
   `app/` folder, so `shadcn add` installs their parts but not the page itself.
   Place it with:
   `python3 scripts/place_page.py https://shadcnstudio.com/r/radix-nova/<item>.json src/pages/<Name>.tsx`
2. **Pin @tanstack/react-table to v8.** The CLI installs v9, which breaks the
   data table blocks.
3. **Demo images load from cdn.shadcnstudio.com.** Dashboard Shell 1 requests
   11 images (avatars, logos, product shots). They must be removed or embedded
   before anything ships offline.
4. **`place_page.py` used to fail on a fresh clone** because `src/pages/` is
   git-ignored and doesn't exist. It now creates the folder. It also adds
   `email` and `license_key` from the environment to the request, so it works
   for Pro pages too.
5. **Pro access needs `EMAIL` and `LICENSE_KEY` set as environment variables**
   in the cloud environment's settings (or a local `.env`). Without them the
   registry answers `401 Access denied: License key and email are required`.
   A network secret doesn't help: the registry reads them from the query
   string, not from a header.
6. **The MCP server's API key is the licence key.** On 2026-12-21 the
   `SHADCN_MCP_API_KEY` variable held the whole onboarding command line
   (`claude mcp add ... API_KEY=... EMAIL=...`) instead of the key, so the
   server answered "Your license key or email is invalid" for Pro block details
   (the free block list still worked). The key inside that command is the same
   as `LICENSE_KEY`, so register the server with `API_KEY=$LICENSE_KEY`. The
   variable can be removed or fixed in the environment settings.
7. **Tailwind skips git-ignored files.** Tailwind v4 doesn't scan paths in
   `.gitignore`, so Studio pages built with almost no styles. `src/index.css`
   now names them with `@source`.
8. **Studio code needs the ES2022 lib** (`Array.prototype.at`). `tsconfig.app.json`
   targets ES2022.
9. **Shells 13 and 15 load fonts from Google Fonts** (Onest and Geist) and Shell
   15 loads team photos from cdn.shadcnstudio.com. `studio_offline_teal.py`
   removes both; avatars fall back to initials or a blank circle.
10. **`VITE_PAGE` picks the page through a Vite alias** (`@page` in
   `vite.config.ts`), so only that page is bundled. Pages are looked up in
   `src/pages/` (Studio, git-ignored) and `src/mvg/shell15/` (ours).
11. **`src/mvg/shell15/` needs the Studio files to build.** It's ours and
   tracked, but it imports Shell 15's tokens and `Panel`. So `tsconfig.app.json`
   excludes it and `npm run build:shell15` type-checks it separately with
   `tsconfig.shell15.json`. A fresh clone without Studio files still passes
   `npm run build`.

## Offline check (Dashboard Shell 1, free)

- Builds to one 1 MB HTML file. No script errors.
- Geist font is bundled, so no remote font request.
- Only network requests: the 11 CDN images above.
- No sideways scrolling at 390 px phone width. The sidebar collapses to a menu.

## MV&G sample dashboard

`src/mvg/` holds a dashboard laid out like Dashboard Shell 1 but built from
plain shadcn/ui parts, filled with the figures the current MV&G Console shows
for its demo data. The figures are copied, not calculated, and the page says
so. It has four candidate palettes and a light/dark switch in the header.

- Zero network requests, no script errors, no sideways scrolling at 390 px.
- On phones the tier column folds under the project name so margin stays visible.

## Style decisions so far

- **Accent color: teal.** Light mode `oklch(0.5 0.1 190)`, dark mode
  `oklch(0.75 0.11 190)`. Button text contrast is 5.3:1 in light mode and
  8.5:1 in dark mode.
- **Status colors** (same in every palette): positive `oklch(0.5 0.13 155)`,
  caution `oklch(0.55 0.12 65)`, negative `oklch(0.55 0.2 27)`. Each is at
  least 5:1 on white. Caution was darkened because the first amber failed
  the 4.5:1 minimum for text.
- **Font:** Geist, embedded in the file.
- **Layout: Dashboard Shell 15** (the agency dashboard, `dashboard-shell-15`),
  chosen by the user on 2026-12-21 from the comparison below.

## MV&G on Shell 15 (`src/mvg/shell15/MvgShell15.tsx`)

Our own page in Shell 15's look: it imports Shell 15's theme tokens and `Panel`
card, and writes its own header, figure tiles and sections. Shell 15's header
and footer aren't used because they carry its demo brand, notifications and
event search. Build with `npm run build:shell15`.

- Every figure comes from `src/mvg/sample-data.ts`. Nothing is calculated,
  compared or counted. Bar lengths are drawing scales only and aren't shown as
  figures.
- Margin colors and tier badges use the same rules as `MvgDashboard.tsx`
  (below 0 negative, below 20% caution, otherwise positive).
- Sections: revenue, portfolio margin, yield per hour, overhead per hour;
  projects (labor cost, margin bar from a zero line, tier); team (loaded hourly
  cost, initials); overhead (per year, per employee, per hour).
- Left out because the sample has no data for them: period changes ("up
  10.2%"), the date range picker, revenue over time, the goal gauge, the
  calendar, the task board, deliverables and team hours. They can come back
  once real MV&G data for them exists.
- Light and dark theme switch in the header. Section tabs jump to sections.
- 719 KB single file. Zero network requests, no script errors, no sideways
  scrolling at 1440 px or 390 px, in light and dark.

## Pro shell comparison (2026-12-21)

All three installed with the licence, recolored teal with
`studio_offline_teal.py` and built with `VITE_PAGE`. Each: zero network
requests, no script errors, no sideways scrolling at 1440 px or 390 px. Figures
are Studio demo data, not MV&G data.

| | Dashboard Shell 9 | Dashboard Shell 13 | Dashboard Shell 15 |
|---|---|---|---|
| Studio's description | Activity and project tracking | Subscription revenue ("Tally") | Agency workspace ("Fieldwork", "Good morning, Priya") |
| Frame | Classic left sidebar and top bar, plain shadcn tokens | Floating icon dock, large gradient hero with a goal gauge | Icon rail, top tabs, glossy raised cards |
| Fits MV&G | Gantt-style timeline, project list, user table; closest to the current console | Goal gauge, per-plan tabs and weekly trend fit a portfolio margin view | Revenue billed, billable hours and profit margin cards, revenue vs plan, team hours; closest in subject |
| Theming | Follows the global palette directly | Own ember palette, recolored by hue; hero gradient now teal | Own indigo palette (`--fw-*`), recolored; secondary series (sky, green, pink) left as is |
| Weight and risk | Lightest. Studio's widget images (card logos) are blank, show alt text | Heavy custom CSS and motion; dock covers content on phones in full-page captures | Heaviest (calendar, drag board, motion). Demo numbers are random on each load |

Note: Studio registry name for the agency dashboard is `dashboard-shell-15`
(added 2026-12-18, tagged `agency-dashboard`).
