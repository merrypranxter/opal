// regimes.js
// The four aesthetic regimes from the brief, as parameter presets. Each names
// the engine (fragment shader) it drives and the uniform values that give it
// its character. main.js switches between them on keys 1–4.

export const REGIMES = {
  // 1 — vivid spectral flecks on a deep black body, flashing as it tilts
  black_opal: {
    label: 'black_opal',
    shader: 'opal-play.glsl',
    bodyTone: [0.039, 0.039, 0.043],   // #0a0a0b
    domainScale: 0.065,
    sphereSpacing: 220,
    spacingRange: 100,
    specularStrength: 0.3,
    domainRandomness: 0.7,
  },

  // 2 — broad blue-gold schiller sweeping across the surface
  labradorite: {
    label: 'labradorite',
    shader: 'labradorescence.glsl',
    bodyTone: [0.102, 0.102, 0.102],   // #1a1a1a
    domainScale: 0.05,
    sphereSpacing: 125,
    spacingRange: 25,
    specularStrength: 0.35,
    domainRandomness: 0.4,
  },

  // 3 — soft mother-of-pearl iridescent sheen on a pale body
  nacre: {
    label: 'nacre',
    shader: 'nacre-sheen.glsl',
    bodyTone: [0.94, 0.92, 0.90],      // #f0ebe5
    domainScale: 0.05,
    sphereSpacing: 275,
    spacingRange: 30,
    specularStrength: 0.45,
    domainRandomness: 0.4,
  },

  // 4 — extreme close-up, cellular colour-domain mosaic, slow shift
  opal_macro: {
    label: 'opal_macro',
    shader: 'opal-play.glsl',
    bodyTone: [0.05, 0.05, 0.06],
    domainScale: 0.02,
    sphereSpacing: 240,
    spacingRange: 110,
    specularStrength: 0.2,
    domainRandomness: 0.85,
    zoomBias: 0.55,                     // start zoomed in
    angleDrive: 0.7,                    // mostly auto/slow
  },

  // bonus — opal veins in dark ironstone (boulder opal)
  boulder: {
    label: 'boulder',
    shader: 'boulder-matrix.glsl',
    bodyTone: [0.16, 0.09, 0.04],      // #2a1707-ish ironstone
    domainScale: 0.04,
    sphereSpacing: 230,
    spacingRange: 100,
    specularStrength: 0.3,
    domainRandomness: 0.75,
  },
};

// key -> regime name
export const REGIME_KEYS = {
  Digit1: 'black_opal',
  Digit2: 'labradorite',
  Digit3: 'nacre',
  Digit4: 'opal_macro',
  Digit5: 'boulder',
};

export const DEFAULT_REGIME = 'black_opal';
