# Math Reference

## Bragg's Law

```
2·d·sin(θ) = m·λ
```

- d = spacing between lattice planes (nm)
- θ = angle between incident light and lattice planes (from normal)
- m = diffraction order (typically 1 for visible)
- λ = wavelength that constructively diffracts (nm)

For a given d and θ, the diffracted wavelength is:
```
λ = 2·d·sin(θ) / m
```

### Opal (Silica Sphere Packing)

Close-packed spheres of SiO₂ (amorphous silica), ~150–350nm diameter.
- Face-centered cubic (FCC) or hexagonal close-packed (HCP) arrangement
- d = sphere diameter × sqrt(2/3) for FCC {111} planes
- Colors: blue (d≈150nm, small angles) → green (d≈220nm) → red (d≈350nm, large angles)
- "Precious opal" has domains of similar sphere size (ordered) → play of color
- "Common opal" has disordered spheres → no play of color (milky)

### Effective Refractive Index

Opal is a mix of silica (n≈1.45) and air voids (n≈1.0):
```
n_eff = f_silica·n_silica + f_air·n_air ≈ 0.74·1.45 + 0.26·1.0 ≈ 1.33
```
More accurate: Maxwell-Garnett effective medium theory:
```
(n_eff² - n_air²) / (n_eff² + 2·n_air²) = f_silica·(n_silica² - n_air²) / (n_silica² + 2·n_air²)
```
This gives n_eff ≈ 1.44 for close-packed silica spheres (f_silica ≈ 0.74).

### Labradorite (Lamellar Interference)

Alternating lamellae of two feldspar compositions (Na-rich and Ca-rich).
- Lamellar thickness d ≈ 100–150nm
- Interference between reflections from adjacent lamellae
- Schiller: broad blue-gold sweep as angle changes

Two-beam interference:
```
I(λ, θ) = I₀·cos²(π·2·d·n·cos(θ)/λ)
```
- n ≈ 1.55 (feldspar average)
- For d=125nm, θ=45°: λ_peak ≈ 550nm (green) → 2nd order: 275nm (UV, invisible)
- So typically 1st-order visible, 2nd-order UV

### Nacre (Mother-of-Pearl)

Stacked aragonite (CaCO₃) platelets, d ≈ 250–300nm, separated by organic matrix.
- Multilayer interference: reflections from many layers add coherently
- Soft pastel colors due to broad spectral response

Multilayer reflection coefficient:
```
R = |r·(1 - e^(i·2·δ·N))/(1 - r²·e^(i·2·δ·N))|²
```
- δ = 2π·d·n·cos(θ)/λ
- N = number of layers (~10–30)
- r = Fresnel reflection coefficient at interface
- n_aragonite ≈ 1.68

### Boulder Opal

Opal veins in dark ironstone matrix (iron oxide).
- The dark body makes the play-of-color more vivid (higher contrast)
- Veins are often thin, following rock fractures
- Vein geometry can be modeled as fractal-like branching

## Domain Field (Voronoi)

Each Voronoi cell is a "domain" — a region of uniform sphere packing.
- Cell center: random position in 2D domain space
- Cell parameters: sphere_spacing d (150–350nm), orientation (random 3D rotation), lattice_type (FCC/HCP)
- Color at a point: determined by which domain it falls into, then Bragg's law for that domain
- Domain boundaries: abrupt color changes (the "patchy" look of opal)
- Domain size controls the scale of the play-of-color: smaller domains = finer flecks, larger = bigger patches

## References

1. Sanders, J. V. (1968). "Diffraction of Light by Opals." *Acta Crystallographica*, A24, 427–434.
2. Darragh, P. J., et al. (1976). "Opals." *Scientific American*, 234(4), 84–95.
3. Bovin, J. O., et al. (1982). "The Nature of the Labradorite Schiller." *American Mineralogist*, 67, 1068–1072.
4. Nassau, K. (2001). *The Physics and Chemistry of Color* (2nd ed.). Wiley. (Chapters 6–8 on structural color)
5. Vukusic, P., & Sambles, J. R. (2003). "Photonic Structures in Biology." *Nature*, 424, 852–855.
