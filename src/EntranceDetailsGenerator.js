import * as THREE from 'three'
import { Materials } from './Materials.js'

export class EntranceDetailsGenerator {
  constructor() {
    this.materials = new Materials()
  }

  // heightSampler: (x,z)=>y
  generate({ gateWorldZ = -335, heightSampler = null } = {}) {
    const g = new THREE.Group()
    g.name = 'EntranceDetails'

    const metal = this.materials.metal()
    const concrete = this.materials.concrete()
    const paint = this.materials.paint()

    const sampleY = heightSampler || ((x, z) => 0)

    // License plate recognition poles (two)
    const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 2.4, 10)
    const camGeo = new THREE.BoxGeometry(0.35, 0.18, 0.2)
    const camMat = new THREE.MeshStandardMaterial({ color: 0x1d2328, roughness: 0.7, metalness: 0.2 })

    const makeLPR = (x, z) => {
      const p = new THREE.Group()
      const pole = new THREE.Mesh(poleGeo, metal)
      pole.position.y = 1.2
      pole.castShadow = true
      p.add(pole)

      const cam = new THREE.Mesh(camGeo, camMat)
      cam.position.set(0.22, 2.15, 0)
      cam.castShadow = true
      p.add(cam)

      const box = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, 0.35), metal)
      box.position.set(0, 0.25, 0)
      box.castShadow = true
      p.add(box)

      p.position.set(x, sampleY(x, z), z)
      return p
    }

    g.add(makeLPR(-14, gateWorldZ + 14))
    g.add(makeLPR(14, gateWorldZ + 14))

    // Sliding fence (side gate) - simplified telescopic gate
    const fence = new THREE.Group()
    fence.name = 'SlidingFence'

    const fenceX = -58
    const fenceZ = gateWorldZ + 10
    const fenceY = sampleY(fenceX, fenceZ)

    const rail = new THREE.Mesh(new THREE.BoxGeometry(24, 0.18, 0.25), metal)
    rail.position.set(-0, 1.0, 0)
    rail.castShadow = true
    fence.add(rail)

    for (let i = 0; i < 14; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.08), metal)
      bar.position.set(-12 + i * 1.2, 1.0, 0)
      bar.castShadow = true
      fence.add(bar)
    }

    // Warning stripes board
    const warn = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.5, 0.2), new THREE.MeshStandardMaterial({
      color: 0xf0c63b,
      roughness: 0.85,
      metalness: 0.0
    }))
    warn.position.set(0, 0.55, 0)
    warn.castShadow = true
    fence.add(warn)

    fence.position.set(fenceX, fenceY, fenceZ)
    g.add(fence)

    // Axis guide greenery strips (inside)
    const stripMat = this.materials.leaves()
    const stripL = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 60), stripMat)
    stripL.position.set(-10, sampleY(-10, gateWorldZ + 80) + 0.18, gateWorldZ + 80)
    stripL.castShadow = true
    g.add(stripL)

    const stripR = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.35, 60), stripMat)
    stripR.position.set(10, sampleY(10, gateWorldZ + 80) + 0.18, gateWorldZ + 80)
    stripR.castShadow = true
    g.add(stripR)

    // Direction arrows on outside approach
    const arrow = new THREE.Group()
    arrow.name = 'LaneArrows'
    for (let i = 0; i < 2; i++) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(6, 3, 2, 1), paint)
      a.rotation.x = -Math.PI / 2
      const ax = i === 0 ? -10 : 10
      const az = gateWorldZ - 55
      a.position.set(ax, 0, az)
      // conform arrows
      // (use the object position + vertices)
      // quick: sample at center
      a.position.y = sampleY(ax, az) + 0.035
      arrow.add(a)
    }
    g.add(arrow)

    return g
  }
}
