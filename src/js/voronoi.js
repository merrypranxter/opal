// voronoi.js
// ----------------------------------------------------------------------------
// Local fallback for the `voronoi_systems` dependency — the domain field that
// the opal physics is layered onto. The live render computes Voronoi per-pixel
// in GLSL (src/glsl/lib/voronoi.glsl); this CPU mirror exists for tests,
// examples, and any tooling that needs domain parameters off the GPU.
// ----------------------------------------------------------------------------

function hash21(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
function hash22(x, y) {
  return [hash21(x, y), hash21(x + 41.3, y - 17.1)];
}

/**
 * Sample the domain field at point (x, y) in domain space.
 * @param {number} x
 * @param {number} y
 * @param {number} [jitter=1] 0 = grid, 1 = fully random
 * @returns {{id:[number,number], center:[number,number], f1:number, edge:number}}
 */
export function voronoiDomain(x, y, jitter = 1) {
  const nx = Math.floor(x), ny = Math.floor(y);
  const fx = x - nx, fy = y - ny;
  let f1 = 8, f2 = 8, id = [nx, ny], center = [nx, ny];

  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const [ox, oy] = hash22(nx + i, ny + j);
      const cx = i + ox * jitter, cy = j + oy * jitter;
      const d = Math.hypot(cx - fx, cy - fy);
      if (d < f1) {
        f2 = f1; f1 = d;
        id = [nx + i, ny + j];
        center = [nx + i + ox * jitter, ny + j + oy * jitter];
      } else if (d < f2) {
        f2 = d;
      }
    }
  }
  return { id, center, f1, edge: f2 - f1 };
}

/**
 * Deterministic per-domain physical parameters from a cell id.
 * @param {[number,number]} id
 * @param {number} baseD centre spacing, nm
 * @param {number} spreadD +/- spread, nm
 * @param {number} randomness 0..1
 */
export function domainParams(id, baseD, spreadD, randomness) {
  const h = hash21(id[0], id[1]);
  const ho = hash21(id[0] + 3.1, id[1] + 9.7);
  const hz = hash21(id[0] - 1.7, id[1] + 5.3);
  const hs = hash21(id[0] + 7.3, id[1] + 7.3);   // mirrors GLSL hash21(id + 7.3)
  // Mirror the GLSL parameter *formulas* (src/glsl/lib/voronoi.glsl). The hash
  // primitives differ between CPU and GPU, so values are not bit-identical to a
  // given on-screen pixel — but the mappings (ranges, smoothstep bounds) match,
  // so the statistics the examples/tests rely on line up with the renderer.
  return {
    d: baseD + (h - 0.5) * 2 * spreadD * randomness,
    orient: ho * Math.PI * 2,
    tiltBias: (hz - 0.5) * randomness,
    strength: smoothstep(0.15 * randomness, 0.35 + 0.4 * (1 - randomness), hs),
  };
}

// GLSL-style smoothstep, so the CPU strength curve matches the shader's.
function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1e-6)));
  return t * t * (3 - 2 * t);
}
