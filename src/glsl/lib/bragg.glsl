// lib/bragg.glsl
// The structural-colour physics, shared by the engines.
//
//   Bragg          2 d sinθ = m λ           (opal: silica sphere lattice)
//   Lamellar       I = cos²(π·2 d n cosθ / λ)  (labradorite: two-beam)
//   Multilayer     R from N coherent layers  (nacre: aragonite stack)
//
// Angles here are measured so that θ is the grazing-ish angle the viewing
// direction makes with the lattice planes; the JS side feeds a tilt built from
// the mouse / time so the play shifts as the "stone" turns.

const float N_OPAL  = 1.44;   // effective index of close-packed silica + air
const float N_FELD  = 1.55;   // feldspar average
const float N_ARAG  = 1.68;   // aragonite

// Opal: the wavelength that constructively diffracts for spacing d at angle θ.
// Returns 0 if it falls outside the visible band.
float braggWavelength(float d, float n, float sinTheta, float m) {
    return 2.0 * d * n * sinTheta / m;
}

// A narrow spectral response around the Bragg peak: how strongly wavelength
// `lambda` is reflected by a lattice tuned to `peak`. width ~ domain coherence.
float braggResponse(float lambda, float peak, float width) {
    float x = (lambda - peak) / width;
    return exp(-x * x);
}

// Labradorite two-beam interference intensity at (λ, θ).
float lamellarIntensity(float lambda, float d, float n, float cosTheta) {
    float phase = PI * 2.0 * d * n * cosTheta / lambda;
    float c = cos(phase);
    return c * c;
}

// Nacre multilayer reflectance. Sum of N coherent layers with per-layer phase
// δ; uses the closed-form geometric-series magnitude.
//   R = | r (1 - e^{i 2δN}) / (1 - r² e^{i 2δN}) |²
float multilayerReflectance(float lambda, float d, float n, float cosTheta, float N, float r) {
    float delta = TAU * d * n * cosTheta / lambda;     // single-layer phase
    float phi   = 2.0 * delta * N;
    // numerator   r (1 - e^{iφ})
    vec2 e   = vec2(cos(phi), sin(phi));
    vec2 num = r * (vec2(1.0, 0.0) - e);
    // denominator 1 - r² e^{iφ}
    vec2 den = vec2(1.0, 0.0) - r * r * e;
    float numMag2 = dot(num, num);
    float denMag2 = dot(den, den);
    return numMag2 / max(denMag2, 1e-4);
}

// Schlick Fresnel for the glassy specular top coat.
float fresnelSchlick(float cosTheta, float f0) {
    float m = clamp(1.0 - cosTheta, 0.0, 1.0);
    float m2 = m * m;
    return f0 + (1.0 - f0) * m2 * m2 * m;
}
