// test/smoke.mjs
// Dependency-free smoke tests for the CPU-side modules and a static check that
// every GLSL #include resolves to a real file. Run: node test/smoke.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  wavelengthToRGB, buildSpectralRamp, braggWavelength,
  spectrumToRGB, LAMBDA_MIN, LAMBDA_MAX,
} from '../src/js/spectral_color.js';
import { voronoiDomain, domainParams } from '../src/js/voronoi.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log(`  \x1b[32m✓\x1b[0m ${name}`); }
  else { fail++; console.log(`  \x1b[31m✗ ${name}\x1b[0m`); }
}

console.log('\nspectral_color');
{
  const [r, g, b] = wavelengthToRGB(470);
  ok('470nm reads blue (b > r)', b > r);
  ok('555nm reads green (g dominant)', (() => { const c = wavelengthToRGB(555); return c[1] >= c[0] && c[1] >= c[2]; })());
  ok('660nm reads red (r > b)', wavelengthToRGB(660)[0] > wavelengthToRGB(660)[2]);
  ok('out-of-band -> black', wavelengthToRGB(300).every((c) => c === 0));
  ok('ramp is 256*4 bytes', buildSpectralRamp(256).length === 256 * 4);
  ok('ramp alpha = 255', buildSpectralRamp(8)[3] === 255);
  const white = spectrumToRGB(() => 1); // flat spectrum -> roughly neutral
  ok('flat spectrum integrates to non-zero', white.some((c) => c > 0.1));
}

console.log('\nbragg physics');
{
  // d=200nm, θ=90° (normal to planes), n=1.44 -> λ = 2*200*1.44 = 576nm (green)
  const lambda = braggWavelength(200, Math.PI / 2, 1, 1.44);
  ok('d=200nm normal incidence ≈ 576nm', Math.abs(lambda - 576) < 1);
  ok('larger d -> longer λ (blue→red with size)',
    braggWavelength(320, Math.PI / 2) > braggWavelength(160, Math.PI / 2));
  ok('grazing angle -> shorter λ', braggWavelength(300, 0.3) < braggWavelength(300, Math.PI / 2));
}

console.log('\nvoronoi domain field');
{
  const dm = voronoiDomain(3.3, 7.7, 0.9);
  ok('returns id/center/f1/edge', dm.id.length === 2 && dm.edge >= 0 && dm.f1 >= 0);
  ok('same point -> same domain (deterministic)',
    JSON.stringify(voronoiDomain(3.3, 7.7, 0.9).id) === JSON.stringify(dm.id));
  const dp = domainParams(dm.id, 220, 100, 0.8);
  ok('domain spacing within base±spread', dp.d >= 220 - 100 && dp.d <= 220 + 100);
  ok('orientation in [0, 2π]', dp.orient >= 0 && dp.orient <= Math.PI * 2 + 1e-6);
}

console.log('\nglsl includes resolve');
{
  const glslDir = join(ROOT, 'src', 'glsl');
  const files = readdirSync(glslDir).filter((f) => f.endsWith('.glsl'));
  let allResolve = true, checked = 0;
  for (const f of files) {
    const src = readFileSync(join(glslDir, f), 'utf8');
    for (const m of src.matchAll(/#include\s+"([^"]+)"/g)) {
      checked++;
      const target = join(glslDir, m[1]);
      if (!existsSync(target)) { allResolve = false; console.log(`     missing: ${m[1]} (in ${f})`); }
    }
  }
  ok(`all ${checked} #include targets exist`, allResolve);
  ok('common.vert present', existsSync(join(glslDir, 'common.vert')));
  for (const eng of ['opal-play.glsl', 'labradorescence.glsl', 'nacre-sheen.glsl', 'boulder-matrix.glsl'])
    ok(`engine ${eng} present`, existsSync(join(glslDir, eng)));
}

console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
