import * as THREE from 'three'
import { Materials } from './Materials.js'
import { Utils } from './Utils.js'

export class LakeGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ center = new THREE.Vector3(260, 0, -220), radius = 55 } = {}) {
    const g = new THREE.Group()
    g.name = 'Lake'

    // Simple lake: shallow depression ring + water plane
    const shore = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.75, radius, 64, 2),
      this.materials.concrete()
    )
    shore.rotation.x = -Math.PI / 2
    shore.position.set(center.x, 0.015, center.z)
    shore.receiveShadow = true
    g.add(shore)

    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x3aa0c9,
      roughness: 0.08,
      metalness: 0.0,
      transparent: true,
      opacity: 0.75
    })

    const water = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.74, 64), waterMat)
    water.rotation.x = -Math.PI / 2
    water.position.set(center.x, 0.02, center.z)
    water.receiveShadow = false
    g.add(water)

    // Store for animation hooks
    g.userData.waterMesh = water
    g.userData.center = center.clone()
    g.userData.radius = radius

    return g
  }
}
