// lib/spectral.glsl
// GLSL fallback for spectral_color — an analytic wavelength->linear-RGB
// approximation (after Dan Bruton's CIE fit). The runtime normally samples the
// LUT built by src/js/spectral_color.js (spectralRGB() in common.glsl); this
// function exists so a shader can compute a colour without the texture, and so
// the two implementations can be cross-checked.

vec3 wavelengthToRGB(float w) {
    vec3 c;
    if      (w < 380.0) c = vec3(0.0);
    else if (w < 440.0) c = vec3(-(w - 440.0) / 60.0, 0.0, 1.0);
    else if (w < 490.0) c = vec3(0.0, (w - 440.0) / 50.0, 1.0);
    else if (w < 510.0) c = vec3(0.0, 1.0, -(w - 510.0) / 20.0);
    else if (w < 580.0) c = vec3((w - 510.0) / 70.0, 1.0, 0.0);
    else if (w < 645.0) c = vec3(1.0, -(w - 645.0) / 65.0, 0.0);
    else if (w <= 700.0) c = vec3(1.0, 0.0, 0.0);
    else c = vec3(0.0);

    // intensity falls off at the spectrum edges (eye sensitivity)
    float f =
        (w < 380.0) ? 0.0 :
        (w < 420.0) ? 0.3 + 0.7 * (w - 380.0) / 40.0 :
        (w < 645.0) ? 1.0 :
        (w <= 700.0) ? 0.3 + 0.7 * (700.0 - w) / 55.0 : 0.0;

    return c * f;
}
