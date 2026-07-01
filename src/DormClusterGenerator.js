import * as THREE from 'three'
import { BuildingGenerator } from './BuildingGenerator.js'
import { Materials } from './Materials.js'

// Dormitory cluster: multiple dorm blocks + front activity band + bike sheds
export class DormClusterGenerator {
  constructor() {
    this.buildings = new BuildingGenerator()
    this.materials = new Materials()
  }

  // heightSampler: (x,z)=>y
  generate({ origin = new THREE.Vector3(-160, 0, 80), heightSampler = null } = {}) {
    const g = new THREE.Group()
    g.name = 'DormCluster'
    g.position.copy(origin)

    const sampleY = heightSampler || ((x, z) => 0)

    // Helper: conform a plane mesh by sampling height in world coords
    const conformPlaneWorld = (mesh, yBias) => {
      const pos = mesh.geometry.attributes.position
      for (let i = 0; i < pos.count; i++) {
        const lx = pos.getX(i)
        const lz = pos.getZ(i)
        const wx = origin.x + mesh.position.x + lx
        const wz = origin.z + mesh.position.z + lz
        pos.setY(i, sampleY(wx, wz) + yBias)
      }
      pos.needsUpdate = true
      mesh.geometry.computeVertexNormals()
    }

    // Activity band / inner street (concrete)
    const innerStreet = new THREE.Mesh(new THREE.PlaneGeometry(220, 34, 44, 6), this.materials.concrete())
    innerStreet.rotation.x = -Math.PI / 2
    innerStreet.position.set(0, 0, 40)
    innerStreet.receiveShadow = true
    conformPlaneWorld(innerStreet, 0.022)
    g.add(innerStreet)

    // Dorm blocks: 4 parallel buildings with consistent spacing
    const dormPositions = [
      new THREE.Vector3(-70, 0, 0),
      new THREE.Vector3(-20, 0, 0),
      new THREE.Vector3(30, 0, 0),
      new THREE.Vector3(80, 0, 0)
    ]

    dormPositions.forEach((p, idx) => {
      const dorm = this.buildings.generateDorm(`宿舍楼${idx + 1}`, p)
      dorm.rotation.y = Math.PI // face south toward inner street
      g.add(dorm)

      // Lift dorm group to terrain at its footprint center
      dorm.position.y = sampleY(origin.x + p.x, origin.z + p.z)
    })

    // Bike sheds (simple) along the inner street
    const shedMat = this.materials.metal()
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x2a333b, roughness: 0.75, metalness: 0.2 })

    const makeShed = (x, z) => {
      const s = new THREE.Group()
      s.name = 'BikeShed'

      const roof = new THREE.Mesh(new THREE.BoxGeometry(22, 0.25, 6.5), roofMat)
      roof.position.y = 2.6
      roof.castShadow = true
      roof.receiveShadow = true
      s.add(roof)

      const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 10)
      for (let i = 0; i < 6; i++) {
        const p = new THREE.Mesh(postGeo, shedMat)
        p.position.set(-10 + i * 4, 1.25, -2.8)
        p.castShadow = true
        s.add(p)

        const p2 = new THREE.Mesh(postGeo, shedMat)
        p2.position.set(-10 + i * 4, 1.25, 2.8)
        p2.castShadow = true
        s.add(p2)
      }

      // simple bike racks
      const rackGeo = new THREE.BoxGeometry(0.08, 0.6, 5.5)
      for (let i = 0; i < 8; i++) {
        const r = new THREE.Mesh(rackGeo, shedMat)
        r.position.set(-9 + i * 2.6, 0.3, 0)
        r.castShadow = true
        s.add(r)
      }

      s.position.set(x, 0, z)
      s.position.y = sampleY(origin.x + x, origin.z + z)
      return s
    }

    g.add(makeShed(-55, 58))
    g.add(makeShed(0, 58))
    g.add(makeShed(55, 58))

    return g
  }
}
