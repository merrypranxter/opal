// examples/play-of-color.mjs
// ----------------------------------------------------------------------------
// The "play" itself, as a number: sweep the viewing angle and count how many
// domains are flashing at each step. Demonstrates why motion is essential —
// a static opal is dead; the *change* in the active set is the effect.
//
// Run:  node examples/play-of-color.mjs
// ----------------------------------------------------------------------------

import { voronoiDomain, domainParams } from '../src/js/voronoi.js';
import { braggWavelength, LAMBDA_MIN, LAMBDA_MAX } from '../src/js/spectral_color.js';

const GRID = 40, DOMAIN_SCALE = 0.05;
const BASE_D = 220, SPREAD = 100, RANDOMNESS = 0.8;

// collect the unique domains visible on screen once
const domains = new Map();
for (let y = 0; y < GRID; y++) {
  for (let x = 0; x < GRID; x++) {
    const u = (x / GRID - 0.5) * 1.6, v = (y / GRID - 0.5);
    const dm = voronoiDomain(u / DOMAIN_SCALE, v / DOMAIN_SCALE, 0.9);
    const key = dm.id.join(',');
    if (!domains.has(key)) domains.set(key, domainParams(dm.id, BASE_D, SPREAD, RANDOMNESS));
  }
}
const all = [...domains.values()];

function activeAt(theta) {
  let n = 0;
  for (const dp of all) {
    if (dp.strength < 0.2) continue;
    const lambda = braggWavelength(dp.d, theta, 1, 1.44);
    if (lambda >= LAMBDA_MIN && lambda <= LAMBDA_MAX) n++;
  }
  return n;
}

console.log(`\n  Sweeping viewing angle across ${all.length} domains:\n`);
console.log('  angle   active   ' + ' '.repeat(8) + 'flashing domains');
console.log('  ' + '-'.repeat(50));

let prev = activeAt((10 * Math.PI) / 180);
for (let deg = 10; deg <= 90; deg += 5) {
  const a = activeAt((deg * Math.PI) / 180);
  const bar = '█'.repeat(a);
  const delta = a - prev; prev = a;
  const arrow = delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : ' 0';
  console.log(`  ${String(deg).padStart(3)}°   ${String(a).padStart(3)}  (${arrow.padStart(3)})  ${bar}`);
}
console.log('\n  The active set rises and falls as the angle changes — that churn is the play.\n');
