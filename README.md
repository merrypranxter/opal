# opal_play_of_color

> gemstone structural color. opal is a lattice of equal silica spheres that bragg-diffracts light into flashing patches of pure spectrum; labradorite's lamellae interfere into a sweeping blue-gold schiller; nacre stacks aragonite into a soft sheen. the color flashes and shifts as the stone turns.

## run it

Shaders are fetched at runtime, so serve the folder (don't open `index.html` as a
`file://` URL):

```bash
npm start            # python3 -m http.server 8000  → open http://localhost:8000
npm test             # CPU-side physics asserts + GLSL #include check
```

**Controls:** move the mouse to tilt the stone · scroll to zoom (macro ↔ overview)
· keys **1–5** switch regime · **space** pauses the auto-orbit.

See [`docs/architecture.md`](docs/architecture.md) for the pipeline,
[`docs/AUDIT.md`](docs/AUDIT.md) for what was built from the seed, and
[`examples/`](examples/) for runnable snippets.

## what it does

Simulates gemstone structural color through domain-based Bragg diffraction. Each color domain (Voronoi cell) has its own sphere spacing and orientation. As the viewing angle changes, different domains satisfy Bragg's law and flash on/off — the "play of color." Three distinct mechanisms: opal (Bragg), labradorite (lamellar interference), nacre (multilayer).

**Distinct from `thin_film_iridescence`, `structural_color`, `cuttlefish_chromatics`** — specific gem lattice mechanisms (Bragg / lamellar). **Consumes `voronoi_systems`.**

## the math

**Bragg's law:** 2·d·sinθ = m·λ
- d = spacing between lattice planes (sphere spacing for opal, lamellar thickness for labradorite)
- θ = angle between incident light and lattice planes
- m = diffraction order
- λ = wavelength that diffracts

**Per-domain:** each Voronoi cell has its own d (sphere spacing) and orientation. At a given viewing angle, some domains satisfy Bragg → they flash with color. Others don't → dark. As the angle shifts, the active domains change → the play.

**Opal:** d ≈ 150–350nm (silica spheres). Color shifts from blue (small d) to red (large d) as angle changes.
**Labradorite:** d ≈ 100–150nm (lamellar thickness). Blue-gold schiller sweep.
**Nacre:** d ≈ 250–300nm (aragonite platelets). Soft pastel iridescence.

## engines

- `opal-play.glsl` — Voronoi domain field, Bragg diffraction per domain, angle-driven flash
- `labradorescence.glsl` — lamellar interference, blue-gold schiller sweep
- `nacre-sheen.glsl` — mother-of-pearl multilayer iridescence, soft pastel
- `boulder-matrix.glsl` — opal veins in dark ironstone (boulder-opal aesthetic)

## aesthetic regimes

- **black_opal** — vivid play-of-color flecks on a dark body, flashing as it tilts
- **labradorite_flash** — blue-gold schiller sweeping across as angle changes
- **nacre_shell** — soft mother-of-pearl iridescent sheen
- **opal_macro** — extreme close-up, cellular color-domain mosaic, slow shift

## parameters

```
domain_scale: 0.01–0.1 (Voronoi cell size relative to screen)
sphere_spacing_range: 150–350nm (opal), 100–150nm (labradorite), 250–300nm (nacre)
body_tone: black | white | crystal (opal background)
angle_drive: mouse | time | auto (how the viewing angle changes)
mechanism: opal | labradorite | nacre
```

## controls

- **Mouse move** — change viewing angle (tilts the stone, domains flash)
- **Scroll** — zoom (macro vs. overall view)
- **Keys 1-4** — switch regime

## palette

Spectral play-of-color via `spectral_color` on black/white/crystal body. Labradorite: blue-gold. Nacre: pastel pink/blue/green. Derived from Bragg's law, not hand-picked.

## gotchas

- Opal = **Bragg diffraction across DOMAINS** — use Voronoi cells, each with its own spacing/orientation. The patchy play is the defining feature.
- The **flash/shift with angle** is essential — static = dead opal. The viewing angle must change for the play to happen.
- Labradorite uses lamellar interference (different mechanism from Bragg), producing a broad schiller sweep rather than discrete patches.
- Needs `spectral_color` AND `voronoi_systems` (the domain field).

## ecosystem

**Consumes:** `spectral_color`, `voronoi_systems`  
**Consumed by:** none  
**≠:** `thin_film_iridescence`, `structural_color`, `cuttlefish_chromatics` (flag distinct)  
**Pairs with:** `minerals`, `crystalline`, `gyroid_lattice`
