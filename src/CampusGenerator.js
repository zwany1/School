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

    // Roads removed per user request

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
    // Convention: +x = viewer's LEFT, -x = viewer's RIGHT
    //             +z = north (away from gate), -z = south (near gate)
    // Gate is at z=-350
    // =====================================================

    // =====================================================
    // Dormitory buildings (崇*楼) — viewer's RIGHT (-x side)
    // Map layout: 2-3-2 pattern
    // Row 1 (north, z=160): 崇德楼, 崇贤楼 (inner→outer)
    // Row 2 (middle, z=80): 崇仁楼, 崇义楼, 崇信楼 (inner→outer)
    // Row 3 (south, z=0): 崇礼楼, 崇善楼 (inner→outer)
    // =====================================================
    g.add(makeDormBuilding('崇德楼', -80, 160, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇贤楼', -160, 160, 38, 16, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇仁楼', -80, 80, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇义楼', -160, 80, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇信楼', -240, 80, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇礼楼', -80, 0, 36, 14, 6, 0x88bbcc))
    g.add(makeDormBuilding('崇善楼', -160, 0, 36, 14, 6, 0x88bbcc))

    // =====================================================
    // Lake in dormitory area (-x side)
    // =====================================================
    const lakeMat = new THREE.MeshStandardMaterial({ color: 0x2277aa, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 })
    const lakeShape = new THREE.Mesh(new THREE.CircleGeometry(25, 32), lakeMat)
    lakeShape.rotation.x = -Math.PI / 2
    lakeShape.position.set(-160, 0.1, 120)
    lakeShape.receiveShadow = true
    g.add(lakeShape)

    // =====================================================
    // Service buildings — center campus
    // =====================================================
    g.add(this.buildingGen.generateCanteen('苍蔡楼 (食堂)', new THREE.Vector3(0, 0, 80)))
    g.add(makeBuilding('菜鸟驿站', -80, 80, 20, 12, 1, 0xd0c0a0))
    g.add(makeBuilding('一站式服务中心', -120, -20, 50, 14, 2, 0xd0c8b0))

    // =====================================================
    // 兴* buildings — viewer's RIGHT (-x), far side
    // =====================================================
    g.add(makeBuilding('兴创楼', -200, 200, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴业楼', -200, 140, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴苦楼', -200, 80, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴企楼', -200, 20, 32, 14, 4, 0xc0b090))
    g.add(makeBuilding('兴智楼', -200, -40, 32, 14, 4, 0xc0b090))

    // =====================================================
    // 游泳池 — position 1 (where 行健楼 was)
    // =====================================================
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x3388bb, roughness: 0.2, metalness: 0.1 })
    const pool = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 20), poolMat)
    pool.position.set(-200, 0.25, -100)
    pool.receiveShadow = true
    g.add(pool)
    const poolEdge = new THREE.Mesh(new THREE.BoxGeometry(32, 0.8, 22), mat)
    poolEdge.position.set(-200, 0.4, -100)
    poolEdge.receiveShadow = true
    g.add(poolEdge)

    // =====================================================
    // 行健楼 — position 2 (where 游泳池 was)
    // =====================================================
    g.add(makeBuilding('行健楼', -120, -160, 44, 18, 5, 0xa09080))

    // =====================================================
    // 田径场 — standard 400m track (2 straights + 2 semicircles)
    // =====================================================
    const trackGroup = new THREE.Group()
    trackGroup.name = '田径场'

    const straightLen = 50, straightHalf = straightLen / 2
    const outerR = 18, innerR = 12
    const laneCount = 8, laneW = (outerR - innerR) / laneCount
    const trackY = 0.15

    // Build track as flat planes (top + bottom) instead of ExtrudeGeometry
    // Track surface: red ring = outer stadium minus inner stadium
    // We build it as individual mesh segments for reliability

    // Helper: generate stadium outline points
    const stadiumPoints = (r, hs, segments) => {
      const pts = []
      // Right semicircle (bottom to top)
      for (let i = 0; i <= segments; i++) {
        const a = -Math.PI / 2 + (i / segments) * Math.PI
        pts.push(new THREE.Vector2(Math.cos(a) * r + hs, Math.sin(a) * r))
      }
      // Left semicircle (top to bottom)
      for (let i = 0; i <= segments; i++) {
        const a = Math.PI / 2 + (i / segments) * Math.PI
        pts.push(new THREE.Vector2(Math.cos(a) * r - hs, Math.sin(a) * r))
      }
      return pts
    }

    // Build track as a Shape with proper hole
    const outerPts = stadiumPoints(outerR, straightHalf, 32)
    const innerPts = stadiumPoints(innerR, straightHalf, 32)

    const trackShape = new THREE.Shape()
    trackShape.moveTo(outerPts[0].x, outerPts[0].y)
    for (let i = 1; i < outerPts.length; i++) {
      trackShape.lineTo(outerPts[i].x, outerPts[i].y)
    }
    trackShape.closePath()

    // Hole (clockwise winding for Three.js)
    const holePath = new THREE.Path()
    holePath.moveTo(innerPts[0].x, innerPts[0].y)
    for (let i = 1; i < innerPts.length; i++) {
      holePath.lineTo(innerPts[i].x, innerPts[i].y)
    }
    holePath.closePath()
    trackShape.holes.push(holePath)

    const trackGeo = new THREE.ShapeGeometry(trackShape)
    trackGeo.rotateX(-Math.PI / 2)
    const trackMesh = new THREE.Mesh(trackGeo, new THREE.MeshStandardMaterial({ color: 0xd4533b, roughness: 0.82, side: THREE.DoubleSide }))
    trackMesh.position.y = trackY
    trackMesh.receiveShadow = true
    trackGroup.add(trackMesh)

    // White lane dividers (mesh boxes on top of track)
    const wlm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
    for (let lane = 0; lane <= laneCount; lane++) {
      const r = innerR + lane * laneW
      // Straights (top and bottom)
      const st1 = new THREE.Mesh(new THREE.BoxGeometry(straightLen, 0.04, 0.25), wlm)
      st1.position.set(0, trackY + 0.01, -r)
      trackGroup.add(st1)
      const st2 = new THREE.Mesh(new THREE.BoxGeometry(straightLen, 0.04, 0.25), wlm)
      st2.position.set(0, trackY + 0.01, r)
      trackGroup.add(st2)
      // Right semicircle
      const segs = 32
      for (let i = 0; i < segs; i++) {
        const a1 = -Math.PI / 2 + (i / segs) * Math.PI
        const a2 = -Math.PI / 2 + ((i + 1) / segs) * Math.PI
        const x1 = Math.cos(a1) * r + straightHalf, z1 = Math.sin(a1) * r
        const x2 = Math.cos(a2) * r + straightHalf, z2 = Math.sin(a2) * r
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2
        const len = Math.hypot(x2 - x1, z2 - z1)
        const ang = Math.atan2(z2 - z1, x2 - x1)
        const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.15, 0.04, 0.25), wlm)
        seg.position.set(mx, trackY + 0.01, mz)
        seg.rotation.y = -ang
        trackGroup.add(seg)
      }
      // Left semicircle
      for (let i = 0; i < segs; i++) {
        const a1 = Math.PI / 2 + (i / segs) * Math.PI
        const a2 = Math.PI / 2 + ((i + 1) / segs) * Math.PI
        const x1 = Math.cos(a1) * r - straightHalf, z1 = Math.sin(a1) * r
        const x2 = Math.cos(a2) * r - straightHalf, z2 = Math.sin(a2) * r
        const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2
        const len = Math.hypot(x2 - x1, z2 - z1)
        const ang = Math.atan2(z2 - z1, x2 - x1)
        const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.15, 0.04, 0.25), wlm)
        seg.position.set(mx, trackY + 0.01, mz)
        seg.rotation.y = -ang
        trackGroup.add(seg)
      }
    }

    // Start/finish line
    const finishLine = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, outerR * 2 + 1), wlm)
    finishLine.position.set(0, trackY + 0.02, 0)
    trackGroup.add(finishLine)

    // Green striped soccer field
    const fdm = new THREE.MeshStandardMaterial({ color: 0x2d7a2d, roughness: 0.9 })
    const flm = new THREE.MeshStandardMaterial({ color: 0x3c9a3c, roughness: 0.9 })
    const fW = straightLen, fH = innerR * 2 - 2, fHW = fW / 2, fHH = fH / 2
    for (let i = 0; i < 14; i++) {
      const sw = fW / 14
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.05, fH), i % 2 === 0 ? fdm : flm)
      stripe.position.set(-fHW + i * sw + sw / 2, trackY - 0.08, 0)
      stripe.receiveShadow = true
      trackGroup.add(stripe)
    }

    // Soccer field markings
    const fl = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
    const addL = (w, d, x, z, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), fl)
      m.position.set(x, y || trackY - 0.05, z)
      trackGroup.add(m)
    }
    // Boundary
    addL(fW, 0.2, 0, -fHH)
    addL(fW, 0.2, 0, fHH)
    addL(0.2, fH, -fHW, 0)
    addL(0.2, fH, fHW, 0)
    // Center
    addL(0.2, fH, 0, 0)
    for (let i = 0; i < 32; i++) {
      const a1 = (i / 32) * Math.PI * 2, a2 = ((i + 1) / 32) * Math.PI * 2
      const x1 = Math.cos(a1) * 5, z1 = Math.sin(a1) * 5
      const x2 = Math.cos(a2) * 5, z2 = Math.sin(a2) * 5
      const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(z2 - z1, x2 - x1)
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.06, 0.2), fl)
      seg.position.set((x1 + x2) / 2, trackY - 0.05, (z1 + z2) / 2)
      seg.rotation.y = -ang
      trackGroup.add(seg)
    }
    // Penalty areas
    const pW = 12, pD = 8
    addL(pW, 0.2, -fHW + pW / 2, -fHH)
    addL(pW, 0.2, -fHW + pW / 2, fHH)
    addL(0.2, pD * 2, -fHW + pW, 0)
    addL(pW, 0.2, fHW - pW / 2, -fHH)
    addL(pW, 0.2, fHW - pW / 2, fHH)
    addL(0.2, pD * 2, fHW - pW, 0)
    // Goal areas
    const gW = 6, gD = 4
    addL(gW, 0.2, -fHW + gW / 2, -gD)
    addL(gW, 0.2, -fHW + gW / 2, gD)
    addL(0.2, gD * 2, -fHW + gW, 0)
    addL(gW, 0.2, fHW - gW / 2, -gD)
    addL(gW, 0.2, fHW - gW / 2, gD)
    addL(0.2, gD * 2, fHW - gW, 0)

    // =====================================================
    // Grandstand — wide stair-step (red, yellow, blue) + membrane roof + center stage
    // =====================================================
    const gsGroup = new THREE.Group()
    const totalW = 90  // total width of grandstand
    const rows = 12    // number of seat rows (stepping up)
    const rowD = 2.5   // depth of each row
    const rowH = 0.8   // height of each row step
    const seatW = 10   // width of each color block

    // Color pattern: red, yellow, blue, red(center), blue, yellow, red
    const colorPattern = [0xe03030, 0xf0c020, 0x2070d0, 0xe03030, 0x2070d0, 0xf0c020, 0xe03030]
    const blocksPerSide = colorPattern.length
    const blockW = totalW / (blocksPerSide * 2 + 1)  // width per color block
    const stageW = blockW  // center stage opening width

    // Build seat rows (back to front, each row stepping down)
    for (let row = 0; row < rows; row++) {
      const y = (rows - 1 - row) * rowH + rowH / 2
      const z = row * rowD

      // Left side blocks
      for (let b = 0; b < blocksPerSide; b++) {
        const sm = new THREE.MeshStandardMaterial({ color: colorPattern[b], roughness: 0.7 })
        const bx = -totalW / 2 + b * blockW + blockW / 2
        const step = new THREE.Mesh(new THREE.BoxGeometry(blockW - 0.3, rowH, rowD), sm)
        step.position.set(bx, y, z)
        step.castShadow = true
        step.receiveShadow = true
        gsGroup.add(step)
      }

      // Right side blocks (mirror)
      for (let b = 0; b < blocksPerSide; b++) {
        const sm = new THREE.MeshStandardMaterial({ color: colorPattern[b], roughness: 0.7 })
        const bx = stageW / 2 + blockW + b * blockW + blockW / 2
        const step = new THREE.Mesh(new THREE.BoxGeometry(blockW - 0.3, rowH, rowD), sm)
        step.position.set(bx, y, z)
        step.castShadow = true
        step.receiveShadow = true
        gsGroup.add(step)
      }

      // Center stage area (red/orange walls, open middle)
      const stageMat = new THREE.MeshStandardMaterial({ color: 0xd45030, roughness: 0.7 })
      // Left wall of stage
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(1.5, rowH, rowD), stageMat)
      wallL.position.set(-stageW / 2 - 0.75, y, z)
      gsGroup.add(wallL)
      // Right wall of stage
      const wallR = new THREE.Mesh(new THREE.BoxGeometry(1.5, rowH, rowD), stageMat)
      wallR.position.set(stageW / 2 + 0.75, y, z)
      gsGroup.add(wallR)
    }

    // Stage platform (bottom level, gray concrete)
    const stagePlatform = new THREE.Mesh(
      new THREE.BoxGeometry(stageW, rowH, rowD * rows),
      new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 0.9 })
    )
    stagePlatform.position.set(0, rowH / 2, (rows - 1) * rowD / 2)
    stagePlatform.receiveShadow = true
    gsGroup.add(stagePlatform)

    // Podium/platform in center of stage (low wide rectangle + stairs on both sides)
    const podiumMat = new THREE.MeshStandardMaterial({ color: 0xd45030, roughness: 0.7 })
    const podiumH = rowH * 3  // half the height of seat rows
    const podiumW = stageW * 0.8
    const podiumD = rowD * 4

    // Podium platform (raised floor)
    const podiumFloor = new THREE.Mesh(new THREE.BoxGeometry(podiumW, 0.3, podiumD), podiumMat)
    podiumFloor.position.set(0, podiumH, rowD * 2.5)
    podiumFloor.castShadow = true
    podiumFloor.receiveShadow = true
    gsGroup.add(podiumFloor)

    // Podium top surface (gray concrete)
    const podiumTop = new THREE.Mesh(new THREE.BoxGeometry(podiumW - 0.5, 0.15, podiumD - 0.5), new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 0.9 }))
    podiumTop.position.set(0, podiumH + 0.2, rowD * 2.5)
    podiumTop.receiveShadow = true
    gsGroup.add(podiumTop)

    // Podium front wall (red)
    const podiumFrontWall = new THREE.Mesh(new THREE.BoxGeometry(podiumW, podiumH, 0.3), podiumMat)
    podiumFrontWall.position.set(0, podiumH / 2, rowD * 2.5 - podiumD / 2)
    gsGroup.add(podiumFrontWall)

    // Left stairs (3 steps going up to podium)
    const stairMat = new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.8 })
    const stairW = 3
    for (let s = 0; s < 4; s++) {
      const stepH = podiumH / 4
      const step = new THREE.Mesh(new THREE.BoxGeometry(stairW, stepH, 1.2), stairMat)
      step.position.set(-podiumW / 2 - stairW / 2 - 0.5, stepH / 2 + s * stepH, rowD * 2.5 - podiumD / 2 + 1.5 + s * 1.2)
      step.receiveShadow = true
      step.castShadow = true
      gsGroup.add(step)
    }

    // Right stairs (mirror)
    for (let s = 0; s < 4; s++) {
      const stepH = podiumH / 4
      const step = new THREE.Mesh(new THREE.BoxGeometry(stairW, stepH, 1.2), stairMat)
      step.position.set(podiumW / 2 + stairW / 2 + 0.5, stepH / 2 + s * stepH, rowD * 2.5 - podiumD / 2 + 1.5 + s * 1.2)
      step.receiveShadow = true
      step.castShadow = true
      gsGroup.add(step)
    }

    // Side railings on stairs
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.5, metalness: 0.3 })
    // Left stair railings
    const railL1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, podiumH + 0.5, 0.15), railMat)
    railL1.position.set(-podiumW / 2 - stairW - 0.5, podiumH / 2, rowD * 2.5 - podiumD / 2 + 2.5)
    gsGroup.add(railL1)
    const railL2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, podiumH + 0.5, 0.15), railMat)
    railL2.position.set(-podiumW / 2 - 0.5, podiumH / 2, rowD * 2.5 - podiumD / 2 + 2.5)
    gsGroup.add(railL2)
    // Right stair railings
    const railR1 = new THREE.Mesh(new THREE.BoxGeometry(0.15, podiumH + 0.5, 0.15), railMat)
    railR1.position.set(podiumW / 2 + stairW + 0.5, podiumH / 2, rowD * 2.5 - podiumD / 2 + 2.5)
    gsGroup.add(railR1)
    const railR2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, podiumH + 0.5, 0.15), railMat)
    railR2.position.set(podiumW / 2 + 0.5, podiumH / 2, rowD * 2.5 - podiumD / 2 + 2.5)
    gsGroup.add(railR2)

    // Membrane roof (white curved tent)
    const roofW = totalW + 10
    const roofD = rowD * rows + 8
    const roofY = rows * rowH + 3

    // Main roof panel (slightly curved using multiple segments)
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.1, side: THREE.DoubleSide })
    const roofSegments = 8
    for (let i = 0; i < roofSegments; i++) {
      const sx = -roofW / 2 + i * (roofW / roofSegments)
      const sw = roofW / roofSegments + 0.5
      const curve = Math.sin((i + 0.5) / roofSegments * Math.PI) * 1.5  // arch shape
      const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.3, roofD), roofMat)
      roofPanel.position.set(sx + sw / 2, roofY + curve, roofD / 2 - 4)
      roofPanel.castShadow = true
      gsGroup.add(roofPanel)
    }

    // Roof support pillars (tall white poles)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.4, metalness: 0.3 })
    for (let i = 0; i < 10; i++) {
      const px = -roofW / 2 + 5 + i * (roofW - 10) / 9
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, roofY, 8), poleMat)
      pole.position.set(px, roofY / 2, roofD - 4)
      pole.castShadow = true
      gsGroup.add(pole)
    }

    // Side walls (white railings)
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.6 })
    const sideH = rows * rowH + 1
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.5, sideH, roofD), sideMat)
    sideL.position.set(-totalW / 2 - 0.5, sideH / 2, roofD / 2 - 4)
    gsGroup.add(sideL)
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.5, sideH, roofD), sideMat)
    sideR.position.set(totalW / 2 + 0.5, sideH / 2, roofD / 2 - 4)
    gsGroup.add(sideR)

    gsGroup.rotation.y = Math.PI
    gsGroup.position.set(0, 0, outerR + 40)
    trackGroup.add(gsGroup)

    trackGroup.position.set(-120, 0, -100)
    g.add(trackGroup)

    // =====================================================
    // 老悦楼 — viewer's RIGHT (-x), far north
    // =====================================================
    g.add(makeBuilding('老悦楼', -200, 240, 30, 14, 3, 0xb0a090))

    // =====================================================
    // 临时停车场 — viewer's LEFT (+x), south
    // =====================================================
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.95, metalness: 0.0 })
    const parking = new THREE.Mesh(new THREE.BoxGeometry(60, 0.1, 40), parkMat)
    parking.position.set(180, 0.05, -180)
    parking.receiveShadow = true
    g.add(parking)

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

    // Teaching building labels (viewer's left = +x, matching building positions)
    g.add(makeLabel('信义楼 B教', 160, 22, 160))
    g.add(makeLabel('知行楼', 80, 18, 160))
    g.add(makeLabel('敦明楼 A教', 0, 22, 160))
    g.add(makeLabel('明志楼 C教', 80, 20, 60))
    g.add(makeLabel('启思楼 D教', 0, 20, 60))
    g.add(makeLabel('德远楼 E教', 80, 20, -10))
    g.add(makeLabel('博文楼 F教', 0, 20, -10))
    g.add(makeLabel('守正楼 G教', 80, 18, -80))
    g.add(makeLabel('汇通楼 H教', 0, 18, -80))
    g.add(makeLabel('正心楼 I教', 160, 18, -140))
    g.add(makeLabel('明德楼 K教', 80, 18, -140))
    g.add(makeLabel('文汇楼 L教', 160, 18, -200))
    g.add(makeLabel('齐物楼 M教', 80, 18, -200))
    g.add(makeLabel('济物楼', 0, 18, -140))

    // Dormitory labels (viewer's right = -x, matching 2-3-2 pattern)
    g.add(makeLabel('崇德楼', -80, 22, 160))
    g.add(makeLabel('崇贤楼', -160, 22, 160))
    g.add(makeLabel('崇仁楼', -80, 22, 80))
    g.add(makeLabel('崇义楼', -160, 22, 80))
    g.add(makeLabel('崇信楼', -240, 22, 80))
    g.add(makeLabel('崇礼楼', -80, 22, 0))
    g.add(makeLabel('崇善楼', -160, 22, 0))

    // Other labels
    g.add(makeLabel('苍蔡楼 食堂', 0, 10, 80))
    g.add(makeLabel('菜鸟驿站', -80, 5, 80))
    g.add(makeLabel('一站式服务中心', -120, 8, -20))
    g.add(makeLabel('兴创楼', -200, 18, 200))
    g.add(makeLabel('兴业楼', -200, 18, 140))
    g.add(makeLabel('兴苦楼', -200, 18, 80))
    g.add(makeLabel('兴企楼', -200, 18, 20))
    g.add(makeLabel('兴智楼', -200, 18, -40))
    g.add(makeLabel('游泳池', -200, 4, -100))
    g.add(makeLabel('行健楼', -120, 22, -160))
    g.add(makeLabel('田径场', -120, 2, -100))
    g.add(makeLabel('老悦楼', -200, 14, 240))
    g.add(makeLabel('临时停车场', 180, 2, -180))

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
