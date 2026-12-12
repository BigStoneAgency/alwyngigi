# Alwyn Gigi — Portfolio

Architect, architectural visualiser and photographer.

Static site: plain HTML, CSS and JavaScript, no build step.

- `index.html` — the page
- `depth.js` — the 3D depth gallery (three.js), lightbox, clay-to-final slider
- `lib/three.min.js` — three.js r160
- `fonts/` — Space Grotesk and Cormorant Garamond (self-hosted)
- `t/` — 1400px textures for the 3D gallery
- `i/` — full-size renders, photographs, portrait and clay model

## Run locally

Open with any static server (textures load with `fetch`, so opening the file directly may block them):

```
python3 -m http.server 8000
```

then visit http://localhost:8000

## GitHub Pages

Settings → Pages → Deploy from a branch → `main` / root.
