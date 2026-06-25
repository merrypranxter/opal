// examples/bragg-spectrum.mjs
// ----------------------------------------------------------------------------
// "What colour does an opal domain flash, and how does it shift with angle?"
//
// Walks the viewing angle from grazing to normal for a fixed sphere spacing,
// solving Bragg's law at each step and printing the diffracted wavelength with
// a truecolor swatch. Run:  node examples/bragg-spectrum.mjs [d_nm]
// ----------------------------------------------------------------------------

import { braggWavelength, wavelengthToRGB, LAMBDA_MIN, LAMBDA_MAX } from '../src/js/spectral_color.js';

const d = Number(process.argv[2]) || 220;   // sphere spacing, nm
const n = 1.44;                              // effective index of opal

function swatch([r, g, b]) {
  const c = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255);
  return `\x1b[48;2;${c(r)};${c(g)};${c(b)}m   \x1b[0m`;
}

console.log(`\nopal domain — sphere spacing d = ${d}nm,  n_eff = ${n}\n`);
console.log('  angle   λ_peak     visible?   colour');
console.log('  ' + '-'.repeat(44));

for (let deg = 10; deg <= 90; deg += 8) {
  const theta = (deg * Math.PI) / 180;
  const lambda = braggWavelength(d, theta, 1, n);
  const visible = lambda >= LAMBDA_MIN && lambda <= LAMBDA_MAX;
  const rgb = visible ? wavelengthToRGB(lambda, 0.8) : [0.05, 0.05, 0.05];
  const tag = visible ? 'flash ' : '· dark';
  console.log(
    `  ${String(deg).padStart(3)}°   ${lambda.toFixed(0).padStart(4)}nm    ${tag.padEnd(8)}  ${swatch(rgb)}`
  );
}

console.log(`\n  As the stone tilts, the peak sweeps blue→red; when it leaves`);
console.log(`  [${LAMBDA_MIN}, ${LAMBDA_MAX}]nm the domain goes dark — that on/off is the play.\n`);
