import * as THREE from 'three'

export class Lighting {
  constructor(scene, renderer) {
    this.scene = scene
    this.renderer = renderer

    this.dirLight = null
  }

  init() {
    const hemi = new THREE.HemisphereLight(0xb9d9ff, 0x3b5a3b, 0.7)
    hemi.position.set(0, 200, 0)
    this.scene.add(hemi)

    const ambient = new THREE.AmbientLight(0xffffff, 0.18)
    this.scene.add(ambient)

    this.dirLight = new THREE.DirectionalLight(0xffffff, 2.6)
    this.dirLight.position.set(120, 220, 60)
    this.dirLight.castShadow = true

    const d = 350
    this.dirLight.shadow.camera.left = -d
    this.dirLight.shadow.camera.right = d
    this.dirLight.shadow.camera.top = d
    this.dirLight.shadow.camera.bottom = -d
    this.dirLight.shadow.camera.near = 10
    this.dirLight.shadow.camera.far = 700
    this.dirLight.shadow.mapSize.set(2048, 2048)
    this.dirLight.shadow.bias = -0.0002

    this.scene.add(this.dirLight)
  }
}
