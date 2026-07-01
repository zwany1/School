import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class RoadNetworkGenerator {
  constructor(size) {
    this.size = size
    this.materials = new Materials()
  }

  // heightSampler: (x,z) => y
  generate({ heightSampler = null } = {}) {
    const g = new THREE.Group()
    g.name = 'RoadNetwork'

    const sampleY = heightSampler || ((x, z) => 0)

    const asphalt = this.materials.asphalt()
    const concrete = this.materials.concrete()
    const paint = this.materials.paint()

    const addConformedPlane = ({ w, h, mat, x, z, yBias = 0.019, segX = 24, segZ = 10, name = '' }) => {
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

    // Add curb stones along a rectangle border (fast approximation).
    // Returns a group of small boxes sitting slightly above terrain.
    const addCurbsRect = ({
      centerX,
      centerZ,
      w,
      h,
      height = 0.14,
      thickness = 0.22,
      step = 2.2,
      yLift = 0.035,
      mat = null,
      name = 'Curbs'
    }) => {
      const curbMat = mat || new THREE.MeshStandardMaterial({ color: 0xb9b9b9, roughness: 0.9, metalness: 0.0 })
      const grp = new THREE.Group()
      grp.name = name

      const halfW = w / 2
      const halfH = h / 2

      const addCurb = (x, z, lenX, lenZ, rotY) => {
        const geo = new THREE.BoxGeometry(lenX, height, lenZ)
        const m = new THREE.Mesh(geo, curbMat)
        const y = sampleY(x, z) + yLift + height / 2
        m.position.set(x, y, z)
        m.rotation.y = rotY
        m.castShadow = true
        m.receiveShadow = true
        grp.add(m)
      }

      // Long edges: top/bottom
      for (let x = centerX - halfW; x <= centerX + halfW; x += step) {
        addCurb(x, centerZ - halfH, step * 0.98, thickness, 0)
        addCurb(x, centerZ + halfH, step * 0.98, thickness, 0)
      }

      // Short edges: left/right
      for (let z0 = centerZ - halfH; z0 <= centerZ + halfH; z0 += step) {
        addCurb(centerX - halfW, z0, thickness, step * 0.98, 0)
        addCurb(centerX + halfW, z0, thickness, step * 0.98, 0)
      }

      g.add(grp)
      return grp
    }

    // Paint helper
    const addPaintLine = ({ x, z, w, h, yBias = 0.034, rotY = 0, name = 'PaintLine' }) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), paint)
      p.rotation.x = -Math.PI / 2
      p.rotation.z = rotY
      p.position.set(x, 0, z)
      Utils.conformMeshToHeight(p, (wx, wz) => sampleY(wx, wz) + yBias)
      p.name = name
      g.add(p)
      return p
    }

    // Ring road
    // Use a segmented plane ring approximation by using RingGeometry and then conforming its vertices.
    const ringOuter = 240
    const ringInner = 210
    const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 96, 6)
    const ring = new THREE.Mesh(ringGeo, asphalt)
    ring.rotation.x = -Math.PI / 2
    ring.position.set(0, 0, 0)
    ring.receiveShadow = true
    ring.name = 'RingRoad'

    // Conform ring vertices in world XZ
    Utils.conformMeshToHeight(ring, (wx, wz) => sampleY(wx, wz) + 0.02)
    g.add(ring)

    // Main spine road (north-south)
    const spineW = 20
    const spineH = this.size * 0.85
    addConformedPlane({ w: spineW, h: spineH, mat: asphalt, x: 0, z: 0, yBias: 0.019, segX: 10, segZ: 140, name: 'SpineRoad' })

    // Curbs along the spine road (simple rectangular approximation)
    addCurbsRect({ centerX: 0, centerZ: 0, w: spineW + 2.2, h: spineH - 4, step: 2.4, name: 'Curbs_Spine' })

    // Spine center line (dashed)
    const dashLen = 6
    const gap = 5
    for (let z = -spineH / 2 + 10; z < spineH / 2 - 10; z += (dashLen + gap)) {
      addPaintLine({ x: 0, z, w: 0.18, h: dashLen, yBias: 0.034, name: 'SpineDash' })
    }

    // East-west connector
    const ewW = this.size * 0.6
    const ewH = 14
    addConformedPlane({ w: ewW, h: ewH, mat: asphalt, x: 0, z: 70, yBias: 0.0185, segX: 100, segZ: 8, name: 'EWConnector' })

    // Curbs along EW connector
    addCurbsRect({ centerX: 0, centerZ: 70, w: ewW - 6, h: ewH + 2.2, step: 2.4, name: 'Curbs_EW' })

    // Keep-clear box at the junction (simple yellow-ish grid using paint)
    // (Using paint material for now; later we can add a dedicated yellow paint)
    const keepClear = new THREE.Group()
    keepClear.name = 'JunctionKeepClear'
    const boxSize = 18
    const gridStep = 2.4
    for (let x = -boxSize / 2; x <= boxSize / 2; x += gridStep) {
      const l1 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, boxSize, 1, 1), paint)
      l1.rotation.x = -Math.PI / 2
      l1.rotation.z = Math.PI / 4
      l1.position.set(x, 0, 70)
      Utils.conformMeshToHeight(l1, (wx, wz) => sampleY(wx, wz) + 0.034)
      keepClear.add(l1)
    }
    g.add(keepClear)

    // Small splitter island (traffic island) at junction
    const islandMat = new THREE.MeshStandardMaterial({ color: 0x9aa3aa, roughness: 0.9, metalness: 0.0 })
    const island = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.22, 3.0), islandMat)
    island.name = 'JunctionIsland'
    island.position.set(8.5, sampleY(8.5, 70) + 0.11, 70)
    island.castShadow = true
    island.receiveShadow = true
    g.add(island)

    // Side roads to living / sports
    const toLivingW = 16
    const toLivingH = 220
    addConformedPlane({ w: toLivingW, h: toLivingH, mat: asphalt, x: -160, z: 150, yBias: 0.0185, segX: 8, segZ: 44, name: 'ToLiving' })
    addCurbsRect({ centerX: -160, centerZ: 150, w: toLivingW + 2.2, h: toLivingH - 4, step: 2.4, name: 'Curbs_ToLiving' })
    // Simple center line
    for (let z = 150 - toLivingH / 2 + 8; z < 150 + toLivingH / 2 - 8; z += 11) {
      addPaintLine({ x: -160, z, w: 0.16, h: 6, yBias: 0.034, name: 'ToLivingDash' })
    }

    const toSportsW = 16
    const toSportsH = 200
    addConformedPlane({ w: toSportsW, h: toSportsH, mat: asphalt, x: -200, z: -170, yBias: 0.0185, segX: 8, segZ: 40, name: 'ToSports' })
    addCurbsRect({ centerX: -200, centerZ: -170, w: toSportsW + 2.2, h: toSportsH - 4, step: 2.4, name: 'Curbs_ToSports' })
    for (let z = -170 - toSportsH / 2 + 8; z < -170 + toSportsH / 2 - 8; z += 11) {
      addPaintLine({ x: -200, z, w: 0.16, h: 6, yBias: 0.034, name: 'ToSportsDash' })
    }

    // Pedestrian paths (concrete)
    addConformedPlane({ w: 8, h: this.size * 0.7, mat: concrete, x: 26, z: 0, yBias: 0.021, segX: 4, segZ: 110, name: 'PedPath1' })
    addConformedPlane({ w: 8, h: 260, mat: concrete, x: -26, z: 80, yBias: 0.021, segX: 4, segZ: 52, name: 'PedPath2' })

    // Crosswalk stripes at spine/ew junction
    const stripes = new THREE.Group()
    stripes.name = 'CrosswalkJunction'
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.55, 1, 1), paint)
      s.rotation.x = -Math.PI / 2
      const sx = -14 + i * 2.6
      const sz = 70
      s.position.set(sx, 0, sz)
      Utils.conformMeshToHeight(s, (wx, wz) => sampleY(wx, wz) + 0.032)
      stripes.add(s)
    }
    g.add(stripes)

    return g
  }
}
