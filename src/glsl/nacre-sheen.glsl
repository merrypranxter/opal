// nacre-sheen.glsl  —  multilayer interference (mother-of-pearl)
//
// Nacre stacks aragonite platelets (~250–300nm) separated by organic matrix.
// Reflections from many layers add coherently, producing a soft, desaturated
// pastel iridescence rather than saturated flashes. Domains are layered, not
// cellular, so the colour drifts smoothly across the surface with no hard seams.

#include "lib/common.glsl"
#include "lib/spectral.glsl"
#include "lib/voronoi.glsl"
#include "lib/bragg.glsl"

in  vec2 v_uv;
out vec4 fragColor;

vec2 viewTilt() {
    vec2 m = u_mouse * 2.0 - 1.0;
    vec2 a = vec2(sin(u_time * 0.18), cos(u_time * 0.15)) * 0.6;
    return mix(m, a, u_angleDrive);
}

// integrate multilayer reflectance over the band -> pastel colour
vec3 sheen(float d, float cosTheta, float N) {
    vec3 c = vec3(0.0);
    float wsum = 0.0;
    const int SAMPLES = 18;
    for (int i = 0; i < SAMPLES; i++) {
        float l = mix(LAMBDA_MIN, LAMBDA_MAX, (float(i) + 0.5) / float(SAMPLES));
        float R = multilayerReflectance(l, d, N_ARAG, cosTheta, N, 0.25);
        c    += spectralRGB(l) * R;
        wsum += R;
    }
    return c / max(wsum, 1e-3);
}

void main() {
    vec2 uv = (v_uv * u_resolution - 0.5 * u_resolution) / u_resolution.y;
    uv *= mix(1.6, 0.5, u_zoom);

    vec2 tilt = viewTilt();

    // smooth, layered field — low randomness, soft transitions
    vec2 p = uv / max(u_domainScale * 3.0, 1e-3);
    p += 0.5 * vec2(sin(uv.y * 1.5 + u_time * 0.1), cos(uv.x * 1.7 - u_time * 0.08));
    Domain dm = voronoiDomain(p, 0.25);
    DomainParams dp = domainParams(dm.id, u_sphereSpacing, u_spacingRange, 0.4);

    // thickness varies gently across the shell -> drifting colour
    float dLocal = dp.d + 30.0 * sin(uv.x * 3.0 + uv.y * 2.0 + dot(tilt, uv) * 2.0);
    float theta  = clamp(0.45 + 0.4 * (dot(tilt, uv) + 0.3 * dp.tiltBias), 0.05, 0.95);
    float cosT   = cos(theta * 0.5 * PI);
    float N      = 14.0 + 10.0 * dp.strength;

    vec3 irid = sheen(dLocal, cosT, N);

    // pastel: desaturate the interference colour toward its own luminance, then
    // lay it as a gentle wash over a pale (not white) body so it never clips out
    float i = clamp(luma(irid), 0.0, 1.0);
    vec3 pastel = mix(vec3(i), irid, 0.55);          // soft, low-chroma tint
    vec3 base   = u_bodyTone * 0.80;                 // pale body, headroom kept
    vec3 col    = base + pastel * 0.32;

    // glossy abalone gloss — small, soft specular (kept well under saturation)
    vec2 hl = tilt * 0.45;
    float spec = exp(-dot(uv - hl, uv - hl) * 7.0);
    col += spec * 0.16 * u_specularStrength;

    col *= 1.0 - 0.18 * dot(uv, uv);
    col = min(col, vec3(0.98));                       // guard the highlight
    fragColor = vec4(max(col, 0.0), 1.0);
}
