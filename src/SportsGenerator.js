import * as THREE from 'three'
import { Materials } from './Materials.js'

export class SportsGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ position = new THREE.Vector3(-240, 0, -220) } = {}) {
    const g = new THREE.Group()
    g.name = 'SportsZone'
    g.position.copy(position)

    // Basketball court
    const court = new THREE.Mesh(new THREE.PlaneGeometry(28, 15), new THREE.MeshStandardMaterial({
      color: 0x2b6b7a,
      roughness: 0.85,
      metalness: 0.0
    }))
    court.rotation.x = -Math.PI / 2
    court.position.set(0, 0.021, 0)
    court.receiveShadow = true
    g.add(court)

    const lineMat = this.materials.paint()
    // Center line
    const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 15), lineMat)
    centerLine.rotation.x = -Math.PI / 2
    centerLine.position.set(0, 0.03, 0)
    g.add(centerLine)

    // Two hoops (simple)
    const poleMat = this.materials.metal()
    const backMat = this.materials.paint()
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 3.2, 10)
    const backGeo = new THREE.BoxGeometry(1.2, 0.7, 0.08)
    const rimGeo = new THREE.TorusGeometry(0.23, 0.03, 8, 20)

    const makeHoop = (z) => {
      const h = new THREE.Group()
      const pole = new THREE.Mesh(poleGeo, poleMat)
      pole.position.set(0, 1.6, z)
      pole.castShadow = true
      h.add(pole)

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.9), poleMat)
      arm.position.set(0, 2.7, z - Math.sign(z) * 0.5)
      arm.castShadow = true
      h.add(arm)

      const back = new THREE.Mesh(backGeo, backMat)
      back.position.set(0, 2.7, z - Math.sign(z) * 0.95)
      back.castShadow = true
      h.add(back)

      const rim = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: 0xf36a2b, roughness: 0.55, metalness: 0.2 }))
      rim.rotation.x = Math.PI / 2
      rim.position.set(0, 2.45, z - Math.sign(z) * 1.05)
      rim.castShadow = true
      h.add(rim)

      return h
    }

    g.add(makeHoop(7.0))
    g.add(makeHoop(-7.0))

    // Football field (simplified) + running track ring
    const field = new THREE.Mesh(new THREE.PlaneGeometry(90, 52), new THREE.MeshStandardMaterial({
      color: 0x2f8f4a,
      roughness: 0.92,
      metalness: 0.0
    }))
    field.rotation.x = -Math.PI / 2
    field.position.set(85, 0.021, 10)
    field.receiveShadow = true
    g.add(field)

    const track = new THREE.Mesh(new THREE.RingGeometry(32, 38, 64), new THREE.MeshStandardMaterial({
      color: 0xb24a3f,
      roughness: 0.95,
      metalness: 0.0
    }))
    track.rotation.x = -Math.PI / 2
    track.position.set(85, 0.02, 10)
    track.receiveShadow = true
    g.add(track)

    return g
  }
}
