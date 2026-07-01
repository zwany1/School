import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class RoadGenerator {
  constructor(size) {
    this.size = size
    this.materials = new Materials()
  }

  // heightSampler: (x,z) => y
  generate({ heightSampler = null } = {}) {
    const g = new THREE.Group()
    g.name = 'Roads'

    const sampleY = heightSampler || ((x, z) => 0)

    const addConformedPlane = ({ w, h, mat, x, z, yBias = 0.02, segX = 24, segZ = 8, name = '' }) => {
      const geo = new THREE.PlaneGeometry(w, h, segX, segZ)
      const m = new THREE.Mesh(geo, mat)
      m.rotation.x = -Math.PI / 2
      m.position.set(x, 0, z)
      m.receiveShadow = true
      m.name = name

      // Conform vertices to terrain
      Utils.conformMeshToHeight(m, (wx, wz) => sampleY(wx, wz) + yBias)

      g.add(m)
      return m
    }

    // Main avenue
    addConformedPlane({
      w: this.size * 0.9,
      h: 18,
      mat: this.materials.asphalt(),
      x: 0,
      z: 0,
      yBias: 0.02,
      segX: 60,
      segZ: 8,
      name: 'Avenue'
    })

    // Crosswalk stripes (slightly above road)
    const stripes = new THREE.Group()
    stripes.name = 'Crosswalk'
    const stripeMat = this.materials.paint()
    for (let i = 0; i < 10; i++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5, 1, 1), stripeMat)
      stripe.rotation.x = -Math.PI / 2
      const sx = -6 + i * 1.3
      const sz = -20
      stripe.position.set(sx, 0, sz)
      Utils.conformMeshToHeight(stripe, (wx, wz) => sampleY(wx, wz) + 0.035)
      stripes.add(stripe)
    }
    g.add(stripes)

    // Side pedestrian paths
    const pathMat = this.materials.concrete()
    addConformedPlane({ w: this.size * 0.9, h: 6, mat: pathMat, x: 0, z: -40, yBias: 0.022, segX: 60, segZ: 4, name: 'PathSouth' })
    addConformedPlane({ w: this.size * 0.9, h: 6, mat: pathMat, x: 0, z: 40, yBias: 0.022, segX: 60, segZ: 4, name: 'PathNorth' })

    // Parking area
    addConformedPlane({ w: 90, h: 50, mat: this.materials.asphalt(), x: -260, z: 10, yBias: 0.02, segX: 18, segZ: 10, name: 'Parking' })

    // Parking lines + numbers
    const lineMat = this.materials.paint()
    for (let i = 0; i < 14; i++) {
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 16, 1, 1), lineMat)
      line.rotation.x = -Math.PI / 2
      const lx = -300 + i * 5.5
      const lz = 10
      line.position.set(lx, 0, lz)
      Utils.conformMeshToHeight(line, (wx, wz) => sampleY(wx, wz) + 0.033)
      g.add(line)

      // Spot number (simple rectangle tick to suggest numbering; no font/texture)
      if (i % 2 === 0) {
        const mark = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.35, 1, 1), lineMat)
        mark.rotation.x = -Math.PI / 2
        const mx = lx + 1.1
        const mz = lz - 20
        mark.position.set(mx, 0, mz)
        Utils.conformMeshToHeight(mark, (wx, wz) => sampleY(wx, wz) + 0.034)
        g.add(mark)
      }
    }

    return g
  }
}
