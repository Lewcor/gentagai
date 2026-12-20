# GENTAGAI 3D overlay

`gentagai3d.js` is bundled with three.js into `public/fx/gentagai3d.js` (one IIFE) and
loaded after page load by a tiny inline script in `public/index.html`. It never touches
React state. Without WebGL it still does tilt, glare, sparks and cursor glow.

Rebuild (from a folder that has `three` and `esbuild`; do NOT install into this repo):

    cp fx-src/gentagai3d.js gentagai3d.src.js
    npx esbuild gentagai3d.src.js --bundle --minify --format=iife --target=es2019 --outfile=<repo>/public/fx/gentagai3d.js

## gantag-forge.js (public landing page scene)

`gantag-forge.js` is the immersive scene behind the landing page (`src/landing.jsx`). It is bundled the same way
(from a folder that has `three`, `esbuild`):

    cp fx-src/gantag-forge.js gantag-forge.src.js
    npx esbuild gantag-forge.src.js --bundle --minify --format=iife --target=es2019 --outfile=<repo>/public/fx/gantag-forge.js

API: `window.__gantagForge.mount(canvas) -> { setPos(p), state, dispose(), ready }`. `p` is a float chapter position
(0 = home ... 9 = enter) computed from scroll by the page. The page works without it (reduced motion, Motion toggle
off, no WebGL) because all content is plain DOM. Fonts (Unbounded 900, JetBrains Mono 400/600) are self-hosted in `public/fonts`.
