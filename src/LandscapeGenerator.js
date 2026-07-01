import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class LandscapeGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generatePlanters({ count = 18, bounds = { minX: -220, maxX: 220, minZ: -40, maxZ: 220 } } = {}) {
    const g = new THREE.Group()
    g.name = 'Planters'

    const concrete = this.materials.concrete()
    const leaves = this.materials.leaves()

    for (let i = 0; i < count; i++) {
      const x = Utils.randRange(bounds.minX, bounds.maxX)
      const z = Utils.randRange(bounds.minZ, bounds.maxZ)

      const w = Utils.randRange(4, 10)
      const d = Utils.randRange(2, 6)

      const planter = new THREE.Group()
      planter.position.set(x, 0, z)

      const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), concrete)
      box.position.y = 0.3
      box.castShadow = true
      box.receiveShadow = true
      planter.add(box)

      const bush = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.8, d * 0.8), leaves)
      bush.position.y = 1.0
      bush.castShadow = true
      planter.add(bush)

      g.add(planter)
    }

    return g
  }
}
