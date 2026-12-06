# Force Layout Explorer

Interactive teaching tool for exploring how d3 force parameters shape a force-directed network layout.
One synthetic network (60 nodes, 5 groups, fixed seed) and a control panel for each d3 force:
center, many-body, link, collide, position X/Y and radial, plus the simulation's alpha and velocity settings.
Every change stops the simulation and reruns it from the same start layout at alpha = 1.

Static site: plain HTML, CSS and JavaScript, no build step. d3 v7.9.0 loads from cdn.jsdelivr.net.

## Files
- `public/index.html`: page and control panel markup
- `public/css/style.css`: styles (light and dark)
- `public/js/app.js`: network generator, controls, simulation
- `wrangler.jsonc`: Cloudflare Workers config (serves `public/` as static assets)

## Run locally
```
npx serve public        # or: cd public && python3 -m http.server
```

## Deploy on Cloudflare
Import the repo under Workers & Pages, then use:
- Build command: (leave empty)
- Deploy command: `npx wrangler deploy` (the default)

`wrangler.jsonc` tells Wrangler to serve the `public/` folder. The Worker name in the dashboard must match `name` in `wrangler.jsonc`.

Or from your own machine: `npx wrangler deploy`

© 2026 Peter Bak · [VisualAnalytics](https://visualanalytics.co.il)
