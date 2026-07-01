import * as THREE from 'three'
import { Materials } from './Materials.js'

// Teaching cluster — all teaching buildings arranged per campus map
// Convention: +x = viewer's LEFT, -x = viewer's RIGHT, +z = north, -z = south (gate)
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

    const makeBuilding = (name, x, z, w, d, floors, rotY = 0) => {
      const bg = new THREE.Group()
      bg.name = name
      const floorH = 3.8
      const totalH = floors * floorH

      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, d), mat)
      base.position.y = 0.75
      base.castShadow = true
      base.receiveShadow = true
      bg.add(base)

      for (let i = 0; i < floors; i++) {
        const y = 1.5 + i * floorH + floorH / 2
        const body = new THREE.Mesh(new THREE.BoxGeometry(w - 2, floorH - 0.3, d - 2), brickMat)
        body.position.set(0, y, 0)
        body.castShadow = true
        body.receiveShadow = true
        bg.add(body)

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
    // Teaching buildings — viewer's LEFT (+x side)
    // Map order from left(=map left) to right(=map right, closer to center)
    // =====================================================

    // North row (z=160): from map left→right: 信义楼<B教>, 知行楼, 敦明楼<A教>
    g.add(makeBuilding('信义楼 <B教>', 160, 160, 48, 20, 5))
    g.add(makeBuilding('知行楼', 80, 160, 40, 16, 4))
    g.add(makeBuilding('敦明楼 <A教>', 0, 160, 48, 20, 5))

    // Middle-upper row (z=60): 明志楼<C教>, 启思楼<D教>
    g.add(makeBuilding('明志楼 <C教>', 80, 60, 46, 18, 5))
    g.add(makeBuilding('启思楼 <D教>', 0, 60, 46, 18, 5))

    // Middle row (z=-10): 德远楼<E教>, 博文楼<F教>
    g.add(makeBuilding('德远楼 <E教>', 80, -10, 46, 18, 5))
    g.add(makeBuilding('博文楼 <F教>', 0, -10, 46, 18, 5))

    // Lower row (z=-80): 守正楼<G教>, 汇通楼<H教>
    g.add(makeBuilding('守正楼 <G教>', 80, -80, 44, 16, 4))
    g.add(makeBuilding('汇通楼 <H教>', 0, -80, 44, 16, 4))

    // Bottom cluster (z=-140 to -200): 2x2 grid + 济物楼
    g.add(makeBuilding('正心楼 <I教>', 160, -140, 40, 16, 4))
    g.add(makeBuilding('明德楼 <K教>', 80, -140, 40, 16, 4))
    g.add(makeBuilding('文汇楼 <L教>', 160, -200, 40, 16, 4))
    g.add(makeBuilding('齐物楼 <M教>', 80, -200, 40, 16, 4))
    g.add(makeBuilding('济物楼', 0, -140, 40, 16, 4))

    return g
  }
}
