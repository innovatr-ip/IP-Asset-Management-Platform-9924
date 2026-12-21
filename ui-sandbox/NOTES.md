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
npm run build
```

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
- Still to decide: which Pro shell to base the layout on. Candidates:
  Dashboard Shell 9, Dashboard Shell 13 and the agency dashboard
  ("Good morning, Priya"). Blocked on 2026-12-21: the licence variables
  weren't set in the cloud environment, so no Pro item could be installed.
