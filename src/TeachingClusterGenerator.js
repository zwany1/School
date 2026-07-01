import * as THREE from 'three'
import { Materials } from './Materials.js'

// Teaching cluster — all teaching buildings arranged per campus map
export class TeachingClusterGenerator {
  constructor() {
    this.materials = new Materials()
  }

  generate({ origin = new THREE.Vector3(0, 0, 0), heightSampler = null } = {}) {
    const g = new THREE.Group()
    g.name = 'TeachingCluster'
    g.position.copy(origin)

    const sampleY = heightSampler || ((x, z) => 0)
    const mat = this.materials.concrete()
    const glass = this.materials.glass()
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x9a5030, roughness: 0.85, metalness: 0.05 })

    // Helper: create a teaching building (red brick)
    const makeBuilding = (name, x, z, w, d, floors, rotY = 0) => {
      const bg = new THREE.Group()
      bg.name = name
      const floorH = 3.8
      const totalH = floors * floorH

      // Base
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, d), mat)
      base.position.y = 0.75
      base.castShadow = true
      base.receiveShadow = true
      bg.add(base)

      // Floors (red brick)
      for (let i = 0; i < floors; i++) {
        const y = 1.5 + i * floorH + floorH / 2
        const body = new THREE.Mesh(new THREE.BoxGeometry(w - 2, floorH - 0.3, d - 2), brickMat)
        body.position.set(0, y, 0)
        body.castShadow = true
        body.receiveShadow = true
        bg.add(body)

        // Windows on front and back
        const winGeo = new THREE.BoxGeometry(2.0, 1.5, 0.12)
        const cols = Math.floor((w - 6) / 3.5)
        for (let c = 0; c < cols; c++) {
          const wx = -(cols - 1) * 1.75 / 2 + c * 3.5
          const wf = new THREE.Mesh(winGeo, glass)
          wf.position.set(wx, y + 0.2, d / 2 - 0.9)
          bg.add(wf)
          const wb = new THREE.Mesh(winGeo, glass)
          wb.position.set(wx, y + 0.2, -d / 2 + 0.9)
          bg.add(wb)
        }

        // Windows on sides
        const sideCols = Math.floor((d - 6) / 3.5)
        for (let c = 0; c < sideCols; c++) {
          const wz = -(sideCols - 1) * 1.75 / 2 + c * 3.5
          const wl = new THREE.Mesh(winGeo, glass)
          wl.rotation.y = Math.PI / 2
          wl.position.set(-w / 2 + 0.9, y + 0.2, wz)
          bg.add(wl)
          const wr = new THREE.Mesh(winGeo, glass)
          wr.rotation.y = Math.PI / 2
          wr.position.set(w / 2 - 0.9, y + 0.2, wz)
          bg.add(wr)
        }
      }

      // Roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.8, d), this.materials.metal())
      roof.position.set(0, 1.5 + totalH + 0.4, 0)
      roof.castShadow = true
      roof.receiveShadow = true
      bg.add(roof)

      bg.position.set(x, sampleY(origin.x + x, origin.z + z), z)
      bg.rotation.y = rotY
      return bg
    }

    // =====================================================
    // Teaching buildings per map (red brick, 4-5 floors)
    // Map shows teaching buildings in lower half of campus
    // =====================================================

    // Left side: 敬明楼 <A教>, 知行楼, 信义楼 <B教>
    g.add(makeBuilding('敬明楼 <A教>', -140, -60, 48, 20, 5))
    g.add(makeBuilding('知行楼', -140, 0, 40, 16, 4))
    g.add(makeBuilding('信义楼 <B教>', -140, 60, 48, 20, 5))

    // Center: 启思楼 <D教>, 博文楼 <F教>
    g.add(makeBuilding('启思楼 <D教>', -20, 60, 46, 18, 5))
    g.add(makeBuilding('博文楼 <F教>', 60, 60, 46, 18, 5))

    // Center-right: 明志楼 <C教>, 德远楼 <E教>, 守正楼 <G教>
    g.add(makeBuilding('明志楼 <C教>', -20, -40, 46, 18, 5))
    g.add(makeBuilding('德远楼 <E教>', 60, -40, 46, 18, 5))
    g.add(makeBuilding('守正楼 <G教>', 140, -40, 44, 16, 4))

    // Right side: 汇通楼 <H教>
    g.add(makeBuilding('汇通楼 <H教>', 140, 60, 44, 16, 4))

    // Bottom extension: 正心楼 <I教>, 明德楼 <K教>, 文汇楼 <L教>, 齐物楼 <M教>
    g.add(makeBuilding('正心楼 <I教>', -80, 160, 40, 16, 4))
    g.add(makeBuilding('明德楼 <K教>', -10, 160, 40, 16, 4))
    g.add(makeBuilding('文汇楼 <L教>', -80, 220, 40, 16, 4))
    g.add(makeBuilding('齐物楼 <M教>', -10, 220, 40, 16, 4))

    return g
  }
}
