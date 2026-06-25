# Build audit

The repo arrived as a **seed**: a brief, the physics/visual reference docs, a
manifest, and an `index.html` that pointed at a `src/js/main.js` that did not yet
exist. This pass implemented the engine described by that seed and filled the
gaps. Below is what was present, what was added, and the open questions.

## Was present (seed, kept verbatim)

- `README.md`, `repo_seed.txt`, `context.manifest.json`
- `docs/math-reference.md`, `docs/visual-targets.md`
- `index.html` (only the overlay text + a favicon were touched)

## Added — runtime

| File | Why |
|------|-----|
| `src/js/main.js` | WebGL2 harness the seed `index.html` already referenced but didn't ship: shader loading with `#include` resolution, LUT upload, uniforms, input, regime switching, render loop. |
| `src/js/spectral_color.js` | Local fallback for the consumed `spectral_color` module: wavelength→RGB, spectrum integrator, and the 1-D LUT (the `1d_ramp` canon). |
| `src/js/voronoi.js` | CPU mirror of the consumed `voronoi_systems` domain field, for tests/examples. |
| `src/js/regimes.js` | The four brief regimes + a fifth (`boulder`) as parameter presets. |
| `src/glsl/common.vert` | Fullscreen-triangle vertex shader. |
| `src/glsl/lib/{common,spectral,voronoi,bragg}.glsl` | Shared uniforms, hashing, spectral fetch, and the Bragg/lamellar/multilayer/Fresnel math. |
| `src/glsl/opal-play.glsl` | Engine 1 — Bragg diffraction across Voronoi domains (the brief's headline). |
| `src/glsl/labradorescence.glsl` | Engine 2 — lamellar interference, blue-gold schiller. |
| `src/glsl/nacre-sheen.glsl` | Engine 3 — multilayer interference, pastel sheen. |
| `src/glsl/boulder-matrix.glsl` | Engine 4 — opal veins in ironstone. |

All four engines named in the README/manifest are implemented. Every regime in
`docs/visual-targets.md` has a matching preset.

## Added — examples, tests, meta

- `examples/` — five focused snippets (3 Node truecolor, 2 standalone HTML),
  including a dependency-free single-file opal (`minimal-opal.html`). See
  `examples/README.md`.
- `test/smoke.mjs` — CPU-side asserts (spectral, Bragg, Voronoi) + a static check
  that every GLSL `#include` resolves. `npm test`.
- `package.json`, `.gitignore`, `LICENSE`, `docs/architecture.md`.

## Verification

- `npm test` — 20/20 pass.
- All five regimes were compiled and rendered in headless Chromium (WebGL2 via
  SwiftShader); no shader compile/link errors; each regime was visually checked
  against its `visual-targets.md` description and tuned (nacre exposure,
  black-opal patchiness).

## Decisions worth knowing

- **Bragg geometry is artistic, not metrological.** θ is built from the mouse/time
  tilt and the per-domain orientation so the *play* is lively and controllable;
  it is not a calibrated goniometer. The wavelengths and index values are physical
  (`n_eff = 1.44` opal, `1.55` feldspar, `1.68` aragonite); the mapping from
  "mouse position" to "angle" is a feel choice.
- **Vendored dependencies.** `spectral_color`/`voronoi_systems` are consumed per
  the manifest but shipped here as local fallbacks so the repo runs alone. To wire
  the real shared modules, replace `src/js/spectral_color.js` and the Voronoi
  lib/JS.
- **Serve, don't `file://`.** Shaders are fetched at runtime (see
  `docs/architecture.md`); `npm start` runs a static server.

## Open / could-do-next

- A small dat.GUI-style control panel to live-tune `sphere_spacing`,
  `domain_scale`, etc. (currently per-regime presets only).
- Real CIE colour-matching-function integration in `spectral_color` (current fit
  is the smooth Bruton approximation).
- Optional FCC vs HCP lattice selection per domain (manifest mentions both; the
  engine currently treats domains as a single effective-d lattice).
- Touch/gyroscope angle drive for mobile.
