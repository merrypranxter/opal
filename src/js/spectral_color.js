// spectral_color.js
// ----------------------------------------------------------------------------
// opal_play_of_color *consumes* the `spectral_color` module. This is the local
// fallback / reference implementation: wavelength -> RGB, a spectrum integrator,
// and a helper that bakes a 1-D spectral ramp into a GL texture (the "1d_ramp"
// canon) that every shader samples via `u_spectral`.
//
// The colour model is the classic Dan Bruton CIE approximation. It is not a
// physically rigorous CMF integration, but it is smooth, monotonic across the
// band, and matches the GLSL fallback in src/glsl/lib/spectral.glsl.
// ----------------------------------------------------------------------------

export const LAMBDA_MIN = 380;
export const LAMBDA_MAX = 700;

/**
 * Convert a single wavelength (nm) to a gamma-encoded [r,g,b] in 0..1.
 * @param {number} nm wavelength in nanometres
 * @param {number} [gamma=0.8]
 * @returns {[number,number,number]}
 */
export function wavelengthToRGB(nm, gamma = 0.8) {
  let r = 0, g = 0, b = 0;

  if (nm >= 380 && nm < 440)      { r = -(nm - 440) / 60; g = 0; b = 1; }
  else if (nm >= 440 && nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
  else if (nm >= 490 && nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
  else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
  else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
  else if (nm >= 645 && nm <= 700){ r = 1; g = 0; b = 0; }

  // intensity falloff near the limits of vision
  let f = 1;
  if (nm >= 380 && nm < 420)       f = 0.3 + 0.7 * (nm - 380) / 40;
  else if (nm >= 645 && nm <= 700) f = 0.3 + 0.7 * (700 - nm) / 55;
  else if (nm < 380 || nm > 700)   f = 0;

  const adj = (c) => (c <= 0 ? 0 : Math.pow(c * f, gamma));
  return [adj(r), adj(g), adj(b)];
}

/**
 * Integrate a spectral power distribution into a single RGB colour.
 * @param {(nm:number)=>number} spd  power at a wavelength (arbitrary units)
 * @param {number} [step=5] sampling step in nm
 * @returns {[number,number,number]} normalised RGB in 0..1
 */
export function spectrumToRGB(spd, step = 5) {
  let r = 0, g = 0, b = 0, w = 0;
  for (let nm = LAMBDA_MIN; nm <= LAMBDA_MAX; nm += step) {
    const p = spd(nm);
    if (p <= 0) continue;
    const [cr, cg, cb] = wavelengthToRGB(nm, 1.0);
    r += cr * p; g += cg * p; b += cb * p; w += p;
  }
  if (w <= 0) return [0, 0, 0];
  return [r / w, g / w, b / w];
}

/**
 * Build a 1-D spectral LUT as RGBA8 pixel data, one row, `width` samples wide.
 * Index 0 = LAMBDA_MIN, index width-1 = LAMBDA_MAX.
 * @param {number} [width=256]
 * @returns {Uint8Array}
 */
export function buildSpectralRamp(width = 256) {
  const data = new Uint8Array(width * 4);
  const denom = width > 1 ? width - 1 : 1;   // guard width=1 against /0 -> NaN
  for (let i = 0; i < width; i++) {
    const nm = LAMBDA_MIN + (LAMBDA_MAX - LAMBDA_MIN) * (i / denom);
    const [r, g, b] = wavelengthToRGB(nm, 0.8);
    data[i * 4 + 0] = Math.round(r * 255);
    data[i * 4 + 1] = Math.round(g * 255);
    data[i * 4 + 2] = Math.round(b * 255);
    data[i * 4 + 3] = 255;
  }
  return data;
}

/**
 * Upload the spectral ramp into a GL texture suitable for `u_spectral`.
 * @param {WebGL2RenderingContext} gl
 * @param {number} [width=256]
 * @returns {WebGLTexture}
 */
export function createSpectralTexture(gl, width = 256) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  // sized internal format (RGBA8) for consistent WebGL2 driver behaviour
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.RGBA8, width, 1, 0,
    gl.RGBA, gl.UNSIGNED_BYTE, buildSpectralRamp(width)
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

/**
 * The wavelength that Bragg-diffracts for spacing `d` (nm) at angle `theta`
 * (radians, from the planes) and order `m`. Handy on the CPU side for tests.
 */
export function braggWavelength(d, theta, m = 1, n = 1.44) {
  return (2 * d * n * Math.sin(theta)) / m;
}
