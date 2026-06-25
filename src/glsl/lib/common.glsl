// lib/common.glsl
// Shared uniforms + small utilities used by every engine.
// Included (textually) by main.js after the #version / precision lines.

// ---- shared uniforms --------------------------------------------------------
uniform vec2  u_resolution;     // pixels
uniform float u_time;           // seconds
uniform vec2  u_mouse;          // 0..1, the "tilt" of the stone
uniform float u_zoom;           // scroll-driven zoom (macro <-> overview)
uniform sampler2D u_spectral;   // 1D spectral LUT from spectral_color.js (380..700nm)

// engine parameters (see src/js/regimes.js)
uniform float u_domainScale;        // Voronoi cell size (relative to screen)
uniform float u_sphereSpacing;      // centre lattice spacing d, nanometres
uniform float u_spacingRange;       // +/- spread of d between domains, nm
uniform float u_specularStrength;   // glassy top reflection 0..1
uniform float u_domainRandomness;   // how much d / orientation vary 0..1
uniform vec3  u_bodyTone;           // background body colour
uniform float u_angleDrive;         // 0 = mouse, 1 = time/auto blend amount

const float PI  = 3.14159265358979;
const float TAU = 6.28318530717959;

// visible band, nanometres
const float LAMBDA_MIN = 380.0;
const float LAMBDA_MAX = 700.0;

// ---- hashing ---------------------------------------------------------------
// Cheap, good-enough integer-ish hashes for procedural domain parameters.
float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
}

float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 hash23(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yxz + 33.33);
    return fract((p3.xxy + p3.yzz) * p3.zyx);
}

// 2x2 rotation
mat2 rot2(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
}

// map a wavelength (nm) into the spectral LUT and fetch its RGB.
// Wavelengths outside the visible band return black (no diffraction).
vec3 spectralRGB(float lambda) {
    if (lambda < LAMBDA_MIN || lambda > LAMBDA_MAX) return vec3(0.0);
    float u = (lambda - LAMBDA_MIN) / (LAMBDA_MAX - LAMBDA_MIN);
    return texture(u_spectral, vec2(u, 0.5)).rgb;
}

// soft luminance
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
