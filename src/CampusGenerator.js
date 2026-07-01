import * as THREE from 'three'
import { RoadGenerator } from './RoadGenerator.js'
import { BuildingGenerator } from './BuildingGenerator.js'
import { TreeGenerator } from './TreeGenerator.js'
import { GrassGenerator } from './GrassGenerator.js'
import { LakeGenerator } from './LakeGenerator.js'
import { FountainGenerator } from './FountainGenerator.js'
import { PropsGenerator } from './PropsGenerator.js'
import { GateGenerator } from './GateGenerator.js'
import { SportsGenerator } from './SportsGenerator.js'
import { LifeZoneGenerator } from './LifeZoneGenerator.js'
import { RoadNetworkGenerator } from './RoadNetworkGenerator.js'
import { AdminBuildingGenerator } from './AdminBuildingGenerator.js'
import { LabBuildingGenerator } from './LabBuildingGenerator.js'
import { TeachingClusterGenerator } from './TeachingClusterGenerator.js'
import { LandscapeGenerator } from './LandscapeGenerator.js'
import { DetailPropsGenerator } from './DetailPropsGenerator.js'
import { EntranceApproachGenerator } from './EntranceApproachGenerator.js'
import { EntranceDetailsGenerator } from './EntranceDetailsGenerator.js'
import { DormClusterGenerator } from './DormClusterGenerator.js'

export class CampusGenerator {
  constructor() {
    this.size = 800

    this.roadGen = new RoadGenerator(this.size)
    this.roadNetGen = new RoadNetworkGenerator(this.size)

    this.buildingGen = new BuildingGenerator()
    this.adminGen = new AdminBuildingGenerator()
    this.labGen = new LabBuildingGenerator()
    this.teachingClusterGen = new TeachingClusterGenerator()

    this.treeGen = new TreeGenerator()
    this.grassGen = new GrassGenerator(this.size)
    this.lakeGen = new LakeGenerator()
    this.fountainGen = new FountainGenerator()

    this.propsGen = new PropsGenerator()
    this.detailPropsGen = new DetailPropsGenerator()
    this.landscapeGen = new LandscapeGenerator()

    this.gateGen = new GateGenerator()
    this.entranceApproachGen = new EntranceApproachGenerator()
    this.entranceDetailsGen = new EntranceDetailsGenerator()
    this.sportsGen = new SportsGenerator()
    this.lifeZoneGen = new LifeZoneGenerator()
    this.dormClusterGen = new DormClusterGenerator()
  }

  generate() {
    const g = new THREE.Group()
    g.name = 'Campus'

    // Ground (procedural terrain)
    const ground = this.grassGen.generate()
    g.add(ground)

    const heightSampler = (x, z) => this.grassGen.getHeight(x, z)

    // Base roads + road network
    g.add(this.roadGen.generate({ heightSampler }))
    g.add(this.roadNetGen.generate({ heightSampler }))

    // Gate
    const gateZ = -350
    g.add(this.entranceApproachGen.generate({ gateWorldZ: gateZ, width: 170, heightSampler }))
    const gate = this.gateGen.generate({ position: new THREE.Vector3(0, 0, gateZ), width: 130 })
    g.add(gate)
    g.add(this.entranceDetailsGen.generate({ gateWorldZ: gateZ, heightSampler }))

    // =====================================================
    // Teaching zone — left side of campus
    // =====================================================
    g.add(this.teachingClusterGen.generate({ origin: new THREE.Vector3(0, 0, 0), heightSampler }))

    // =====================================================
    // Shared building helpers
    // =====================================================
    const mat = this.buildingGen.materials.concrete()
    const glass = this.buildingGen.materials.glass()
    const metalMat = this.buildingGen.materials.metal()

    // Dormitory building (light blue/cyan)
    const dormMat = new THREE.MeshStandardMaterial({ color: 0x88bbcc, roughness: 0.75, metalness: 0.05 })
    const dormWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.8, metalness: 0.03 })

    const makeDormBuilding = (name, x, z, w, d, floors, accentColor = 0x88bbcc) => {
      const bg = new THREE.Group()
      bg.name = name
      const floorH = 3.2
      const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.7, metalness: 0.05 })

      // Base
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), mat)
      base.position.y = 0.6
      base.castShadow = true
      base.receiveShadow = true
      bg.add(base)

      // Floors (white/grey with colored accents)
      for (let i = 0; i < floors; i++) {
        const y = 1.2 + i * floorH + floorH / 2
        const body = new THREE.Mesh(new THREE.BoxGeometry(w - 1.5, floorH - 0.2, d - 1.5), dormWhiteMat)
        body.position.set(0, y, 0)
        body.castShadow = true
        body.receiveShadow = true
        bg.add(body)

        // Accent strips on facade
        const stripL = new THREE.Mesh(new THREE.BoxGeometry(1.5, floorH - 0.3, 0.15), accentMat)
        stripL.position.set(-w / 2 + 2, y, d / 2 + 0.08)
        bg.add(stripL)
        const stripR = new THREE.Mesh(new THREE.BoxGeometry(1.5, floorH - 0.3, 0.15), accentMat)
        stripR.position.set(w / 2 - 2, y, d / 2 + 0.08)
        bg.add(stripR)

        // Windows
        const winGeo = new THREE.BoxGeometry(1.6, 1.3, 0.12)
        const cols = Math.floor((w - 6) / 3)
        for (let c = 0; c < cols; c++) {
          const wx = -(cols - 1) * 1.5 + c * 3
          const wf = new THREE.Mesh(winGeo, glass)
          wf.position.set(wx, y + 0.15, d / 2 - 0.7)
          bg.add(wf)
          const wb = new THREE.Mesh(winGeo, glass)
          wb.position.set(wx, y + 0.15, -d / 2 + 0.7)
          bg.add(wb)
        }
      }

      // Roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), metalMat)
      roof.position.set(0, 1.2 + floors * floorH + 0.3, 0)
      roof.castShadow = true
      bg.add(roof)

      bg.position.set(x, heightSampler(x, z), z)
      return bg
    }

    // Generic building helper
    const makeBuilding = (name, x, z, w, d, floors, color = 0x9a5030) => {
      const bg = new THREE.Group()
      bg.name = name
      const floorH = 3.6
      const bMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.05 })
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), mat)
      base.position.y = 0.6
      base.castShadow = true
      base.receiveShadow = true
      bg.add(base)
      for (let i = 0; i < floors; i++) {
        const y = 1.2 + i * floorH + floorH / 2
        const body = new THREE.Mesh(new THREE.BoxGeometry(w - 1.5, floorH - 0.2, d - 1.5), bMat)
        body.position.set(0, y, 0)
        body.castShadow = true
        body.receiveShadow = true
        bg.add(body)
        const winGeo = new THREE.BoxGeometry(1.8, 1.3, 0.12)
        const cols = Math.floor((w - 4) / 3.2)
        for (let c = 0; c < cols; c++) {
          const wx = -(cols - 1) * 1.6 + c * 3.2
          const wf = new THREE.Mesh(winGeo, glass)
          wf.position.set(wx, y + 0.15, d / 2 - 0.75)
          bg.add(wf)
          const wb = new THREE.Mesh(winGeo, glass)
          wb.position.set(wx, y + 0.15, -d / 2 + 0.75)
          bg.add(wb)
        }
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w, 0.6, d), metalMat)
      roof.position.set(0, 1.2 + floors * floorH + 0.3, 0)
      roof.castShadow = true
      bg.add(roof)
      bg.position.set(x, heightSampler(x, z), z)
      return bg
    }

    // =====================================================
    // Dormitory buildings (崇*楼) — light blue/cyan, upper-left area
    // =====================================================
    g.add(makeDormBuilding('崇贤楼', -160, -120, 38, 16, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇善楼', -80, -120, 38, 16, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇礼楼', 0, -100, 38, 16, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇德楼', -180, -40, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇仁楼', -100, -40, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇义楼', -20, -40, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇智楼', -160, 40, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇信楼', -80, 40, 36, 14, 6, 0x88bbcc))

    // =====================================================
    // Lake in dormitory area
    // =====================================================
    const lakeMat = new THREE.MeshStandardMaterial({ color: 0x2277aa, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 })
    const lakeShape = new THREE.Mesh(new THREE.CircleGeometry(25, 32), lakeMat)
    lakeShape.rotation.x = -Math.PI / 2
    lakeShape.position.set(-100, 0.1, -80)
    lakeShape.receiveShadow = true
    g.add(lakeShape)

    // =====================================================
    // Service buildings — center campus
    // =====================================================
    g.add(this.buildingGen.generateCanteen('苍蔡楼 (食堂)', new THREE.Vector3(0, 0, -40)))
    g.add(makeBuilding('菜鸟驿站', 80, -80, 20, 12, 1, 0xd0c0a0))
    g.add(makeBuilding('一站式服务中心', -60, 120, 50, 14, 2, 0xd0c8b0))

    // =====================================================
    // 兴* buildings — right side
    // =====================================================
    g.add(makeBuilding('兴创楼', 180, -120, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴业楼', 180, -60, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴苦楼', 180, 0, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴企楼', 180, 60, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴智楼', 180, 120, 32, 14, 4, 0xc0b090))

    // =====================================================
    // 行健楼 — top-right
    // =====================================================
    g.add(makeBuilding('行健楼', 140, 180, 44, 18, 5, 0xa09080))

    // =====================================================
    // 游泳池 — top-right
    // =====================================================
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x3388bb, roughness: 0.2, metalness: 0.1 })
    const pool = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 20), poolMat)
    pool.position.set(80, 0.25, 180)
    pool.receiveShadow = true
    g.add(pool)
    const poolEdge = new THREE.Mesh(new THREE.BoxGeometry(32, 0.8, 22), mat)
    poolEdge.position.set(80, 0.4, 180)
    poolEdge.receiveShadow = true
    g.add(poolEdge)

    // =====================================================
    // 田径场 — right side (large)
    // =====================================================
    const trackMat = new THREE.MeshStandardMaterial({ color: 0xc05030, roughness: 0.85, metalness: 0.0 })
    const track = new THREE.Mesh(new THREE.BoxGeometry(80, 0.15, 50), trackMat)
    track.position.set(100, 0.08, 20)
    track.receiveShadow = true
    g.add(track)
    const fieldMat = new THREE.MeshStandardMaterial({ color: 0x3a8a3a, roughness: 0.9, metalness: 0.0 })
    const field = new THREE.Mesh(new THREE.BoxGeometry(60, 0.16, 34), fieldMat)
    field.position.set(100, 0.09, 20)
    field.receiveShadow = true
    g.add(field)

    // =====================================================
    // 老悦楼 — top
    // =====================================================
    g.add(makeBuilding('老悦楼', -80, 220, 30, 14, 3, 0xb0a090))

    // =====================================================
    // 临时停车场 — bottom-right
    // =====================================================
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.95, metalness: 0.0 })
    const parking = new THREE.Mesh(new THREE.BoxGeometry(60, 0.1, 40), parkMat)
    parking.position.set(80, 0.05, 220)
    parking.receiveShadow = true
    g.add(parking)

    // =====================================================
    // Roads — matching map layout
    // =====================================================
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.9, metalness: 0.0 })

    // Main entrance road — gate to campus center
    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(20, 0.05, 300), roadMat)
    mainRoad.position.set(0, 0.03, -200)
    mainRoad.receiveShadow = true
    g.add(mainRoad)

    // East-west roads
    const ew1 = new THREE.Mesh(new THREE.BoxGeometry(400, 0.05, 12), roadMat)
    ew1.position.set(-20, 0.03, -140)
    ew1.receiveShadow = true
    g.add(ew1)
    const ew2 = new THREE.Mesh(new THREE.BoxGeometry(400, 0.05, 12), roadMat)
    ew2.position.set(-20, 0.03, -20)
    ew2.receiveShadow = true
    g.add(ew2)
    const ew3 = new THREE.Mesh(new THREE.BoxGeometry(300, 0.05, 12), roadMat)
    ew3.position.set(-60, 0.03, 100)
    ew3.receiveShadow = true
    g.add(ew3)

    // North-south roads
    const ns1 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.05, 400), roadMat)
    ns1.position.set(-180, 0.03, -40)
    ns1.receiveShadow = true
    g.add(ns1)
    const ns2 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.05, 400), roadMat)
    ns2.position.set(-60, 0.03, -40)
    ns2.receiveShadow = true
    g.add(ns2)
    const ns3 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.05, 300), roadMat)
    ns3.position.set(60, 0.03, 0)
    ns3.receiveShadow = true
    g.add(ns3)
    const ns4 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.05, 300), roadMat)
    ns4.position.set(160, 0.03, 0)
    ns4.receiveShadow = true
    g.add(ns4)

    // Perimeter road
    const periTop = new THREE.Mesh(new THREE.BoxGeometry(450, 0.05, 10), roadMat)
    periTop.position.set(-40, 0.03, 250)
    periTop.receiveShadow = true
    g.add(periTop)
    const periBot = new THREE.Mesh(new THREE.BoxGeometry(450, 0.05, 10), roadMat)
    periBot.position.set(-40, 0.03, -280)
    periBot.receiveShadow = true
    g.add(periBot)
    const periLeft = new THREE.Mesh(new THREE.BoxGeometry(10, 0.05, 540), roadMat)
    periLeft.position.set(-250, 0.03, -10)
    periLeft.receiveShadow = true
    g.add(periLeft)
    const periRight = new THREE.Mesh(new THREE.BoxGeometry(10, 0.05, 540), roadMat)
    periRight.position.set(200, 0.03, -10)
    periRight.receiveShadow = true
    g.add(periRight)

    // =====================================================
    // Road lane markings
    // =====================================================
    const laneMat = new THREE.MeshStandardMaterial({ color: 0xdddd44, roughness: 0.6, metalness: 0.0 })
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.0 })

    // Main road center line
    for (let z = -340; z < -50; z += 8) {
      const d1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 3), laneMat)
      d1.position.set(-0.4, 0.06, z)
      g.add(d1)
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 3), laneMat)
      d2.position.set(0.4, 0.06, z)
      g.add(d2)
    }

    // Main road edge lines
    for (let z = -340; z < -50; z += 4) {
      const eL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 2), whiteMat)
      eL.position.set(-9, 0.06, z)
      g.add(eL)
      const eR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 2), whiteMat)
      eR.position.set(9, 0.06, z)
      g.add(eR)
    }

    // EW road center lines
    for (let x = -200; x < 180; x += 8) {
      const d = new THREE.Mesh(new THREE.BoxGeometry(3, 0.06, 0.25), laneMat)
      d.position.set(x, 0.06, -140)
      g.add(d)
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(3, 0.06, 0.25), laneMat)
      d2.position.set(x, 0.06, -20)
      g.add(d2)
    }

    // =====================================================
    // Building name labels
    // =====================================================
    const makeLabel = (text, x, y, z) => {
      const canvas = document.createElement('canvas')
      canvas.width = 512
      canvas.height = 128
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, 512, 128)
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 64px "SimSun", "Microsoft YaHei", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, 256, 64)
      const tex = new THREE.CanvasTexture(canvas)
      tex.needsUpdate = true
      const planeMat = new THREE.MeshStandardMaterial({
        map: tex, transparent: true, side: THREE.DoubleSide,
        emissive: 0xffffff, emissiveIntensity: 0.3
      })
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), planeMat)
      plane.position.set(x, y, z)
      plane.rotation.y = Math.PI
      return plane
    }

    // Teaching building labels
    g.add(makeLabel('敬明楼 A教', -140, 22, -60))
    g.add(makeLabel('信义楼 B教', -140, 22, 60))
    g.add(makeLabel('明志楼 C教', -20, 20, -40))
    g.add(makeLabel('启思楼 D教', -20, 20, 60))
    g.add(makeLabel('德远楼 E教', 60, 20, -40))
    g.add(makeLabel('博文楼 F教', 60, 20, 60))
    g.add(makeLabel('守正楼 G教', 140, 18, -40))
    g.add(makeLabel('汇通楼 H教', 140, 18, 60))
    g.add(makeLabel('知行楼', -140, 18, 0))
    g.add(makeLabel('正心楼 I教', -80, 18, 160))
    g.add(makeLabel('明德楼 K教', -10, 18, 160))
    g.add(makeLabel('文汇楼 L教', -80, 18, 220))
    g.add(makeLabel('齐物楼 M教', -10, 18, 220))

    // Dormitory labels
    g.add(makeLabel('崇贤楼', -160, 22, -120))
    g.add(makeLabel('崇善楼', -80, 22, -120))
    g.add(makeLabel('崇礼楼', 0, 22, -100))
    g.add(makeLabel('崇德楼', -180, 22, -40))
    g.add(makeLabel('崇仁楼', -100, 22, -40))
    g.add(makeLabel('崇义楼', -20, 22, -40))
    g.add(makeLabel('崇智楼', -160, 22, 40))
    g.add(makeLabel('崇信楼', -80, 22, 40))

    // Other labels
    g.add(makeLabel('苍蔡楼 食堂', 0, 10, -40))
    g.add(makeLabel('菜鸟驿站', 80, 5, -80))
    g.add(makeLabel('一站式服务中心', -60, 8, 120))
    g.add(makeLabel('兴创楼', 180, 18, -120))
    g.add(makeLabel('兴业楼', 180, 18, -60))
    g.add(makeLabel('兴苦楼', 180, 18, 0))
    g.add(makeLabel('兴企楼', 180, 18, 60))
    g.add(makeLabel('兴智楼', 180, 18, 120))
    g.add(makeLabel('行健楼', 140, 22, 180))
    g.add(makeLabel('游泳池', 80, 4, 180))
    g.add(makeLabel('田径场', 100, 2, 20))
    g.add(makeLabel('老悦楼', -80, 14, 220))
    g.add(makeLabel('临时停车场', 80, 2, 220))

    // Gate label
    g.add(makeLabel('桂林信息科技学院', 0, 18, -350))

    // Sculpture label
    g.add(makeLabel('信科之眼', 0, 14, -280))

    // Fence
    g.add(this.propsGen.generateFenceLoop({ halfSize: 390, step: 6 }))

    g.userData.gate = gate
    return g
  }
}
