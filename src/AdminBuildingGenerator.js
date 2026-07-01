import * as THREE from 'three'
import { Materials } from './Materials.js'

export class AdminBuildingGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ name = '行政楼', position = new THREE.Vector3(140, 0, 30) } = {}) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(position)

    const concrete = this.materials.concrete()
    const glass = this.materials.glass()
    const metal = this.materials.metal()

    // Terraced volumes (avoid single box)
    const base = new THREE.Mesh(new THREE.BoxGeometry(48, 10, 28), concrete)
    base.position.set(0, 5, 0)
    base.castShadow = true
    base.receiveShadow = true
    g.add(base)

    const mid = new THREE.Mesh(new THREE.BoxGeometry(38, 8, 22), concrete)
    mid.position.set(4, 14, -2)
    mid.castShadow = true
    mid.receiveShadow = true
    g.add(mid)

    const top = new THREE.Mesh(new THREE.BoxGeometry(28, 6, 16), concrete)
    top.position.set(8, 21, -4)
    top.castShadow = true
    top.receiveShadow = true
    g.add(top)

    // Curtain wall panels on front
    const panelGeo = new THREE.BoxGeometry(2.4, 2.0, 0.14)
    const cols = 16
    const rows = 6
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = new THREE.Mesh(panelGeo, glass)
        p.position.set(-22 + c * 2.9, 3.5 + r * 2.3, 14.2)
        g.add(p)
      }
    }

    // Entrance canopy
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 6), metal)
    canopy.position.set(-6, 4.2, 16)
    canopy.castShadow = true
    g.add(canopy)

    // Columns
    const colGeo = new THREE.CylinderGeometry(0.35, 0.35, 4.2, 14)
    for (let i = 0; i < 5; i++) {
      const col = new THREE.Mesh(colGeo, concrete)
      col.position.set(-12 + i * 3.0, 2.1, 16)
      col.castShadow = true
      col.receiveShadow = true
      g.add(col)
    }

    return g
  }
}
