// opal-play.glsl  —  Voronoi-domain Bragg diffraction (precious / black opal)
//
// Each Voronoi cell is a domain of silica spheres with its own spacing d and
// lattice orientation. The viewing direction (driven by the mouse / time)
// makes an angle θ with each domain's planes; Bragg's law turns that angle into
// a diffracted wavelength. Domains whose peak lands in the visible band *flash*;
// as the stone tilts the active set changes — the play of colour. Boundaries
// between domains are abrupt: the patchy look that defines opal.

#include "lib/common.glsl"
#include "lib/spectral.glsl"
#include "lib/voronoi.glsl"
#include "lib/bragg.glsl"

in  vec2 v_uv;
out vec4 fragColor;

// the tilt of the stone as a 2D direction; mouse OR a slow auto-orbit
vec2 viewTilt() {
    vec2 m = u_mouse * 2.0 - 1.0;                 // -1..1
    vec2 a = vec2(sin(u_time * 0.35), cos(u_time * 0.27)) * 0.8;
    return mix(m, a, u_angleDrive);
}

// Accumulate the diffracted colour for one domain by integrating the Bragg
// response across the visible band against the spectral LUT.
vec3 opalFlash(DomainParams dp, vec2 tilt) {
    // angle the tilt makes with this domain's lattice orientation
    vec2 axis = vec2(cos(dp.orient), sin(dp.orient));
    // safe normalize: guard the zero-length tilt (centred view) against 0/0 -> NaN
    float align = dot(tilt / max(length(tilt), 1e-4), axis);
    // map tilt magnitude + alignment + per-domain bias into sinθ in (0,1)
    float theta = clamp(0.5 + 0.5 * align * length(tilt) + dp.tiltBias, 0.04, 0.97);
    float sinT  = sin(theta * 0.5 * PI);

    float peak = braggWavelength(dp.d, N_OPAL, sinT, dp.order);

    // coherence width: tighter for ordered domains => purer colour
    float width = mix(45.0, 18.0, dp.strength);

    vec3 c = vec3(0.0);
    float wsum = 0.0;
    const int SAMPLES = 12;
    for (int i = 0; i < SAMPLES; i++) {
        float l = mix(LAMBDA_MIN, LAMBDA_MAX, (float(i) + 0.5) / float(SAMPLES));
        float w = braggResponse(l, peak, width);
        c    += spectralRGB(l) * w;
        wsum += w;
    }
    c /= max(wsum, 1e-3);

    // how "lit" the domain is: peak must sit inside the band, the domain must be
    // ordered enough to diffract, AND its planes must be oriented to catch the
    // current view — this last gate is what keeps a fraction dark at any tilt,
    // so black body shows through and the play reads as patchy on/off.
    float inBand = braggResponse(peak, clamp(peak, LAMBDA_MIN, LAMBDA_MAX), 60.0);
    float gate   = smoothstep(0.18, 0.55, abs(align) * (0.45 + length(tilt)) + dp.tiltBias);
    float lit = inBand * dp.strength * gate;
    return c * lit;
}

void main() {
    vec2 uv = (v_uv * u_resolution - 0.5 * u_resolution) / u_resolution.y;
    uv *= mix(1.6, 0.25, u_zoom);                 // scroll -> macro

    vec2 tilt = viewTilt();

    // domain field
    vec2 p = uv / max(u_domainScale, 1e-3);
    Domain dm = voronoiDomain(p, 0.5 + 0.5 * u_domainRandomness);
    DomainParams dp = domainParams(dm.id, u_sphereSpacing, u_spacingRange, u_domainRandomness);

    vec3 flash = opalFlash(dp, tilt);

    // a second, finer sub-domain pass adds occasional in-cell sparkle — kept
    // sparse so it reads as glints, not a confetti fill
    Domain dm2 = voronoiDomain(p * 2.7 + 11.0, 0.9);
    DomainParams dp2 = domainParams(dm2.id, u_sphereSpacing, u_spacingRange, u_domainRandomness);
    flash += 0.18 * opalFlash(dp2, tilt) * smoothstep(0.05, 0.18, dm2.edge);

    // abrupt domain seams: darken the borders for the patchy mosaic
    float seam = smoothstep(0.0, 0.04 + 0.02 * u_zoom, dm.edge);
    flash *= mix(0.55, 1.0, seam);

    // composite over the body tone
    vec3 col = u_bodyTone + flash * 1.6;

    // glassy specular: a broad highlight that tracks the tilt
    vec2 hl = tilt * 0.4;
    float spec = exp(-dot(uv - hl, uv - hl) * 3.0);
    float fres = fresnelSchlick(clamp(1.0 - length(uv) * 0.5, 0.0, 1.0), 0.04);
    col += (spec * 0.25 + fres * 0.15) * u_specularStrength;

    // gentle vignette to seat the stone
    col *= 1.0 - 0.25 * dot(uv, uv);

    fragColor = vec4(max(col, 0.0), 1.0);
}
