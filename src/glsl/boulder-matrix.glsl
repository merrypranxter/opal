// boulder-matrix.glsl  —  opal veins in dark ironstone (boulder opal)
//
// Precious opal fills thin fractures in a dark iron-oxide host rock. The dark
// body throws the play-of-colour into high contrast; the veins branch and wind
// like frozen lightning. Same Bragg-domain physics as opal-play, but masked to
// a fracture network over a brown ironstone matrix.

#include "lib/common.glsl"
#include "lib/spectral.glsl"
#include "lib/voronoi.glsl"
#include "lib/bragg.glsl"

in  vec2 v_uv;
out vec4 fragColor;

// --- value noise / fbm for the ironstone and fracture field ------------------
float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1, 0));
    float c = hash21(i + vec2(0, 1));
    float d = hash21(i + vec2(1, 1));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return s;
}

vec2 viewTilt() {
    vec2 m = u_mouse * 2.0 - 1.0;
    vec2 a = vec2(sin(u_time * 0.3), cos(u_time * 0.25)) * 0.7;
    return mix(m, a, u_angleDrive);
}

// reuse the opal flash (compact form)
vec3 opalFlash(DomainParams dp, vec2 tilt) {
    vec2 axis = vec2(cos(dp.orient), sin(dp.orient));
    // safe normalize: guard the zero-length tilt against 0/0 -> NaN
    float align = dot(tilt / max(length(tilt), 1e-4), axis);
    float theta = clamp(0.5 + 0.5 * align * length(tilt) + dp.tiltBias, 0.04, 0.97);
    float sinT  = sin(theta * 0.5 * PI);
    float peak  = braggWavelength(dp.d, N_OPAL, sinT, dp.order);
    float width = mix(45.0, 18.0, dp.strength);
    vec3 c = vec3(0.0); float wsum = 0.0;
    const int N = 12;
    for (int i = 0; i < N; i++) {
        float l = mix(LAMBDA_MIN, LAMBDA_MAX, (float(i) + 0.5) / float(N));
        float w = braggResponse(l, peak, width);
        c += spectralRGB(l) * w; wsum += w;
    }
    c /= max(wsum, 1e-3);
    float inBand = braggResponse(peak, clamp(peak, LAMBDA_MIN, LAMBDA_MAX), 60.0);
    return c * inBand * dp.strength;
}

void main() {
    vec2 uv = (v_uv * u_resolution - 0.5 * u_resolution) / u_resolution.y;
    uv *= mix(1.6, 0.4, u_zoom);

    vec2 tilt = viewTilt();

    // ironstone matrix: rough dark-brown rock
    float rock = fbm(uv * 3.5 + 5.0);
    vec3 matrix = mix(vec3(0.16, 0.09, 0.04), vec3(0.06, 0.035, 0.02), rock);
    matrix += 0.04 * fbm(uv * 18.0) * vec3(1.0, 0.7, 0.4);   // grain

    // fracture network: ridged noise -> thin veins where |fbm-0.5| is small
    float warp = fbm(uv * 1.3 + tilt * 0.3);
    float ridge = abs(fbm(uv * 2.2 + warp * 1.5) - 0.5);
    float vein = smoothstep(0.06, 0.0, ridge);              // 1 inside a vein
    // branching detail
    vein *= smoothstep(0.45, 0.7, fbm(uv * 6.0 + 20.0));

    // opal colour inside the veins
    vec2 p = uv / max(u_domainScale, 1e-3);
    Domain dm = voronoiDomain(p, 0.6 + 0.4 * u_domainRandomness);
    DomainParams dp = domainParams(dm.id, u_sphereSpacing, u_spacingRange, u_domainRandomness);
    vec3 flash = opalFlash(dp, tilt);
    float seam = smoothstep(0.0, 0.05, dm.edge);
    flash *= mix(0.5, 1.0, seam);

    vec3 col = matrix + vein * flash * 2.4;

    // wet-look specular on the veins
    vec2 hl = tilt * 0.4;
    float spec = exp(-dot(uv - hl, uv - hl) * 4.0) * vein;
    col += spec * 0.3 * u_specularStrength;

    col *= 1.0 - 0.28 * dot(uv, uv);
    fragColor = vec4(max(col, 0.0), 1.0);
}
