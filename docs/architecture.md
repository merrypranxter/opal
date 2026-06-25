# Architecture

A single fullscreen fragment pass per frame. No FBO ping-pong, no compute — all
the structural-colour physics happens per pixel in one shader, composited over a
body tone with a glassy/metallic finish on top. This matches the `canon` in
`context.manifest.json` (`fbo_ping_pong: false`, `additive_blend: true`,
`1d_ramp: spectral_color.js`, `post_finisher: true`).

```
index.html
  └─ src/js/main.js              WebGL2 harness: loads shaders, runs the loop
       ├─ src/js/spectral_color.js   wavelength→RGB, bakes the 1-D spectral LUT
       ├─ src/js/regimes.js          the 5 presets (params per aesthetic regime)
       └─ src/js/voronoi.js          CPU mirror of the domain field (tests/examples)

  src/glsl/
       common.vert                 fullscreen triangle from gl_VertexID
       lib/common.glsl             shared uniforms, hashes, spectral LUT fetch
       lib/spectral.glsl           GLSL wavelength→RGB fallback
       lib/voronoi.glsl            per-pixel Voronoi domains + per-domain params
       lib/bragg.glsl              Bragg / lamellar / multilayer / Fresnel math
       opal-play.glsl              engine: Bragg across Voronoi domains
       labradorescence.glsl        engine: lamellar interference (schiller)
       nacre-sheen.glsl            engine: multilayer interference (pastel)
       boulder-matrix.glsl         engine: opal veins in ironstone
```

## Shader loading & `#include`

GLSL has no native include. `main.js` fetches each engine `.glsl`, recursively
inlines `#include "lib/…"` (include-once guarded), prepends
`#version 300 es` + `precision highp float;`, then compiles. The fragment engines
therefore read as standalone files but share `lib/`. Because shaders are fetched,
**the page must be served over HTTP** — opening `index.html` as a `file://` URL
will fail to load the shaders (main.js prints a hint if that happens).

## The pipeline, per pixel

1. **Domain** — map screen UV (aspect-corrected, zoom-scaled) into domain space
   and find the owning Voronoi cell (`lib/voronoi.glsl`). `F2−F1` gives a border
   metric used to draw abrupt seams — the *patchy* look.
2. **Domain parameters** — hash the cell id into a lattice spacing `d`,
   orientation, and an order/strength (some domains are "common opal" — dead).
3. **Physics** — build a viewing angle θ from the mouse/time tilt relative to the
   domain orientation, then apply the mechanism (`lib/bragg.glsl`):
   - opal → Bragg `2·d·sinθ = mλ`, integrated against the spectral LUT;
   - labradorite → `cos²` two-beam interference, broad schiller sweep;
   - nacre → N-layer coherent reflectance, soft pastel.
4. **Gate** — a domain only flashes when its peak is in-band *and* its planes are
   oriented to catch the current view. As the tilt changes the active set churns
   — that churn is the *play of colour*.
5. **Composite + finish** — over the body tone, add the glassy/metallic specular
   and a vignette.

## Colour comes from physics

No colour is hand-picked. Every visible hue is a wavelength produced by Bragg's
law or interference, mapped through the `spectral_color` LUT. `regimes.js` only
sets physical ranges (sphere spacing, domain scale, body tone), not colours.

## Dependencies

The brief says this repo *consumes* `spectral_color` and `voronoi_systems`. Both
are vendored here as local fallbacks (`src/js/spectral_color.js`,
`src/glsl/lib/voronoi.glsl` + `src/js/voronoi.js`) so the project runs stand-alone;
swap in the shared modules by replacing those files and the LUT/​domain calls.
