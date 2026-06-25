// labradorescence.glsl  —  lamellar interference (the blue-gold schiller)
//
// Labradorite is NOT Bragg. Alternating feldspar lamellae (~100–150nm) act as a
// two-beam interferometer in the bulk. The result is a broad, smooth sweep of
// colour — typically deep blue into warm gold — that moves across the surface
// as the angle changes, rather than the patchy flecks of opal. Domains are
// large and similarly oriented, so the sweep stays coherent.

#include "lib/common.glsl"
#include "lib/spectral.glsl"
#include "lib/voronoi.glsl"
#include "lib/bragg.glsl"

in  vec2 v_uv;
out vec4 fragColor;

vec2 viewTilt() {
    vec2 m = u_mouse * 2.0 - 1.0;
    vec2 a = vec2(sin(u_time * 0.25), cos(u_time * 0.2)) * 0.7;
    return mix(m, a, u_angleDrive);
}

// integrate the two-beam response across the band to get the schiller colour
vec3 schiller(float d, float cosTheta) {
    vec3 c = vec3(0.0);
    float wsum = 0.0;
    const int SAMPLES = 16;
    for (int i = 0; i < SAMPLES; i++) {
        float l = mix(LAMBDA_MIN, LAMBDA_MAX, (float(i) + 0.5) / float(SAMPLES));
        float w = lamellarIntensity(l, d, N_FELD, cosTheta);
        c    += spectralRGB(l) * w;
        wsum += w;
    }
    return c / max(wsum, 1e-3);
}

void main() {
    vec2 uv = (v_uv * u_resolution - 0.5 * u_resolution) / u_resolution.y;
    uv *= mix(1.6, 0.4, u_zoom);

    vec2 tilt = viewTilt();

    // large, gently-warped lamellar domains (the schiller "twins")
    vec2 p = uv / max(u_domainScale * 4.0, 1e-3);
    // warp the field so the sweep follows broad bands, not cells
    p += 0.3 * vec2(sin(uv.y * 2.0 + tilt.x), cos(uv.x * 2.0 + tilt.y));
    Domain dm = voronoiDomain(p, 0.35 + 0.2 * u_domainRandomness);
    DomainParams dp = domainParams(dm.id, u_sphereSpacing, u_spacingRange, 0.3 * u_domainRandomness);

    // viewing angle: a smooth gradient across the surface plus the tilt — this
    // gradient IS the sweep, so cosθ varies slowly over the whole stone
    float across = dot(uv, normalize(vec2(0.6, 0.8))) * 0.6;
    float theta  = clamp(0.5 + 0.45 * (across + dot(tilt, uv) + dp.tiltBias), 0.05, 0.95);
    float cosT   = cos(theta * 0.5 * PI);

    vec3 col = schiller(dp.d, cosT);

    // labradorite reads blue-gold: bias the integrated colour along that axis
    float bg = clamp(luma(col) * 1.4, 0.0, 1.0);
    vec3 blue = vec3(0.10, 0.35, 0.95);
    vec3 gold = vec3(0.95, 0.72, 0.22);
    col = mix(col, mix(blue, gold, smoothstep(0.35, 0.7, theta)), 0.45) * (0.5 + 0.7 * bg);

    // metallic (not glassy) sheen — directional, broad
    vec2 hl = tilt * 0.5;
    float sheen = pow(max(0.0, 1.0 - length(uv - hl) * 0.8), 2.0);
    col += sheen * 0.3 * u_specularStrength * mix(blue, gold, 0.5);

    // dark gray body where interference is weak
    col = max(col, vec3(0.04));
    col *= 1.0 - 0.25 * dot(uv, uv);

    fragColor = vec4(max(col, 0.0), 1.0);
}
