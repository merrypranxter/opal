# Examples

Small, focused snippets that exercise one idea each. The Node ones print to a
truecolor terminal; the HTML ones run in a browser (serve the repo first — see
the root README).

| File | Run | Shows |
|------|-----|-------|
| `bragg-spectrum.mjs` | `node examples/bragg-spectrum.mjs [d_nm]` | Bragg's law: how a single domain's flash colour shifts blue→red as the angle changes, and goes dark when it leaves the visible band. |
| `domain-field.mjs` | `node examples/domain-field.mjs` | The Voronoi domain field as an ASCII opal — each cell its own spacing, colour solved per domain, abrupt seams. The patchy look. |
| `play-of-color.mjs` | `node examples/play-of-color.mjs` | The *play* as a number: how many domains are flashing at each viewing angle. Demonstrates why motion is the effect. |
| `spectral-ramp.html` | open in browser | The 1-D spectral LUT (`spectral_color`) that every shader samples. |
| `minimal-opal.html` | open in browser | The entire idea in one dependency-free file: Voronoi domains + Bragg, mouse-driven. ~80 lines. Paste-and-run. |

The Node examples import directly from `../src/js/` — they share the exact
`spectral_color` and `voronoi` code the live renderer uses, so they're also a
sanity check that those modules behave.
