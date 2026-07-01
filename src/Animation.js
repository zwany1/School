import * as THREE from 'three'

export class Animation {
  constructor(scene) {
    this.scene = scene
    this.world = null

    this._tmpM = new THREE.Matrix4()
    this._tmpP = new THREE.Vector3()
    this._tmpQ = new THREE.Quaternion()
    this._tmpS = new THREE.Vector3()
  }

  init(world) {
    this.world = world
  }

  update(dt, t) {
    const campus = this.world?.campusGroup

    // Fountain jets pulse
    const fountain = campus?.userData?.fountain
    const jets = fountain?.userData?.jets
    if (jets) {
      const n = jets.count
      for (let i = 0; i < n; i++) {
        const phase = i * 0.35
        const h = 2.0 + 2.0 * Math.max(0, Math.sin(t * 2.2 + phase))

        jets.getMatrixAt(i, this._tmpM)
        this._tmpM.decompose(this._tmpP, this._tmpQ, this._tmpS)
        this._tmpS.set(1, h, 1)
        this._tmpM.compose(this._tmpP, this._tmpQ, this._tmpS)
        jets.setMatrixAt(i, this._tmpM)
      }
      jets.instanceMatrix.needsUpdate = true
    }

    // Lake water subtle shimmer
    const lake = campus?.userData?.lake
    const water = lake?.userData?.waterMesh
    if (water && water.material) {
      water.material.opacity = 0.72 + 0.06 * Math.sin(t * 1.1)
    }

    // Flag wave (simple vertex-like deform on CPU by moving vertices)
    const gate = campus?.userData?.gate
    const flag = gate?.userData?.flag
    if (flag && flag.geometry && flag.geometry.attributes?.position) {
      const pos = flag.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const y = pos.getY(i)
        const wave = Math.sin(t * 3.0 + x * 2.2 + y * 1.1) * 0.08
        pos.setZ(i, wave)
      }
      pos.needsUpdate = true
      flag.geometry.computeVertexNormals()
    }
  }
}
