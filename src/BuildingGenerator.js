import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class BuildingGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generateTeachingBlock(name, pos) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(pos)

    // Base podium
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(60, 2, 32),
      this.materials.concrete()
    )
    podium.position.y = 1
    podium.castShadow = true
    podium.receiveShadow = true
    g.add(podium)

    // Main body with facade segments (not a single box)
    const floors = 5
    const floorH = 4
    for (let i = 0; i < floors; i++) {
      const y = 2 + i * floorH + floorH / 2
      const body = new THREE.Mesh(new THREE.BoxGeometry(56, floorH, 28), this.materials.concrete())
      body.position.set(0, y, 0)
      body.castShadow = true
      body.receiveShadow = true
      g.add(body)

      // Balcony slabs
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(58, 0.25, 2.5), this.materials.concrete())
      balcony.position.set(0, y - floorH / 2 + 0.7, 14.5)
      balcony.castShadow = true
      balcony.receiveShadow = true
      g.add(balcony)

      // Window strip instances
      const windowMat = this.materials.glass()
      const winGeo = new THREE.BoxGeometry(2.2, 1.6, 0.12)
      const cols = 22
      for (let c = 0; c < cols; c++) {
        const x = -24.5 + c * (56 / (cols - 1))
        const w1 = new THREE.Mesh(winGeo, windowMat)
        w1.position.set(x, y + 0.2, 14.1)
        g.add(w1)

        const w2 = new THREE.Mesh(winGeo, windowMat)
        w2.position.set(x, y + 0.2, -14.1)
        g.add(w2)
      }

      // External AC units
      const acGeo = new THREE.BoxGeometry(0.9, 0.6, 0.5)
      const acMat = this.materials.metal()
      for (let k = 0; k < 10; k++) {
        const ac = new THREE.Mesh(acGeo, acMat)
        ac.position.set(-20 + k * 4.5, y - 1.1, 15.2)
        ac.castShadow = true
        g.add(ac)
      }
    }

    // Roof detail
    const roof = new THREE.Mesh(new THREE.BoxGeometry(58, 1.2, 30), this.materials.metal())
    roof.position.set(0, 2 + floors * floorH + 0.6, 0)
    roof.castShadow = true
    roof.receiveShadow = true
    g.add(roof)

    // Stair volume
    const stair = new THREE.Mesh(new THREE.BoxGeometry(10, floors * floorH, 14), this.materials.concrete())
    stair.position.set(-28, 2 + (floors * floorH) / 2, 0)
    stair.castShadow = true
    stair.receiveShadow = true
    g.add(stair)

    // Columns at entrance
    const colGeo = new THREE.CylinderGeometry(0.6, 0.6, 6, 16)
    for (let i = 0; i < 6; i++) {
      const col = new THREE.Mesh(colGeo, this.materials.concrete())
      col.position.set(-10 + i * 4, 3, 16)
      col.castShadow = true
      col.receiveShadow = true
      g.add(col)
    }

    return g
  }

  generateLibrary(name, pos) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(pos)

    // Steps
    const steps = new THREE.Mesh(new THREE.BoxGeometry(70, 1.2, 26), this.materials.concrete())
    steps.position.set(0, 0.6, 16)
    steps.receiveShadow = true
    g.add(steps)

    // Modern glass hall
    const hall = new THREE.Mesh(new THREE.BoxGeometry(72, 14, 40), this.materials.concrete())
    hall.position.set(0, 7, 0)
    hall.castShadow = true
    hall.receiveShadow = true
    g.add(hall)

    const glass = this.materials.glass()
    const panelGeo = new THREE.BoxGeometry(72, 10, 0.2)
    const frontGlass = new THREE.Mesh(panelGeo, glass)
    frontGlass.position.set(0, 7, 20.1)
    g.add(frontGlass)

    // Atrium frames
    const frameMat = this.materials.metal()
    for (let i = 0; i < 10; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(72, 0.3, 0.6), frameMat)
      beam.position.set(0, 2 + i * 1.1, 20.3)
      g.add(beam)
    }

    // Roof skylight strip
    const skylight = new THREE.Mesh(new THREE.BoxGeometry(50, 0.3, 6), glass)
    skylight.position.set(0, 14.2, 0)
    g.add(skylight)

    return g
  }

  generateCanteen(name, pos) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(pos)

    // Two-level with glass entrance
    const base = new THREE.Mesh(new THREE.BoxGeometry(56, 8, 34), this.materials.concrete())
    base.position.set(0, 4, 0)
    base.castShadow = true
    base.receiveShadow = true
    g.add(base)

    const upper = new THREE.Mesh(new THREE.BoxGeometry(52, 6, 30), this.materials.concrete())
    upper.position.set(0, 11, 0)
    upper.castShadow = true
    upper.receiveShadow = true
    g.add(upper)

    const entrance = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.2), this.materials.glass())
    entrance.position.set(0, 3.2, 17.1)
    g.add(entrance)

    // Billboard
    const sign = new THREE.Mesh(new THREE.BoxGeometry(20, 3, 0.5), this.materials.metal())
    sign.position.set(0, 13.5, 15.5)
    sign.castShadow = true
    g.add(sign)

    return g
  }

  generateDorm(name, pos) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(pos)

    // Long dorm with repeated windows + balconies
    const length = 90
    const depth = 22
    const floors = 6
    const floorH = 3.6

    const base = new THREE.Mesh(new THREE.BoxGeometry(length, 2, depth), this.materials.concrete())
    base.position.y = 1
    base.castShadow = true
    base.receiveShadow = true
    g.add(base)

    for (let i = 0; i < floors; i++) {
      const y = 2 + i * floorH + floorH / 2
      const slab = new THREE.Mesh(new THREE.BoxGeometry(length - 2, floorH, depth - 2), this.materials.concrete())
      slab.position.set(0, y, 0)
      slab.castShadow = true
      slab.receiveShadow = true
      g.add(slab)

      const balcony = new THREE.Mesh(new THREE.BoxGeometry(length - 2, 0.2, 2.2), this.materials.concrete())
      balcony.position.set(0, y - floorH / 2 + 0.8, depth / 2 + 1.0)
      balcony.castShadow = true
      g.add(balcony)

      const windowMat = this.materials.glass()
      const winGeo = new THREE.BoxGeometry(1.6, 1.4, 0.12)
      const rooms = 40
      for (let r = 0; r < rooms; r++) {
        const x = -length / 2 + 2 + r * ((length - 4) / (rooms - 1))
        const w = new THREE.Mesh(winGeo, windowMat)
        w.position.set(x, y, depth / 2 + 0.95)
        g.add(w)

        // AC beside window
        if (r % 3 === 0) {
          const ac = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.45), this.materials.metal())
          ac.position.set(x + 0.9, y - 0.6, depth / 2 + 1.35)
          ac.castShadow = true
          g.add(ac)
        }
      }
    }

    // Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(length, 1.0, depth), this.materials.metal())
    roof.position.set(0, 2 + floors * floorH + 0.5, 0)
    roof.castShadow = true
    roof.receiveShadow = true
    g.add(roof)

    return g
  }
}
