# HegoBerria kiosk app

Menu/ardoise dashboard built with React, TypeScript and Vite, designed to run smoothly both on desktop and in kiosk mode (e.g. Raspberry Pi displays).

## Stack

- React 19 + TypeScript
- Vite 7 for dev/build
- Tailwind CSS 4 for styling
- Supabase (auth + realtime data)

## Scripts

```bash
npm run dev      # start Vite in dev mode
npm run build    # type-check + optimized production build
npm run preview  # serve the production build locally
npm run lint     # eslint over the whole repo
```

## Kiosk mode

Append `?kiosk=true` to the URL to enable the lightweight kiosk experience. In this mode the app:

- Locks the header to the top and shows a large digital clock
- Runs automatic scrolling + tab rotation without reloading the page
- Switches to simplified visuals (no heavy gradients/shadows)
- Disables editing controls so the kiosk stays read-only
- Skips realtime diagnostic overlays

### Tips for Raspberry Pi deployments

- Use Chromium/Chrome in fullscreen (`--kiosk`) and pin the tab with `?kiosk=true`
- Keep a wired connection when possible; Supabase realtime updates are already throttled client-side
- Clear the browser cache with `localStorage.clear()` if you need to reset locally cached menu data

## Performance features

- **Local caching**: both Carte and Ardoises lists hydrate instantly from `localStorage` while a silent refresh updates them in the background.
- **Lazy loaded sections**: the Carte and Ardoises tabs are split into separate chunks and only loaded when needed.
- **Reduced motion**: the `kiosk-mode` class strips expensive animations, shadows and overlays when the kiosk flag is present.
- **Efficient realtime**: Supabase listeners now update cached data incrementally instead of forcing full refetches or page reloads.
- **Lean timers**: kiosk auto-scroll uses `requestAnimationFrame` and stops all timers as soon as the mode changes or the component unmounts.

## Development notes

- Environment variables follow the standard Vite `import.meta.env` pattern; copy `.env.example` to `.env.local` and fill in your Supabase keys.
- Permissions checks are skipped entirely in kiosk mode to avoid extra network round-trips.
- When adjusting kiosk timings, tweak the `tabsConfig` array inside `AppContent.tsx`.

Feel free to adapt these defaults to your deployment constraints. PRs welcome! 
