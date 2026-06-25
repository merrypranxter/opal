// examples/domain-field.mjs
// ----------------------------------------------------------------------------
// Renders the Voronoi domain field to the terminal as an ASCII opal: each cell
// gets its own sphere spacing, and at a fixed viewing angle we Bragg-solve its
// colour. Cells whose peak is visible "flash" (truecolor block); others are dark
// matrix. Shows the patchy, per-domain structure that defines opal.
//
// Run:  node examples/domain-field.mjs
// ----------------------------------------------------------------------------

import { voronoiDomain, domainParams } from '../src/js/voronoi.js';
import { braggWavelength, wavelengthToRGB, LAMBDA_MIN, LAMBDA_MAX } from '../src/js/spectral_color.js';

const W = 64, H = 30;
const DOMAIN_SCALE = 0.06;      // cell size
const BASE_D = 230, SPREAD = 100, RANDOMNESS = 0.8;
const theta = (55 * Math.PI) / 180;   // fixed viewing angle for this snapshot

function blk([r, g, b]) {
  const c = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255);
  return `\x1b[48;2;${c(r)};${c(g)};${c(b)}m \x1b[0m`;
}

let out = '';
let flashing = 0, total = 0;
const seenCells = new Set();

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    // aspect-correct screen coords -> domain space
    const u = (x / W - 0.5) * 1.6;
    const v = (y / H - 0.5);
    const dm = voronoiDomain(u / DOMAIN_SCALE, v / DOMAIN_SCALE, 0.9);
    const dp = domainParams(dm.id, BASE_D, SPREAD, RANDOMNESS);

    const key = dm.id.join(',');
    if (!seenCells.has(key)) { seenCells.add(key); total++; }

    // per-domain angle wobble so neighbours differ
    const lambda = braggWavelength(dp.d, theta + (dp.orient - Math.PI) * 0.05, 1, 1.44);
    const visible = lambda >= LAMBDA_MIN && lambda <= LAMBDA_MAX && dp.strength > 0.2;

    if (dm.edge < 0.03) { out += '\x1b[48;2;0;0;0m \x1b[0m'; continue; } // seam
    if (visible) {
      flashing++;
      out += blk(wavelengthToRGB(lambda, 0.8).map((c) => c * dp.strength));
    } else {
      out += '\x1b[48;2;10;10;12m \x1b[0m'; // dark body
    }
  }
  out += '\n';
}

console.log('\n  Voronoi domain field  (each cell = one opal domain)\n');
console.log(out);
console.log(`  ~${total} domains in view, ${((flashing / (W * H)) * 100).toFixed(0)}% of pixels flashing at θ=55°.`);
console.log('  Tilt the real stone (the WebGL build) and a different set lights up.\n');
