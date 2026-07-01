import * as THREE from 'three'
import { Materials } from './Materials.js'

export class LabBuildingGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ name = '实验楼', position = new THREE.Vector3(160, 0, -120) } = {}) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(position)

    const concrete = this.materials.concrete()
    const glass = this.materials.glass()
    const metal = this.materials.metal()

    // L-shape base using two blocks
    const blockA = new THREE.Mesh(new THREE.BoxGeometry(54, 16, 20), concrete)
    blockA.position.set(0, 8, 0)
    blockA.castShadow = true
    blockA.receiveShadow = true
    g.add(blockA)

    const blockB = new THREE.Mesh(new THREE.BoxGeometry(24, 16, 44), concrete)
    blockB.position.set(-15, 8, -12)
    blockB.castShadow = true
    blockB.receiveShadow = true
    g.add(blockB)

    // Roof equipment
    const equip = new THREE.Mesh(new THREE.BoxGeometry(18, 2, 10), metal)
    equip.position.set(10, 17, -4)
    equip.castShadow = true
    g.add(equip)

    // Lab strip windows (repeated)
    const winGeo = new THREE.BoxGeometry(2.2, 1.6, 0.12)
    for (let i = 0; i < 20; i++) {
      const w = new THREE.Mesh(winGeo, glass)
      w.position.set(-24 + i * 2.6, 7.5, 10.2)
      g.add(w)

      const w2 = new THREE.Mesh(winGeo, glass)
      w2.position.set(-24 + i * 2.6, 11.5, 10.2)
      g.add(w2)
    }

    // Side stair tower
    const stair = new THREE.Mesh(new THREE.BoxGeometry(10, 18, 12), concrete)
    stair.position.set(32, 9, -10)
    stair.castShadow = true
    stair.receiveShadow = true
    g.add(stair)

    return g
  }
}
