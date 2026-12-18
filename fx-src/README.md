# GENTAGAI 3D overlay

`gentagai3d.js` is bundled with three.js into `public/fx/gentagai3d.js` (one IIFE) and
loaded after page load by a tiny inline script in `public/index.html`. It never touches
React state. Without WebGL it still does tilt, glare, sparks and cursor glow.

Rebuild (from a folder that has `three` and `esbuild`; do NOT install into this repo):

    cp fx-src/gentagai3d.js gentagai3d.src.js
    npx esbuild gentagai3d.src.js --bundle --minify --format=iife --target=es2019 --outfile=<repo>/public/fx/gentagai3d.js
