import * as THREE from 'three'

export class CameraController {
  constructor(containerEl) {
    this.containerEl = containerEl

    // Default spawn: outside the gate, facing inward along main axis.
    // This matches the "from the gate entering campus" narrative while keeping FPS controls.
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 5000)

    const spawnPos = new THREE.Vector3(0, 1.75, -385)
    const lookTarget = new THREE.Vector3(0, 1.6, -320)

    this.camera.position.copy(spawnPos)

    // IMPORTANT: Do NOT use lookAt() + quaternion->euler here.
    // Euler has multiple equivalent solutions; some will appear upside-down once Controls
    // starts driving yaw/pitch. Instead, compute yaw/pitch directly from the look direction.
    const dir = lookTarget.clone().sub(spawnPos).normalize()

    // Yaw: rotation around Y so that forward (0,0,-1) points to dir in XZ plane.
    // Pitch: rotation around X (in YXZ order) to look up/down.
    // Our Controls convention: mouse up => pitch increases (looks up), so pitch sign matches -asin(dir.y).
    const yaw = Math.atan2(dir.x, -dir.z)
    const pitch = -Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1))

    this.spawnYaw = yaw
    this.spawnPitch = pitch

    // Apply initial orientation for visuals before pointer lock.
    this.camera.rotation.order = 'YXZ'
    this.camera.rotation.y = this.spawnYaw
    this.camera.rotation.x = this.spawnPitch

    this.velocity = new THREE.Vector3()
  }
}
