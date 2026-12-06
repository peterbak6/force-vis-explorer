# Force Layout Explorer

Interactive teaching tool for exploring how d3 force parameters shape a force-directed network layout.
One synthetic network (60 nodes, 5 groups, fixed seed) and a control panel for each d3 force:
center, many-body, link, collide, position X/Y and radial, plus the simulation's alpha and velocity settings.
Every change stops the simulation and reruns it from the same start layout at alpha = 1.

Static site: plain HTML, CSS and JavaScript, no build step. d3 v7.9.0 loads from cdn.jsdelivr.net.

## Files
- `index.html`: page and control panel markup
- `css/style.css`: styles (light and dark)
- `js/app.js`: network generator, controls, simulation

## Run locally
```
npx serve .        # or: python3 -m http.server
```

## Deploy on Cloudflare Pages
Connect the repo, then use:
- Framework preset: None
- Build command: (leave empty)
- Build output directory: `/`

Or upload directly: `npx wrangler pages deploy . --project-name force-vis-explorer`

© 2026 Peter Bak · [VisualAnalytics](https://visualanalytics.co.il)
