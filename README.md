# themery* — a living UI/UX theme library

Don't know what your next website should look like? Open this gallery, browse **live demos** of the freshest 2026 design aesthetics, pick one, and steal it.

Every theme is a real, self-contained landing page rendered live inside its card — not a screenshot.

## Run it

No build step, no install. Either:

- **Just open `index.html`** in your browser (double-click), or
- serve it for best results (clipboard, fonts, etc.):

  ```powershell
  cd "F:\TOOLS\unny uiux"
  python -m http.server 8080
  # then open http://localhost:8080
  ```

Google Fonts load from the network; offline you get the fallback stacks.

## What's inside

| | |
|---|---|
| `index.html` | The gallery shell — search (`Ctrl K`), category/color/scheme filters, day–night–auto mode, live hover-scrolling previews, quick view with viewport toggle, copy-CSS-tokens, saved collection + compare |
| `assets/themes-data.js` | The theme manifest — one entry per theme |
| `themes/<slug>/index.html` | One full live demo page per theme |

Ships with 16 themes built from June-2026 trend research: Liquid Glass, Bento Box, Neo Brutal, Dopamine Pop, Kinetic Ink, Neon Dusk, Paper Grain, Chrome Y2K, Off-Grid, Quiet Editorial, Soft Touch, Blueprint Mono, Sticker Bomb, Terra Firma, Transformative Teal, and Dark Matter.

## Add your own theme

Easiest way: click **“+ Add theme”** in the gallery header — it generates both files for you. Manually:

1. Create `themes/your-slug/index.html` — any self-contained HTML page (include a small `← Gallery` link back to `../../index.html`).
2. Add one entry to the array in `assets/themes-data.js`:

   ```js
   {
     slug: "your-slug",           // must match the folder name
     name: "Your Theme",
     vibe: "One line about how it feels.",
     category: "minimal",         // minimal | bold | playful | dark | retro | futuristic | elegant | experimental
     base: "light",               // light | dark
     colors: ["#111", "#222", "#f50", "#fd6", "#fff"],   // shown as palette dots + skeleton + filters
     font: "Inter",               // display font name
     tags: ["warm", "saas"],      // searchable
     dateAdded: "2026-06-11",     // shows a NEW badge for 14 days
     featured: null               // or 1..n to pin into the featured row
   },
   ```
3. Refresh. That's it.

## Niceties

- **Hover a card** → the live preview slow-scrolls through the page, and the gallery's accent color morphs to that theme's accent.
- **Quick view** → click any preview; `←`/`→` flips through themes, viewport toggle previews mobile/tablet/desktop, swatches copy hex on click, and *Copy CSS tokens* gives you a ready `:root` block.
- **♥ Save** themes, then **⇆ Compare** up to three side by side, live.
- Filters, search, sort, and the open theme all live in the URL — refresh-safe and shareable.
- The motion toggle (✦) and `prefers-reduced-motion` both calm every animation, including the hover-scroll.
