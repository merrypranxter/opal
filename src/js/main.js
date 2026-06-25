// main.js
// ----------------------------------------------------------------------------
// WebGL2 harness for opal_play_of_color. Draws a single fullscreen triangle and
// runs one of the structural-colour fragment engines. Shaders are authored as
// .glsl files with `#include` directives that are resolved at load time; the
// spectral LUT comes from spectral_color.js (the "1d_ramp" canon).
//
// Controls:  mouse — tilt the stone   |   scroll — zoom (macro <-> overview)
//            keys 1–5 — switch regime  |   space — pause/resume the auto-orbit
// ----------------------------------------------------------------------------

import { createSpectralTexture } from './spectral_color.js';
import { REGIMES, REGIME_KEYS, DEFAULT_REGIME } from './regimes.js';

const GLSL_BASE = 'src/glsl/';
const UNIFORMS = [
  'u_resolution', 'u_time', 'u_mouse', 'u_zoom', 'u_spectral',
  'u_domainScale', 'u_sphereSpacing', 'u_spacingRange', 'u_specularStrength',
  'u_domainRandomness', 'u_bodyTone', 'u_angleDrive',
];

// --- shader loading with #include resolution --------------------------------
const _srcCache = new Map();

async function fetchText(url) {
  if (_srcCache.has(url)) return _srcCache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`failed to load ${url}: ${res.status}`);
  const txt = await res.text();
  _srcCache.set(url, txt);
  return txt;
}

// recursively inline `#include "lib/foo.glsl"` (paths relative to GLSL_BASE)
async function resolveIncludes(src, seen = new Set()) {
  const lines = src.split('\n');
  const out = [];
  for (const line of lines) {
    const m = line.match(/^\s*#include\s+"([^"]+)"/);
    if (m) {
      const path = GLSL_BASE + m[1];
      if (seen.has(path)) continue;           // include-once guard
      seen.add(path);
      const inc = await fetchText(path);
      out.push(`// >>> ${m[1]}`);
      out.push(await resolveIncludes(inc, seen));
      out.push(`// <<< ${m[1]}`);
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

function compile(gl, type, src, label) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    console.error(`shader compile error (${label}):\n${log}\n--- source ---\n` +
      src.split('\n').map((l, i) => `${i + 1}: ${l}`).join('\n'));
    throw new Error(`compile failed: ${label}`);
  }
  return sh;
}

async function buildProgram(gl, vertSrc, fragFile) {
  const FRAG_HEADER = '#version 300 es\nprecision highp float;\n';
  let frag = await fetchText(GLSL_BASE + fragFile);
  frag = FRAG_HEADER + await resolveIncludes(frag);

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, vertSrc, 'common.vert'));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, frag, fragFile));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error('link failed: ' + gl.getProgramInfoLog(prog));
  }

  const loc = {};
  for (const u of UNIFORMS) loc[u] = gl.getUniformLocation(prog, u);
  return { prog, loc };
}

// --- app --------------------------------------------------------------------
async function main() {
  const canvas = document.getElementById('gl');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) { document.body.innerHTML = '<p style="color:#fff;padding:2em">WebGL2 not available.</p>'; return; }

  const vertSrc = await fetchText(GLSL_BASE + 'common.vert');
  const spectral = createSpectralTexture(gl, 256);

  // a program per distinct shader file (cached)
  const programs = new Map();
  async function programFor(file) {
    if (!programs.has(file)) programs.set(file, await buildProgram(gl, vertSrc, file));
    return programs.get(file);
  }

  // state
  const state = {
    regime: DEFAULT_REGIME,
    mouse: [0.5, 0.5],
    targetMouse: [0.5, 0.5],
    zoom: 0.0,
    targetZoom: 0.0,
    paused: false,
    startTime: performance.now(),
  };
  let active = await programFor(REGIMES[state.regime].shader);

  // input
  window.addEventListener('mousemove', (e) => {
    state.targetMouse = [e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight];
  });
  window.addEventListener('wheel', (e) => {
    state.targetZoom = Math.min(1, Math.max(0, state.targetZoom + Math.sign(e.deltaY) * -0.08));
  }, { passive: true });
  window.addEventListener('keydown', async (e) => {
    if (e.code === 'Space') { state.paused = !state.paused; return; }
    const name = REGIME_KEYS[e.code];
    if (name) {
      state.regime = name;
      const prog = await programFor(REGIMES[name].shader);
      // guard against out-of-order resolution from rapid key presses: only
      // adopt this program if its regime is still the selected one
      if (state.regime !== name) return;
      active = prog;
      const r = REGIMES[name];
      state.targetZoom = r.zoomBias ?? 0.0;   // reset zoom so it doesn't bleed across regimes
      updateOverlay();
    }
  });

  function updateOverlay() {
    const el = document.getElementById('overlay');
    if (el) el.firstChild.nodeValue =
      `opal_play_of_color | 1:black_opal 2:labradorite 3:nacre 4:macro 5:boulder | regime:${state.regime} | move:tilt  scroll:zoom`;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  resize();
  updateOverlay();

  // render loop
  function frame() {
    // ease inputs
    state.mouse[0] += (state.targetMouse[0] - state.mouse[0]) * 0.08;
    state.mouse[1] += (state.targetMouse[1] - state.mouse[1]) * 0.08;
    state.zoom     += (state.targetZoom - state.zoom) * 0.08;

    const r = REGIMES[state.regime];
    const t = state.paused ? state._pausedT ?? 0 : (performance.now() - state.startTime) / 1000;
    if (!state.paused) state._pausedT = t; else state.startTime = performance.now() - t * 1000;

    const { prog, loc } = active;
    gl.useProgram(prog);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, spectral);
    gl.uniform1i(loc.u_spectral, 0);

    gl.uniform2f(loc.u_resolution, canvas.width, canvas.height);
    gl.uniform1f(loc.u_time, t);
    gl.uniform2f(loc.u_mouse, state.mouse[0], state.mouse[1]);
    gl.uniform1f(loc.u_zoom, state.zoom);
    gl.uniform1f(loc.u_domainScale, r.domainScale);
    gl.uniform1f(loc.u_sphereSpacing, r.sphereSpacing);
    gl.uniform1f(loc.u_spacingRange, r.spacingRange);
    gl.uniform1f(loc.u_specularStrength, r.specularStrength);
    gl.uniform1f(loc.u_domainRandomness, r.domainRandomness);
    gl.uniform3fv(loc.u_bodyTone, r.bodyTone);
    gl.uniform1f(loc.u_angleDrive, r.angleDrive ?? 0.0);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

main().catch((e) => {
  console.error(e);
  document.body.insertAdjacentHTML('beforeend',
    `<pre style="color:#f88;padding:1em;white-space:pre-wrap">${e.message}\n\n` +
    `If you opened this as a file:// URL, shaders can't be fetched — serve it instead:\n` +
    `  python3 -m http.server   (then open http://localhost:8000)</pre>`);
});
