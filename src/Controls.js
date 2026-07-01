import * as THREE from 'three'

export class Controls {
  constructor(domElement, cameraController) {
    this.domElement = domElement
    this.cameraController = cameraController
    this.camera = cameraController.camera

    this.enabled = true

    this.moveSpeed = 40.0
    this.lookSpeed = 0.002

    this.pitch = 0
    this.yaw = 0

    this.keys = {
      w: false,
      a: false,
      s: false,
      d: false,
      q: false,
      e: false,
      shift: false
    }

    this.pointerLocked = false

    this._onPointerDown = () => {
      if (!this.pointerLocked) this.domElement.requestPointerLock()
    }

    this._onPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === this.domElement
    }

    this._onMouseMove = (e) => {
      if (!this.pointerLocked || !this.enabled) return
      this.yaw -= e.movementX * this.lookSpeed
      // Inverted vertical look: moving mouse up looks down, moving mouse down looks up
      this.pitch -= e.movementY * this.lookSpeed
      this.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.pitch))
    }

    this._onKeyDown = (e) => this._setKey(e.code, true)
    this._onKeyUp = (e) => this._setKey(e.code, false)

    this.domElement.addEventListener('mousedown', this._onPointerDown)
    document.addEventListener('pointerlockchange', this._onPointerLockChange)
    window.addEventListener('mousemove', this._onMouseMove)
    window.addEventListener('keydown', this._onKeyDown)
    window.addEventListener('keyup', this._onKeyUp)

    this._tmpVec3 = new THREE.Vector3()
    this._forward = new THREE.Vector3()
    this._right = new THREE.Vector3()
    this._up = new THREE.Vector3(0, 1, 0)

    this.camera.rotation.order = 'YXZ'

    // Initialize yaw/pitch from controller's stable spawn yaw/pitch.
    // (Avoid using camera.rotation after lookAt(); it may be Euler-flipped.)
    this._syncFromCameraController()

    // Re-sync on pointer lock enter to avoid a one-frame flip when locking.
    // Some browsers deliver an initial mousemove burst; we want deterministic state.
    const _origPointerLockChange = this._onPointerLockChange
    this._onPointerLockChange = () => {
      _origPointerLockChange()
      if (this.pointerLocked) this._syncFromCameraController()
    }

    // Re-register listener with wrapped handler
    document.removeEventListener('pointerlockchange', _origPointerLockChange)
    document.addEventListener('pointerlockchange', this._onPointerLockChange)
  }

  _syncFromCameraController() {
    const cc = this.cameraController
    if (typeof cc.spawnYaw === 'number' && typeof cc.spawnPitch === 'number') {
      this.yaw = cc.spawnYaw
      this.pitch = cc.spawnPitch
    } else {
      // Fallback (shouldn't happen): derive from camera quaternion in a stable order.
      const e = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ')
      this.yaw = e.y
      this.pitch = e.x
    }
  }

  _setKey(code, down) {
    switch (code) {
      case 'KeyW': this.keys.w = down; break
      case 'KeyA': this.keys.a = down; break
      case 'KeyS': this.keys.s = down; break
      case 'KeyD': this.keys.d = down; break
      case 'KeyQ': this.keys.q = down; break
      case 'KeyE': this.keys.e = down; break
      case 'ShiftLeft':
      case 'ShiftRight': this.keys.shift = down; break
      default:
        break
    }
  }

  update(dt) {
    if (!this.enabled) return

    const speed = this.moveSpeed * (this.keys.shift ? 2.0 : 1.0)

    this.camera.rotation.y = this.yaw
    this.camera.rotation.x = this.pitch

    this._forward.set(0, 0, -1).applyQuaternion(this.camera.quaternion)
    this._right.set(1, 0, 0).applyQuaternion(this.camera.quaternion)
    this._forward.y = 0
    this._right.y = 0
    this._forward.normalize()
    this._right.normalize()

    this._tmpVec3.set(0, 0, 0)
    if (this.keys.w) this._tmpVec3.add(this._forward)
    if (this.keys.s) this._tmpVec3.sub(this._forward)
    if (this.keys.d) this._tmpVec3.add(this._right)
    if (this.keys.a) this._tmpVec3.sub(this._right)
    if (this.keys.e) this._tmpVec3.add(this._up)
    if (this.keys.q) this._tmpVec3.sub(this._up)

    if (this._tmpVec3.lengthSq() > 0) {
      this._tmpVec3.normalize().multiplyScalar(speed * dt)
      this.camera.position.add(this._tmpVec3)
    }
  }
}
