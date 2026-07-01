import * as THREE from 'three'
import { Materials } from './Materials.js'

export class LifeZoneGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ position = new THREE.Vector3(0, 0, 210) } = {}) {
    const g = new THREE.Group()
    g.name = 'LifeZone'
    g.position.copy(position)

    // Convenience store
    g.add(this._makeShop({
      name: '超市',
      size: new THREE.Vector3(26, 6, 14),
      pos: new THREE.Vector3(-60, 0, 0),
      accent: 0x2b8a6e
    }))

    // Cafe
    g.add(this._makeShop({
      name: '咖啡厅',
      size: new THREE.Vector3(22, 6, 14),
      pos: new THREE.Vector3(-28, 0, 0),
      accent: 0x6b4a2f
    }))

    // Small plaza
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), this.materials.concrete())
    plaza.rotation.x = -Math.PI / 2
    plaza.position.set(-20, 0.021, 24)
    plaza.receiveShadow = true
    g.add(plaza)

    return g
  }

  _makeShop({ name, size, pos, accent }) {
    const g = new THREE.Group()
    g.name = name
    g.position.copy(pos)

    const base = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z), this.materials.concrete())
    base.position.set(0, size.y / 2, 0)
    base.castShadow = true
    base.receiveShadow = true
    g.add(base)

    const glass = new THREE.Mesh(new THREE.BoxGeometry(size.x * 0.8, size.y * 0.55, 0.2), this.materials.glass())
    glass.position.set(0, size.y * 0.5, size.z / 2 + 0.11)
    g.add(glass)

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(size.x * 0.7, 1.0, 0.4),
      new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5, metalness: 0.1 })
    )
    sign.position.set(0, size.y + 0.8, size.z / 2 - 0.2)
    sign.castShadow = true
    g.add(sign)

    const roof = new THREE.Mesh(new THREE.BoxGeometry(size.x + 1.2, 0.6, size.z + 1.2), this.materials.metal())
    roof.position.set(0, size.y + 0.3, 0)
    roof.castShadow = true
    roof.receiveShadow = true
    g.add(roof)

    return g
  }
}
