import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class TreeGenerator {
  constructor() {
    this.materials = new Materials()

    this.trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.6, 8)
    this.leafGeo = new THREE.IcosahedronGeometry(1.2, 1)

    this.trunkMat = this.materials.wood()
    this.leafMat = this.materials.leaves()
  }

  generateForest({ count, bounds, excludeRadius }) {
    const g = new THREE.Group()
    g.name = 'Forest'

    const trunks = new THREE.InstancedMesh(this.trunkGeo, this.trunkMat, count)
    const crowns = new THREE.InstancedMesh(this.leafGeo, this.leafMat, count)

    trunks.castShadow = true
    trunks.receiveShadow = false
    crowns.castShadow = true
    crowns.receiveShadow = false

    const m = new THREE.Matrix4()
    const p = new THREE.Vector3()
    const r = new THREE.Euler()
    const s = new THREE.Vector3()
    const q = new THREE.Quaternion()

    let placed = 0
    let attempts = 0

    while (placed < count && attempts < count * 30) {
      attempts++

      const x = Utils.randRange(bounds.minX, bounds.maxX)
      const z = Utils.randRange(bounds.minZ, bounds.maxZ)

      if (excludeRadius) {
        if (x * x + z * z < excludeRadius * excludeRadius) continue
      }

      const scale = Utils.randRange(0.8, 1.35)
      const yaw = Utils.randRange(0, Math.PI * 2)

      // trunk
      p.set(x, 1.3 * scale, z)
      r.set(0, yaw, 0)
      s.set(scale, scale, scale)
      q.setFromEuler(r)
      m.compose(p, q, s)
      trunks.setMatrixAt(placed, m)

      // crown
      p.set(x, 2.7 * scale, z)
      r.set(0, yaw, 0)
      s.set(scale * 1.1, scale * 1.0, scale * 1.1)
      q.setFromEuler(r)
      m.compose(p, q, s)
      crowns.setMatrixAt(placed, m)

      placed++
    }

    g.add(trunks)
    g.add(crowns)
    return g
  }
}
