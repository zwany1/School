import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class EntranceApproachGenerator {
  constructor() {
    this.materials = new Materials()
  }

  // heightSampler: (x,z)=>y
  generate({ gateWorldZ = -335, width = 140, heightSampler = null } = {}) {
    const g = new THREE.Group()
    g.name = 'EntranceApproach'

    const asphalt = this.materials.asphalt()
    const concrete = this.materials.concrete()
    const paint = this.materials.paint()
    const metal = this.materials.metal()

    const sampleY = heightSampler || ((x, z) => 0)

    const addConformedPlane = ({ w, h, mat, x, z, yBias = 0.019, segX = 16, segZ = 10, name = '' }) => {
      const geo = new THREE.PlaneGeometry(w, h, segX, segZ)
      const m = new THREE.Mesh(geo, mat)
      m.rotation.x = -Math.PI / 2
      m.position.set(x, 0, z)
      m.receiveShadow = true
      m.name = name
      Utils.conformMeshToHeight(m, (wx, wz) => sampleY(wx, wz) + yBias)
      g.add(m)
      return m
    }

    // Outside road segment leading to gate (south side)
    addConformedPlane({ w: width, h: 120, mat: asphalt, x: 0, z: gateWorldZ - 70, yBias: 0.019, segX: 40, segZ: 16, name: 'GateOutsideRoad' })

    // Curbs along gate approach (simple rectangle)
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xb9b9b9, roughness: 0.9, metalness: 0.0 })
    const addCurbsRect = ({ centerX, centerZ, w, h, height = 0.14, thickness = 0.22, step = 2.2, yLift = 0.035, name = 'Curbs' }) => {
      const grp = new THREE.Group()
      grp.name = name
      const halfW = w / 2
      const halfH = h / 2

      const addCurb = (x, z, lenX, lenZ) => {
        const geo = new THREE.BoxGeometry(lenX, height, lenZ)
        const m = new THREE.Mesh(geo, curbMat)
        const y = sampleY(x, z) + yLift + height / 2
        m.position.set(x, y, z)
        m.castShadow = true
        m.receiveShadow = true
        grp.add(m)
      }

      for (let x = centerX - halfW; x <= centerX + halfW; x += step) {
        addCurb(x, centerZ - halfH, step * 0.98, thickness)
        addCurb(x, centerZ + halfH, step * 0.98, thickness)
      }
      for (let z0 = centerZ - halfH; z0 <= centerZ + halfH; z0 += step) {
        addCurb(centerX - halfW, z0, thickness, step * 0.98)
        addCurb(centerX + halfW, z0, thickness, step * 0.98)
      }

      g.add(grp)
      return grp
    }

    addCurbsRect({ centerX: 0, centerZ: gateWorldZ - 70, w: width - 6, h: 120 - 6, step: 2.4, name: 'Curbs_GateApproach' })

    // Stop line + zebra crosswalk before gate (terrain-aware)
    const stopLine = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.6, 0.4, 10, 1), paint)
    stopLine.rotation.x = -Math.PI / 2
    stopLine.position.set(0, 0, gateWorldZ - 18)
    Utils.conformMeshToHeight(stopLine, (wx, wz) => sampleY(wx, wz) + 0.034)
    g.add(stopLine)

    const cross = new THREE.Group()
    cross.name = 'GateCrosswalk'
    for (let i = 0; i < 14; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55, 1, 1), paint)
      s.rotation.x = -Math.PI / 2
      s.position.set(-18 + i * 2.8, 0, gateWorldZ - 12)
      Utils.conformMeshToHeight(s, (wx, wz) => sampleY(wx, wz) + 0.034)
      cross.add(s)
    }
    g.add(cross)

    // Speed bumps (follow terrain height at their position)
    const bumpMat = new THREE.MeshStandardMaterial({ color: 0xf0c63b, roughness: 0.9, metalness: 0.0 })
    for (let i = 0; i < 6; i++) {
      const bump = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.12, 0.6), bumpMat)
      const bx = -30 + i * 12
      const bz = gateWorldZ - 26
      const by = sampleY(bx, bz) + 0.06
      bump.position.set(bx, by, bz)
      bump.castShadow = true
      bump.receiveShadow = true
      g.add(bump)
    }

    // Inside welcome plaza aligned with main axis (north of gate) (terrain-aware)
    addConformedPlane({ w: 140, h: 90, mat: concrete, x: 0, z: gateWorldZ + 55, yBias: 0.021, segX: 28, segZ: 18, name: 'WelcomePlaza' })

    // Central sculpture pedestal (simple)
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 1.4, 32), concrete)
    pedestal.position.set(0, sampleY(0, gateWorldZ + 50) + 0.7, gateWorldZ + 50)
    pedestal.castShadow = true
    pedestal.receiveShadow = true
    g.add(pedestal)

    const sculpture = new THREE.Mesh(new THREE.TorusKnotGeometry(2.2, 0.45, 140, 12), metal)
    sculpture.position.set(0, sampleY(0, gateWorldZ + 50) + 3.2, gateWorldZ + 50)
    sculpture.castShadow = true
    g.add(sculpture)

    // Symmetric planters flanking the axis
    const planterMat = concrete
    const shrubMat = this.materials.leaves()
    const makePlanter = (x, z) => {
      const p = new THREE.Group()
      const box = new THREE.Mesh(new THREE.BoxGeometry(16, 0.7, 4.5), planterMat)
      box.position.y = 0.35
      box.castShadow = true
      box.receiveShadow = true
      p.add(box)

      const shrub = new THREE.Mesh(new THREE.BoxGeometry(15, 1.1, 3.8), shrubMat)
      shrub.position.y = 1.25
      shrub.castShadow = true
      p.add(shrub)

      p.position.set(x, 0, z)
      // lift planter to terrain
      p.position.y = sampleY(x, z)
      return p
    }

    g.add(makePlanter(-24, gateWorldZ + 45))
    g.add(makePlanter(24, gateWorldZ + 45))
    g.add(makePlanter(-24, gateWorldZ + 60))
    g.add(makePlanter(24, gateWorldZ + 60))

    // Entrance signage pylons
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e2a35, roughness: 0.6, metalness: 0.15 })
    const pylonL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.5, 3.2), pylonMat)
    pylonL.position.set(-48, sampleY(-48, gateWorldZ + 25) + 3.25, gateWorldZ + 25)
    pylonL.castShadow = true
    g.add(pylonL)

    const pylonR = new THREE.Mesh(new THREE.BoxGeometry(1.2, 6.5, 3.2), pylonMat)
    pylonR.position.set(48, sampleY(48, gateWorldZ + 25) + 3.25, gateWorldZ + 25)
    pylonR.castShadow = true
    g.add(pylonR)

    // Outside lamp lineup (approach)
    const lampPoleGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.2, 10)
    const lampHeadGeo = new THREE.BoxGeometry(0.6, 0.25, 0.35)

    const makeLamp = (x, z) => {
      const l = new THREE.Group()
      const pole = new THREE.Mesh(lampPoleGeo, metal)
      pole.position.y = 2.1
      pole.castShadow = true
      pole.receiveShadow = true
      l.add(pole)

      const head = new THREE.Mesh(lampHeadGeo, metal)
      head.position.set(0.35, 4.15, 0)
      head.castShadow = true
      l.add(head)

      l.position.set(x, 0, z)
      l.position.y = sampleY(x, z)
      return l
    }

    for (let i = 0; i < 6; i++) {
      const z = gateWorldZ - 20 - i * 18
      g.add(makeLamp(-62, z))
      g.add(makeLamp(62, z))
    }

    // Additional cameras at gate approach
    const camDark = new THREE.MeshStandardMaterial({ color: 0x1d2328, roughness: 0.7, metalness: 0.2 })
    const camPoleGeo = new THREE.CylinderGeometry(0.06, 0.08, 4.0, 10)
    const camBoxGeo = new THREE.BoxGeometry(0.32, 0.2, 0.2)

    const makeCam = (x, z) => {
      const c = new THREE.Group()
      const pole = new THREE.Mesh(camPoleGeo, metal)
      pole.position.y = 2.0
      pole.castShadow = true
      c.add(pole)

      const box = new THREE.Mesh(camBoxGeo, camDark)
      box.position.set(0.25, 3.8, 0)
      box.castShadow = true
      c.add(box)

      c.position.set(x, 0, z)
      c.position.y = sampleY(x, z)
      return c
    }

    g.add(makeCam(-55, gateWorldZ - 30))
    g.add(makeCam(55, gateWorldZ - 30))

    return g
  }
}
