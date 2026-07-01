import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class PropsGenerator {
  constructor() {
    this.materials = new Materials()

    this._benchGeo = new THREE.BoxGeometry(2.0, 0.12, 0.5)
    this._benchLegGeo = new THREE.BoxGeometry(0.12, 0.5, 0.12)

    this._lampPoleGeo = new THREE.CylinderGeometry(0.08, 0.1, 4.2, 10)
    this._lampHeadGeo = new THREE.BoxGeometry(0.6, 0.25, 0.35)

    this._binGeo = new THREE.CylinderGeometry(0.22, 0.25, 0.7, 12)

    this._signPostGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 10)
    this._signBoardGeo = new THREE.BoxGeometry(0.9, 0.55, 0.08)

    this._fencePostGeo = new THREE.BoxGeometry(0.1, 1.2, 0.1)
    this._fenceRailGeo = new THREE.BoxGeometry(2.0, 0.08, 0.08)
  }

  generateBenches({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'Benches'

    const seatMat = this.materials.wood()
    const legMat = this.materials.metal()

    for (const p of positions) {
      const bench = new THREE.Group()
      bench.position.copy(p)

      const seat = new THREE.Mesh(this._benchGeo, seatMat)
      seat.position.y = 0.55
      seat.castShadow = true
      bench.add(seat)

      for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(this._benchLegGeo, legMat)
        leg.position.set(i < 2 ? -0.85 : 0.85, 0.25, i % 2 === 0 ? -0.18 : 0.18)
        leg.castShadow = true
        bench.add(leg)
      }

      g.add(bench)
    }

    return g
  }

  generateLamps({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'StreetLamps'

    const poleMat = this.materials.metal()
    const headMat = this.materials.metal()

    for (const p of positions) {
      const lamp = new THREE.Group()
      lamp.position.copy(p)

      const pole = new THREE.Mesh(this._lampPoleGeo, poleMat)
      pole.position.y = 2.1
      pole.castShadow = true
      pole.receiveShadow = true
      lamp.add(pole)

      const head = new THREE.Mesh(this._lampHeadGeo, headMat)
      head.position.set(0.35, 4.15, 0)
      head.castShadow = true
      lamp.add(head)

      g.add(lamp)
    }

    return g
  }

  generateBins({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'Bins'

    const mat = this.materials.metal()
    for (const p of positions) {
      const bin = new THREE.Mesh(this._binGeo, mat)
      bin.position.copy(p)
      bin.position.y += 0.35
      bin.castShadow = true
      bin.receiveShadow = true
      g.add(bin)
    }

    return g
  }

  generateSigns({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'Signs'

    const postMat = this.materials.metal()
    const boardMat = this.materials.paint()

    for (const p of positions) {
      const sign = new THREE.Group()
      sign.position.copy(p)

      const post = new THREE.Mesh(this._signPostGeo, postMat)
      post.position.y = 1.2
      post.castShadow = true
      sign.add(post)

      const board = new THREE.Mesh(this._signBoardGeo, boardMat)
      board.position.set(0, 2.0, 0)
      board.castShadow = true
      sign.add(board)

      g.add(sign)
    }

    return g
  }

  generateFenceLoop({ halfSize = 390, step = 6 } = {}) {
    const g = new THREE.Group()
    g.name = 'Fence'

    const postMat = this.materials.metal()
    const railMat = this.materials.metal()

    const postGeo = this._fencePostGeo
    const railGeo = this._fenceRailGeo

    const posts = []

    for (let x = -halfSize; x <= halfSize; x += step) {
      posts.push(new THREE.Vector3(x, 0, -halfSize))
      posts.push(new THREE.Vector3(x, 0, halfSize))
    }
    for (let z = -halfSize; z <= halfSize; z += step) {
      posts.push(new THREE.Vector3(-halfSize, 0, z))
      posts.push(new THREE.Vector3(halfSize, 0, z))
    }

    for (const p of posts) {
      const post = new THREE.Mesh(postGeo, postMat)
      post.position.set(p.x, 0.6, p.z)
      post.castShadow = true
      post.receiveShadow = true
      g.add(post)
    }

    // Simple rails (sparser)
    for (let x = -halfSize; x <= halfSize; x += step * 2) {
      const rail1 = new THREE.Mesh(railGeo, railMat)
      rail1.position.set(x, 0.9, -halfSize)
      rail1.castShadow = true
      g.add(rail1)

      const rail2 = new THREE.Mesh(railGeo, railMat)
      rail2.position.set(x, 0.9, halfSize)
      rail2.castShadow = true
      g.add(rail2)
    }

    for (let z = -halfSize; z <= halfSize; z += step * 2) {
      const rail1 = new THREE.Mesh(railGeo, railMat)
      rail1.rotation.y = Math.PI / 2
      rail1.position.set(-halfSize, 0.9, z)
      rail1.castShadow = true
      g.add(rail1)

      const rail2 = new THREE.Mesh(railGeo, railMat)
      rail2.rotation.y = Math.PI / 2
      rail2.position.set(halfSize, 0.9, z)
      rail2.castShadow = true
      g.add(rail2)
    }

    return g
  }
}
