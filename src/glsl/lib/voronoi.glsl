// lib/voronoi.glsl
// Domain field. opal_play_of_color *consumes* `voronoi_systems`; this is the
// local fallback implementation so the engine stands alone. It returns, for a
// point p:
//   .xy  = the offset to the winning cell's feature point (for stable per-cell hashing)
//   .z   = F1  (distance to nearest feature point)
//   .w   = F2 - F1  (border distance — small near a domain edge => abrupt seam)
// plus the integer cell id via out param.

struct Domain {
    vec2  id;       // integer lattice coord of the owning cell (hash key)
    vec2  center;   // feature-point position in domain space
    float f1;       // nearest distance
    float edge;     // F2 - F1, the "patchiness" border metric
};

// jitter controls how irregular the cells are (0 = grid, 1 = fully random)
Domain voronoiDomain(vec2 p, float jitter) {
    vec2 n = floor(p);
    vec2 f = fract(p);

    float f1 = 8.0, f2 = 8.0;
    vec2  bestId = n;
    vec2  bestCenter = n;

    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = hash22(n + g) * jitter;
            vec2 cellPoint = g + o;             // relative to f
            float d = length(cellPoint - f);
            if (d < f1) {
                f2 = f1;
                f1 = d;
                bestId = n + g;
                bestCenter = n + g + o;
            } else if (d < f2) {
                f2 = d;
            }
        }
    }

    Domain dm;
    dm.id     = bestId;
    dm.center = bestCenter;
    dm.f1     = f1;
    dm.edge   = f2 - f1;
    return dm;
}

// Per-domain physical parameters, derived deterministically from the cell id.
// Returns: x = lattice spacing d (nm), yzw = orientation axis / phase seeds.
struct DomainParams {
    float d;            // lattice spacing, nm
    float orient;       // in-plane lattice orientation, radians
    float tiltBias;     // per-domain tilt offset (breaks global symmetry)
    float strength;     // per-domain brightness (some domains are "dead")
    float order;        // diffraction order weight
};

DomainParams domainParams(vec2 id, float baseD, float spreadD, float randomness) {
    vec3 h = hash23(id);
    DomainParams dp;
    dp.d        = baseD + (h.x - 0.5) * 2.0 * spreadD * randomness;
    dp.orient   = h.y * TAU;
    dp.tiltBias = (h.z - 0.5) * randomness;
    // a fraction of domains are "common opal" — disordered, no flash
    dp.strength = smoothstep(0.15 * randomness, 0.35 + 0.4 * (1.0 - randomness), hash21(id + 7.3));
    dp.order    = 1.0;
    return dp;
}
