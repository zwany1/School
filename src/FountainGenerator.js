import * as THREE from 'three'
import { Materials } from './Materials.js'

export class FountainGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ position = new THREE.Vector3(0, 0, 0), radius = 12 } = {}) {
    const g = new THREE.Group()
    g.name = 'Fountain'
    g.position.copy(position)

    // Base basin
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 1.2, 48),
      this.materials.concrete()
    )
    basin.position.y = 0.6
    basin.castShadow = true
    basin.receiveShadow = true
    g.add(basin)

    // Inner water
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x4db4d6,
      roughness: 0.06,
      metalness: 0.0,
      transparent: true,
      opacity: 0.72
    })
    const water = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.15, 48), waterMat)
    water.position.y = 1.05
    g.add(water)

    // Nozzles (instanced)
    const nozzleGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.4, 10)
    const nozzleMat = this.materials.metal()

    const nozzleCount = 10
    const nozzles = new THREE.InstancedMesh(nozzleGeo, nozzleMat, nozzleCount)
    nozzles.castShadow = true

    const m = new THREE.Matrix4()
    const p = new THREE.Vector3()
    const q = new THREE.Quaternion()
    const s = new THREE.Vector3(1, 1, 1)

    for (let i = 0; i < nozzleCount; i++) {
      const a = (i / nozzleCount) * Math.PI * 2
      p.set(Math.cos(a) * radius * 0.35, 1.2, Math.sin(a) * radius * 0.35)
      m.compose(p, q, s)
      nozzles.setMatrixAt(i, m)
    }
    g.add(nozzles)

    // Water jets as lines (animated by scaling)
    const jetGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 8)
    const jetMat = new THREE.MeshStandardMaterial({
      color: 0xbfefff,
      roughness: 0.02,
      metalness: 0.0,
      transparent: true,
      opacity: 0.8
    })
    const jets = new THREE.InstancedMesh(jetGeo, jetMat, nozzleCount)

    for (let i = 0; i < nozzleCount; i++) {
      const a = (i / nozzleCount) * Math.PI * 2
      p.set(Math.cos(a) * radius * 0.35, 1.8, Math.sin(a) * radius * 0.35)
      m.compose(p, q, s)
      jets.setMatrixAt(i, m)
    }
    g.add(jets)

    g.userData.jets = jets

    return g
  }
}
