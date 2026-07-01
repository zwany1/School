import * as THREE from 'three'
import { CampusGenerator } from './CampusGenerator.js'

export class World {
  constructor(scene, renderer) {
    this.scene = scene
    this.renderer = renderer

    this.root = new THREE.Group()
    this.root.name = 'WorldRoot'
    this.scene.add(this.root)

    this.campus = new CampusGenerator()

    this.campusGroup = null
  }

  init() {
    this.campusGroup = this.campus.generate()
    this.root.add(this.campusGroup)
  }

  update(dt, t) {
    // World-level updates could go here (LOD management, streaming, etc.)
  }
}
