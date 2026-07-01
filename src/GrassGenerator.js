import * as THREE from 'three'
import { Materials } from './Materials.js'

export class GrassGenerator {
  constructor(size) {
    this.size = size
    this.materials = new Materials()

    // Terrain resolution. Higher = more detailed but heavier.
    this.segments = 220

    // Height tuning (meters)
    this.baseAmp = 7.5
    this.detailAmp = 1.8

    // Keep the campus core flatter so buildings/roads read cleanly.
    this.coreRadius = 260
  }

  // Deterministic pseudo-noise (fast value noise) based on sin hash
  _hash(x, z) {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123
    return s - Math.floor(s)
  }

  _smoothstep(t) {
    return t * t * (3 - 2 * t)
  }

  _lerp(a, b, t) {
    return a + (b - a) * t
  }

  _valueNoise(x, z) {
    const xi = Math.floor(x)
    const zi = Math.floor(z)
    const xf = x - xi
    const zf = z - zi

    const a = this._hash(xi, zi)
    const b = this._hash(xi + 1, zi)
    const c = this._hash(xi, zi + 1)
    const d = this._hash(xi + 1, zi + 1)

    const u = this._smoothstep(xf)
    const v = this._smoothstep(zf)

    const ab = this._lerp(a, b, u)
    const cd = this._lerp(c, d, u)
    return this._lerp(ab, cd, v) * 2 - 1
  }

  _fbm(x, z) {
    let amp = 1
    let freq = 1
    let sum = 0
    let norm = 0

    for (let i = 0; i < 5; i++) {
      sum += this._valueNoise(x * freq, z * freq) * amp
      norm += amp
      amp *= 0.52
      freq *= 2.05
    }

    return sum / Math.max(1e-6, norm)
  }

  // Height at world position (x,z) in meters
  getHeight(x, z) {
    // Normalize into a ~[-1,1] domain for noise
    const nx = x / 260
    const nz = z / 260

    // Large scale undulation
    const h0 = this._fbm(nx * 0.55, nz * 0.55) * this.baseAmp
    // Small detail
    const h1 = this._fbm(nx * 2.6 + 10.0, nz * 2.6 - 4.0) * this.detailAmp

    // Flatten the core (smooth radial mask)
    const r = Math.sqrt(x * x + z * z)
    const t = THREE.MathUtils.clamp((r - this.coreRadius) / 120, 0, 1)
    const mask = this._smoothstep(t)

    // Also bias the south entrance approach slightly flatter for a clean entry
    const entranceBand = THREE.MathUtils.clamp((z + 420) / 120, 0, 1) // z≈-420..-300
    const entranceMask = this._smoothstep(entranceBand)

    const terrain = (h0 + h1) * mask
    const entranceFlatten = (h0 + h1) * (1 - entranceMask) * 0.85

    return terrain - entranceFlatten
  }

  generate() {
    const g = new THREE.Group()
    g.name = 'Ground'

    const geo = new THREE.PlaneGeometry(this.size, this.size, this.segments, this.segments)
    geo.rotateX(-Math.PI / 2)

    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const y = this.getHeight(x, z)
      pos.setY(i, y)
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()

    const terrain = new THREE.Mesh(geo, this.materials.concrete())
    terrain.receiveShadow = true
    terrain.castShadow = false
    terrain.name = 'Terrain'
    g.add(terrain)

    return g
  }
}
