import * as THREE from 'three'
import { Lighting } from './Lighting.js'
import { Environment } from './Environment.js'
import { World } from './World.js'
import { CameraController } from './CameraController.js'
import { Controls } from './Controls.js'
import { Animation } from './Animation.js'

export class SceneManager {
  constructor(containerEl) {
    this.containerEl = containerEl

    this.clock = new THREE.Clock()

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(containerEl.clientWidth, containerEl.clientHeight)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.0
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap

    containerEl.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()

    this.cameraController = new CameraController(containerEl)
    this.camera = this.cameraController.camera

    this.controls = new Controls(containerEl, this.cameraController)

    this.lighting = new Lighting(this.scene, this.renderer)
    this.environment = new Environment(this.scene, this.renderer)

    this.world = new World(this.scene, this.renderer)

    this.animation = new Animation(this.scene)

    this._onResize = () => this.resize()
    window.addEventListener('resize', this._onResize)

    this.resize()
  }

  resize() {
    const w = this.containerEl.clientWidth
    const h = this.containerEl.clientHeight

    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  start() {
    this.world.init()
    this.lighting.init()
    this.environment.init()

    this.animation.init(this.world)

    this.renderer.setAnimationLoop(() => {
      const dt = Math.min(this.clock.getDelta(), 0.05)
      const t = this.clock.elapsedTime

      this.controls.update(dt)
      this.world.update(dt, t)
      this.environment.update(dt, t)
      this.animation.update(dt, t)

      this.renderer.render(this.scene, this.camera)
    })
  }

  dispose() {
    window.removeEventListener('resize', this._onResize)
    this.renderer.setAnimationLoop(null)
    this.renderer.dispose()
  }
}
