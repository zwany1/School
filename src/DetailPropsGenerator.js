import * as THREE from 'three'
import { Materials } from './Materials.js'

export class DetailPropsGenerator {
  constructor() {
    this.materials = new Materials()

    this._hydrantBody = new THREE.CylinderGeometry(0.18, 0.18, 0.6, 14)
    this._hydrantTop = new THREE.SphereGeometry(0.22, 14, 10)

    this._cameraPole = new THREE.CylinderGeometry(0.05, 0.06, 3.0, 10)
    this._cameraBox = new THREE.BoxGeometry(0.28, 0.18, 0.18)

    this._bikeFrame = new THREE.BoxGeometry(1.4, 0.05, 0.05)
    this._bikeWheel = new THREE.TorusGeometry(0.28, 0.04, 10, 18)
  }

  generateHydrants({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'Hydrants'

    const red = new THREE.MeshStandardMaterial({ color: 0xd23b3b, roughness: 0.6, metalness: 0.1 })

    for (const p of positions) {
      const h = new THREE.Group()
      h.position.copy(p)

      const body = new THREE.Mesh(this._hydrantBody, red)
      body.position.y = 0.3
      body.castShadow = true
      h.add(body)

      const top = new THREE.Mesh(this._hydrantTop, red)
      top.position.y = 0.62
      top.castShadow = true
      h.add(top)

      g.add(h)
    }

    return g
  }

  generateCameras({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'Cameras'

    const metal = this.materials.metal()
    const dark = new THREE.MeshStandardMaterial({ color: 0x1d2328, roughness: 0.7, metalness: 0.2 })

    for (const p of positions) {
      const c = new THREE.Group()
      c.position.copy(p)

      const pole = new THREE.Mesh(this._cameraPole, metal)
      pole.position.y = 1.5
      pole.castShadow = true
      c.add(pole)

      const box = new THREE.Mesh(this._cameraBox, dark)
      box.position.set(0.2, 2.8, 0)
      box.castShadow = true
      c.add(box)

      g.add(c)
    }

    return g
  }

  generateBikes({ positions = [] } = {}) {
    const g = new THREE.Group()
    g.name = 'Bikes'

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x2d5bff, roughness: 0.6, metalness: 0.1 })
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9, metalness: 0.0 })

    for (const p of positions) {
      const b = new THREE.Group()
      b.position.copy(p)

      const frame = new THREE.Mesh(this._bikeFrame, frameMat)
      frame.position.set(0, 0.55, 0)
      frame.castShadow = true
      b.add(frame)

      const wheel1 = new THREE.Mesh(this._bikeWheel, wheelMat)
      wheel1.rotation.y = Math.PI / 2
      wheel1.position.set(-0.55, 0.28, 0)
      wheel1.castShadow = true
      b.add(wheel1)

      const wheel2 = new THREE.Mesh(this._bikeWheel, wheelMat)
      wheel2.rotation.y = Math.PI / 2
      wheel2.position.set(0.55, 0.28, 0)
      wheel2.castShadow = true
      b.add(wheel2)

      g.add(b)
    }

    return g
  }
}
