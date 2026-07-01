import * as THREE from 'three'
import { Materials } from './Materials.js'

export class GateGenerator {
  constructor() {
    this.materials = new Materials()
    this._tmpV = new THREE.Vector3()
  }

  // Recreates the real Guilin Institute of Information Technology gate:
  // - 6 tall cream pillars defining 3 wide openings
  // - Road passes THROUGH the gate portals
  // - Large lattice screen panels on side wings
  // - Blue tiled Chinese roof with upward eaves
  // - School name signboard on main beam
  generate({ position = new THREE.Vector3(0, 0, -350) } = {}) {
    const g = new THREE.Group()
    g.name = 'Gate'
    g.position.copy(position)

    const concrete = this.materials.concrete()
    const metal = this.materials.metal()

    // ===========================================
    // Materials
    // ===========================================
    const blueTileMat = new THREE.MeshStandardMaterial({
      color: 0x0d3a6e, roughness: 0.5, metalness: 0.1
    })
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: 0xc8a34a, roughness: 0.4, metalness: 0.55
    })
    const pillarBaseMat = new THREE.MeshStandardMaterial({
      color: 0xf0ddb8, roughness: 0.7, metalness: 0.02
    })
    const pillarStripeMat = new THREE.MeshStandardMaterial({
      color: 0x8b5a2b, roughness: 0.75, metalness: 0.0
    })
    const footMat = new THREE.MeshStandardMaterial({
      color: 0x2c2c2c, roughness: 0.8, metalness: 0.05
    })
    const latticeMat = new THREE.MeshStandardMaterial({
      color: 0xd4873a, roughness: 0.75, metalness: 0.0
    })
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0xd4a04a, roughness: 0.55, metalness: 0.15
    })
    const goldTextMat = new THREE.MeshStandardMaterial({
      color: 0xc8a020, roughness: 0.3, metalness: 0.8
    })
    const signBgMat = new THREE.MeshStandardMaterial({
      color: 0x3d2212, roughness: 0.65, metalness: 0.05
    })
    const laneAsphalt = new THREE.MeshStandardMaterial({
      color: 0x2c2f33, roughness: 0.98, metalness: 0.0
    })
    const dividerMat = new THREE.MeshStandardMaterial({
      color: 0xf0c63b, roughness: 0.6, metalness: 0.0
    })

    // ===========================================
    // Dimensions — matching reference: 4 pillars, wide central opening, large side wings
    // ===========================================
    const GATE_W = 150         // Total gate width (even wider to match reference)
    const GATE_D = 14          // Depth (front to back)
    const BEAM_H = 2.2         // Main beam height

    // Layout: [小门6m] [小柱] [格栅18m] [大柱] [中央开口60m] [大柱] [格栅18m] [小柱] [小门6m]
    const WING_W = 20          // Width of lattice area between pillars
    const CENTER_OPENING = 60  // Width of central drive-through opening
    const PILLAR_GAP = 2.5     // Gap between the two pillars in a pair
    const SIDE_DOOR_W = 6      // Width of small pedestrian side doors

    // ===========================================
    // Stone / paved entrance plaza
    // ===========================================
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0xb0b0b0, roughness: 0.9, metalness: 0.0 })
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(GATE_W * 1.15, 60), concrete)
    plaza.rotation.x = -Math.PI / 2
    plaza.position.y = 0.02
    plaza.receiveShadow = true
    g.add(plaza)

    // Paved decorative area inside gate
    const decoPlaza = new THREE.Mesh(
      new THREE.BoxGeometry(GATE_W * 0.6, 0.08, 32),
      plazaMat
    )
    decoPlaza.position.set(0, 0.04, 16)
    decoPlaza.receiveShadow = true
    g.add(decoPlaza)

    // ===========================================
    // Pillar layout: 大柱子(中央开口两侧) + 小柱子(侧翼外侧)
    // [小门] [小柱子] [侧翼格栅] [大柱子] [中央开口60m] [大柱子] [侧翼格栅] [小柱子] [小门]
    // ===========================================
    const halfCenter = CENTER_OPENING / 2
    const BIG_PILLAR_W = 2.2      // 大柱子（中央开口两侧）
    const BIG_PILLAR_D = 2.4
    const SMALL_PILLAR_W = 1.4    // 小柱子（侧翼外侧）
    const SMALL_PILLAR_D = 1.6
    const BIG_PILLAR_H = 13
    const SMALL_PILLAR_H = 9

    // Helper: create a PAIR of pillars (front + back) at one x position
    const createPillarPair = (x, height, pw, pd) => {
      const pg = new THREE.Group()
      pg.name = 'PillarPair'

      const stripeCount = 3
      const stripeW = 0.14

      // Front pillar + Back pillar
      for (let fz = -1; fz <= 1; fz += 2) {
        const singlePillar = new THREE.Group()

        // Base foot (black stone)
        const foot = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.6, 0.5, pd + 0.6), footMat)
        foot.position.y = 0.25
        foot.castShadow = true
        foot.receiveShadow = true
        singlePillar.add(foot)

        // Cream body
        const body = new THREE.Mesh(new THREE.BoxGeometry(pw, height, pd), pillarBaseMat)
        body.position.y = height / 2 + 0.5
        body.castShadow = true
        body.receiveShadow = true
        singlePillar.add(body)

        // Brown vertical stripes
        for (let s = 0; s < stripeCount; s++) {
          const sx = -((stripeCount - 1) * (pw / stripeCount)) / 2 + s * (pw / stripeCount)
          const stripeF = new THREE.Mesh(
            new THREE.BoxGeometry(stripeW, height - 1.0, 0.06),
            pillarStripeMat
          )
          stripeF.position.set(sx, height / 2 + 0.5, pd / 2 + 0.03)
          stripeF.castShadow = true
          singlePillar.add(stripeF)
          const stripeB = stripeF.clone()
          stripeB.position.z = -pd / 2 - 0.03
          singlePillar.add(stripeB)
        }

        singlePillar.position.set(x, 0, fz * (GATE_D / 2 - pd / 2 - 0.3))
        pg.add(singlePillar)
      }

      return pg
    }

    // Create 2 large pillars (at central opening edges)
    g.add(createPillarPair(-halfCenter - BIG_PILLAR_W / 2 - 0.5, BIG_PILLAR_H, BIG_PILLAR_W, BIG_PILLAR_D))
    g.add(createPillarPair(halfCenter + BIG_PILLAR_W / 2 + 0.5, BIG_PILLAR_H, BIG_PILLAR_W, BIG_PILLAR_D))

    // Create 2 small pillars (at outer edges of side wings)
    const wingStartX = halfCenter + BIG_PILLAR_W + 1.5
    const smallPillarX = wingStartX + WING_W + SMALL_PILLAR_W / 2 + 0.5
    g.add(createPillarPair(-smallPillarX, SMALL_PILLAR_H, SMALL_PILLAR_W, SMALL_PILLAR_D))
    g.add(createPillarPair(smallPillarX, SMALL_PILLAR_H, SMALL_PILLAR_W, SMALL_PILLAR_D))

    // ===========================================
    // Main beam (横梁) — spans from small pillar to small pillar at top of large pillars
    // ===========================================
    const beamY = BIG_PILLAR_H + 0.5 + BEAM_H / 2

    const mainBeam = new THREE.Mesh(
      new THREE.BoxGeometry(GATE_W, BEAM_H, GATE_D),
      beamMat
    )
    mainBeam.position.set(0, BIG_PILLAR_H + 0.5 + BEAM_H / 2, 0)
    mainBeam.castShadow = true
    mainBeam.receiveShadow = true
    g.add(mainBeam)

    // Secondary lower beam (支撑梁)
    const lowerBeam = new THREE.Mesh(
      new THREE.BoxGeometry(GATE_W, 0.5, GATE_D - 0.5),
      beamMat
    )
    lowerBeam.position.set(0, BIG_PILLAR_H + 0.5 + 0.25, 0)
    lowerBeam.castShadow = true
    g.add(lowerBeam)

    // ===========================================
    // Text directly on main beam — OUTSIDE face (negative Z, facing visitors)
    // ===========================================
    const schoolName = '桂林信息科技学院'
    const canvasW = 2048
    const canvasH = 512
    const textCanvas = document.createElement('canvas')
    textCanvas.width = canvasW
    textCanvas.height = canvasH
    const ctx = textCanvas.getContext('2d')
    ctx.clearRect(0, 0, canvasW, canvasH)
    ctx.fillStyle = '#e8c840'
    ctx.font = 'bold 220px "SimSun", "STKaiti", "KaiTi", "楷体", "Noto Serif CJK SC", serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(schoolName, canvasW / 2, canvasH / 2)

    const textTexture = new THREE.CanvasTexture(textCanvas)
    textTexture.needsUpdate = true

    const textPlaneW = GATE_W * 0.22
    const textPlaneH = BEAM_H * 0.9
    const textGeo = new THREE.PlaneGeometry(textPlaneW, textPlaneH)
    const textMat = new THREE.MeshStandardMaterial({
      map: textTexture, transparent: true, roughness: 0.2, metalness: 0.9,
      emissive: 0xc8a020, emissiveIntensity: 0.3,
      side: THREE.FrontSide
    })
    const textMesh = new THREE.Mesh(textGeo, textMat)
    textMesh.rotation.y = Math.PI
    textMesh.position.set(0, BIG_PILLAR_H + 0.5 + BEAM_H / 2, -GATE_D / 2 - 0.01)
    textMesh.castShadow = true
    g.add(textMesh)

    // ===========================================
    // Lattice screens (格栅屏风) — between pillars in portal openings
    // These go BETWEEN pillar pairs, leaving the bottom open for traffic
    // ===========================================
    const createLatticePanel = (w, h, countX, countY, mat) => {
      const lg = new THREE.Group()
      const barH = 0.14
      const barV = 0.14
      const cellW = (w - countX * barH) / (countX - 1)
      const cellH = (h - countY * barV) / (countY - 1)

      // Vertical bars
      for (let i = 0; i < countX; i++) {
        const vb = new THREE.Mesh(new THREE.BoxGeometry(barH, h, 0.18), mat)
        vb.position.set(-w / 2 + i * (barH + cellW), 0, 0)
        vb.castShadow = true
        lg.add(vb)
      }
      // Horizontal bars
      for (let j = 0; j < countY; j++) {
        const hb = new THREE.Mesh(new THREE.BoxGeometry(w, barV, 0.18), mat)
        hb.position.set(0, -h / 2 + j * (barV + cellH), 0)
        hb.castShadow = true
        lg.add(hb)
      }
      return lg
    }

    // (Side lattice removed — front/back lattice on wing structure handles it)

    // ===========================================
    // Side wing structures — large lattice facades
    // ===========================================
    const wingH = SMALL_PILLAR_H + 0.5
    const wingCenterX = wingStartX + WING_W / 2                    // Wing center position

    for (let side = -1; side <= 1; side += 2) {
      const wg = new THREE.Group()
      wg.name = `SideWing${side > 0 ? 'R' : 'L'}`
      wg.position.set(side * wingCenterX, 0, 0)

      // Guard room (保安室) — solid walls with lattice decoration on front/back
      const roomW = WING_W - 2
      const roomH = BIG_PILLAR_H - 2
      const cornerPW = 1.0
      const cornerPD = 1.2

      // 4 corner pillars
      const cornerPositions = [
        [-roomW / 2, -GATE_D / 2],
        [roomW / 2, -GATE_D / 2],
        [-roomW / 2, GATE_D / 2],
        [roomW / 2, GATE_D / 2]
      ]
      cornerPositions.forEach(([cx, cz]) => {
        const cp = new THREE.Mesh(new THREE.BoxGeometry(cornerPW, roomH, cornerPD), pillarBaseMat)
        cp.position.set(cx, roomH / 2 + 0.6, cz)
        cp.castShadow = true
        cp.receiveShadow = true
        wg.add(cp)
      })

      // Solid front wall (cream colored)
      const wallThick = 0.3
      const fWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, wallThick), pillarBaseMat)
      fWall.position.set(0, roomH / 2 + 0.6, GATE_D / 2 - wallThick / 2)
      fWall.castShadow = true
      wg.add(fWall)

      // Solid back wall
      const bWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, roomH, wallThick), pillarBaseMat)
      bWall.position.set(0, roomH / 2 + 0.6, -GATE_D / 2 + wallThick / 2)
      bWall.castShadow = true
      wg.add(bWall)

      // Side walls (left and right)
      for (let sx = -1; sx <= 1; sx += 2) {
        const sWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, roomH, GATE_D), pillarBaseMat)
        sWall.position.set(sx * (roomW / 2 - wallThick / 2), roomH / 2 + 0.6, 0)
        sWall.castShadow = true
        wg.add(sWall)
      }

      // Lattice decoration on front wall (贴在墙面上)
      const fLatW = roomW - cornerPW * 2 - 1
      const fLat = createLatticePanel(fLatW, roomH * 0.6, 20, 12, latticeMat)
      fLat.position.set(0, roomH * 0.55 + 0.6, GATE_D / 2 + 0.08)
      wg.add(fLat)

      // Lattice decoration on back wall
      const bLat = createLatticePanel(fLatW, roomH * 0.6, 20, 12, latticeMat)
      bLat.position.set(0, roomH * 0.55 + 0.6, -GATE_D / 2 - 0.08)
      wg.add(bLat)

      // Window on outside wall (negative Z, facing visitors)
      const winW = 2.0
      const winH = 2.5
      const winMat = new THREE.MeshStandardMaterial({ color: 0x88bbdd, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.7 })
      const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.1), winMat)
      win.position.set(roomW * 0.25, winH / 2 + 2.5, -GATE_D / 2 - 0.05)
      wg.add(win)

      // Door on outside wall (negative Z, facing visitors)
      const doorW2 = 1.8
      const doorH2 = 3.5
      const doorMat2 = new THREE.MeshStandardMaterial({ color: 0x4a3520, roughness: 0.7, metalness: 0.1 })
      const roomDoor = new THREE.Mesh(new THREE.BoxGeometry(doorW2, doorH2, 0.15), doorMat2)
      roomDoor.position.set(-roomW * 0.25, doorH2 / 2 + 0.6, -GATE_D / 2 - 0.05)
      roomDoor.castShadow = true
      wg.add(roomDoor)

      // Top beam
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.6, GATE_D), beamMat)
      topBeam.position.set(0, roomH + 0.9, 0)
      topBeam.castShadow = true
      wg.add(topBeam)

      // Base platform
      const basePlat = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.4, GATE_D), concrete)
      basePlat.position.set(0, 0.2, 0)
      basePlat.receiveShadow = true
      wg.add(basePlat)

      g.add(wg)
    }

    // ===========================================
    // Small pedestrian side doors (小门) — at far left and right ends
    // ===========================================
    for (let side = -1; side <= 1; side += 2) {
      const sd = new THREE.Group()
      sd.name = `SideDoor${side > 0 ? 'R' : 'L'}`
      const sdX = side * (wingStartX + WING_W + SIDE_DOOR_W / 2 + 0.5)
      sd.position.set(sdX, 0, 0)

      // Door frame — two pillars (reach up to roof beam)
      const doorPillarH = 8.0
      const doorPillarGeo = new THREE.BoxGeometry(0.7, doorPillarH, 0.9)
      for (let dx = -1; dx <= 1; dx += 2) {
        const dp = new THREE.Mesh(doorPillarGeo, pillarBaseMat)
        dp.position.set(dx * (SIDE_DOOR_W / 2 - 0.35), doorPillarH / 2 + 0.5, 0)
        dp.castShadow = true
        sd.add(dp)
      }

      // Door lintel (横梁)
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(SIDE_DOOR_W, 0.5, 1.0), beamMat)
      lintel.position.set(0, doorPillarH + 0.5 + 0.25, 0)
      lintel.castShadow = true
      sd.add(lintel)

      // Small hip roof over the door
      const sdRoofW = SIDE_DOOR_W + 4
      const sdRoofD = GATE_D + 2
      const sdRoofGeo = new THREE.BufferGeometry()
      const sdRoofVerts = []
      const sdRoofIndices = []
      const sdRoofSegX = 16, sdRoofSegZ = 6
      const sdRoofBaseY = doorPillarH + 0.5 + 0.5
      const sdRoofPeakH = 1.8
      const sdEaveLift = 0.6

      for (let iz = 0; iz <= sdRoofSegZ; iz++) {
        const tz = iz / sdRoofSegZ
        const z = (tz - 0.5) * sdRoofD
        for (let ix = 0; ix <= sdRoofSegX; ix++) {
          const tx = ix / sdRoofSegX
          const x = (tx - 0.5) * sdRoofW
          const edgeX = Math.abs(tx - 0.5) * 2
          const edgeZ = Math.abs(tz - 0.5) * 2
          const h = sdRoofPeakH * (1.0 - Math.pow(edgeX, 1.4))
          const cLift = sdEaveLift * Math.pow(edgeX, 2.5) * Math.pow(edgeZ, 1.5)
          sdRoofVerts.push(x, sdRoofBaseY + h + cLift, z)
        }
      }
      for (let iz = 0; iz < sdRoofSegZ; iz++) {
        for (let ix = 0; ix < sdRoofSegX; ix++) {
          const a = iz * (sdRoofSegX + 1) + ix
          const b = a + 1, c = a + (sdRoofSegX + 1), d = c + 1
          sdRoofIndices.push(a, c, b, b, c, d)
        }
      }
      sdRoofGeo.setAttribute('position', new THREE.Float32BufferAttribute(sdRoofVerts, 3))
      sdRoofGeo.setIndex(sdRoofIndices)
      sdRoofGeo.computeVertexNormals()
      const sdRoofMesh = new THREE.Mesh(sdRoofGeo, blueTileMat)
      sdRoofMesh.castShadow = true
      sdRoofMesh.receiveShadow = true
      sd.add(sdRoofMesh)

      // Small gold trim
      for (let sz = -1; sz <= 1; sz += 2) {
        const t = new THREE.Mesh(new THREE.BoxGeometry(sdRoofW + 1, 0.3, 0.3), goldTrimMat)
        t.position.set(0, sdRoofBaseY + 0.1, sz * (sdRoofD / 2 + 0.2))
        sd.add(t)
      }

      // Door gate (铁栅门)
      const gateMat = new THREE.MeshStandardMaterial({ color: 0x2c2c2c, roughness: 0.7, metalness: 0.4 })
      const gate = new THREE.Mesh(new THREE.BoxGeometry(SIDE_DOOR_W - 1.2, 4.5, 0.15), gateMat)
      gate.position.set(0, 2.75 + 0.5, 0)
      gate.castShadow = true
      sd.add(gate)

      g.add(sd)
    }

    // ===========================================
    // Two-tiered Chinese hip roof (重檐) — the signature look
    // Lower tier: wide, covers entire gate width including side wings
    // Upper tier: narrower, sits on top, creates the iconic silhouette
    // ===========================================
    const roofBaseY = BIG_PILLAR_H + 0.5 + BEAM_H + 0.2
    const structMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: 0.85, metalness: 0.0 })

    // Helper: build a curved hip roof mesh
    const buildHipRoof = (w, d, baseY, peakH, eaveLift, segX, segZ) => {
      const geo = new THREE.BufferGeometry()
      const verts = []
      const indices = []
      // Top surface
      for (let iz = 0; iz <= segZ; iz++) {
        const tz = iz / segZ
        const z = (tz - 0.5) * d
        for (let ix = 0; ix <= segX; ix++) {
          const tx = ix / segX
          const x = (tx - 0.5) * w
          const edgeX = Math.abs(tx - 0.5) * 2
          const edgeZ = Math.abs(tz - 0.5) * 2
          const slope = 1.0 - Math.pow(edgeX, 1.3)
          const h = peakH * slope
          const cLift = eaveLift * Math.pow(edgeX, 2.2) * Math.pow(edgeZ, 1.5)
          // Extra upward curve at the very tips
          const tipLift = edgeX > 0.88 ? (edgeX - 0.88) * 8.0 * edgeZ : 0
          verts.push(x, baseY + h + cLift + tipLift, z)
        }
      }
      // Bottom surface (structural underside)
      for (let iz = 0; iz <= segZ; iz++) {
        const tz = iz / segZ
        const z = (tz - 0.5) * d
        for (let ix = 0; ix <= segX; ix++) {
          const tx = ix / segX
          const x = (tx - 0.5) * w
          const edgeX = Math.abs(tx - 0.5) * 2
          const bH = peakH * 0.25 * (1.0 - Math.pow(edgeX, 2.0))
          verts.push(x, baseY + bH - 0.5, z)
        }
      }
      const n = (segX + 1) * (segZ + 1)
      // Top indices
      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = iz * (segX + 1) + ix, b = a + 1, c = a + (segX + 1), d = c + 1
          indices.push(a, c, b, b, c, d)
        }
      }
      // Bottom indices (reversed)
      for (let iz = 0; iz < segZ; iz++) {
        for (let ix = 0; ix < segX; ix++) {
          const a = n + iz * (segX + 1) + ix, b = a + 1, c = a + (segX + 1), d = c + 1
          indices.push(a, b, c, b, d, c)
        }
      }
      // Side faces
      for (let ix = 0; ix < segX; ix++) {
        const t0 = ix, t1 = ix + 1, b0 = n + t0, b1 = n + t1
        indices.push(t0, t1, b0, b0, t1, b1)
        const t2 = segZ * (segX + 1) + ix, t3 = t2 + 1, b2 = n + t2, b3 = n + t3
        indices.push(t2, b2, t3, t3, b2, b3)
      }
      for (let iz = 0; iz < segZ; iz++) {
        const t0 = iz * (segX + 1), t1 = t0 + (segX + 1), b0 = n + t0, b1 = n + t1
        indices.push(t0, b0, t1, t1, b0, b1)
        const t2 = t0 + segX, t3 = t1 + segX, b2 = n + t2, b3 = n + t3
        indices.push(t2, t3, b2, b2, t3, b3)
      }
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      return new THREE.Mesh(geo, blueTileMat)
    }

    // === LOWER TIER (下檐) — wide, covers full gate width ===
    const lowerW = GATE_W + 30     // Very wide — extends past side doors
    const lowerD = GATE_D + 16     // Deep overhang front and back
    const lowerPeakH = 3.0
    const lowerEaveLift = 2.5      // Dramatic flying eaves
    const lowerSegX = 70, lowerSegZ = 18

    const lowerRoof = buildHipRoof(lowerW, lowerD, roofBaseY, lowerPeakH, lowerEaveLift, lowerSegX, lowerSegZ)
    lowerRoof.castShadow = true
    lowerRoof.receiveShadow = true
    g.add(lowerRoof)

    // Lower tier structural underside
    const lowerStruct = new THREE.Mesh(new THREE.BoxGeometry(lowerW - 6, 0.6, lowerD - 6), structMat)
    lowerStruct.position.set(0, roofBaseY - 0.3, 0)
    lowerStruct.receiveShadow = true
    g.add(lowerStruct)

    // Lower tier gold trim — 4 edges
    const ltH = 0.5
    for (let sz = -1; sz <= 1; sz += 2) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(lowerW + 2, ltH, 0.5), goldTrimMat)
      t.position.set(0, roofBaseY + 0.1, sz * (lowerD / 2 + 0.4))
      t.castShadow = true
      g.add(t)
    }
    for (let sx = -1; sx <= 1; sx += 2) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, ltH, lowerD + 2), goldTrimMat)
      t.position.set(sx * (lowerW / 2 + 0.4), roofBaseY + 0.1, 0)
      t.castShadow = true
      g.add(t)
    }

    // === UPPER TIER (上檐) — narrower, sits on top ===
    const upperBaseY = roofBaseY + lowerPeakH + 0.3
    const upperW = GATE_W * 0.6   // Narrower than lower
    const upperD = GATE_D + 8
    const upperPeakH = 2.5
    const upperEaveLift = 1.5
    const upperSegX = 50, upperSegZ = 14

    const upperRoof = buildHipRoof(upperW, upperD, upperBaseY, upperPeakH, upperEaveLift, upperSegX, upperSegZ)
    upperRoof.castShadow = true
    upperRoof.receiveShadow = true
    g.add(upperRoof)

    // Upper tier structural underside
    const upperStruct = new THREE.Mesh(new THREE.BoxGeometry(upperW - 4, 0.5, upperD - 4), structMat)
    upperStruct.position.set(0, upperBaseY - 0.25, 0)
    upperStruct.receiveShadow = true
    g.add(upperStruct)

    // Upper tier gold trim
    const utH = 0.45
    for (let sz = -1; sz <= 1; sz += 2) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(upperW + 1, utH, 0.45), goldTrimMat)
      t.position.set(0, upperBaseY + 0.1, sz * (upperD / 2 + 0.35))
      t.castShadow = true
      g.add(t)
    }
    for (let sx = -1; sx <= 1; sx += 2) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.45, utH, upperD + 1), goldTrimMat)
      t.position.set(sx * (upperW / 2 + 0.35), upperBaseY + 0.1, 0)
      t.castShadow = true
      g.add(t)
    }

    // === ROOF RIDGE (屋脊) — gold bar at the very top ===
    const ridgeH = 1.2
    const ridge = new THREE.Mesh(
      new THREE.BoxGeometry(upperW * 0.5, ridgeH, 0.9),
      goldTrimMat
    )
    ridge.position.set(0, upperBaseY + upperPeakH + ridgeH / 2 + 0.3, 0)
    ridge.castShadow = true
    g.add(ridge)

    // === FLYING EAVE TIPS (飞檐翘角) — dramatic upward sweep at 4 corners of each tier ===
    // Lower tier corners
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sz = -1; sz <= 1; sz += 2) {
        const eave = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 14), goldTrimMat)
        eave.position.set(
          sx * (lowerW / 2 - 4),
          roofBaseY + lowerEaveLift * 0.7,
          sz * (lowerD / 2 - 4)
        )
        eave.rotation.x = sz * 0.3
        eave.rotation.z = sx * 0.3
        eave.castShadow = true
        g.add(eave)
      }
    }
    // Upper tier corners
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sz = -1; sz <= 1; sz += 2) {
        const eave = new THREE.Mesh(new THREE.BoxGeometry(10, 0.6, 10), goldTrimMat)
        eave.position.set(
          sx * (upperW / 2 - 3),
          upperBaseY + upperEaveLift * 0.6,
          sz * (upperD / 2 - 3)
        )
        eave.rotation.x = sz * 0.28
        eave.rotation.z = sx * 0.28
        eave.castShadow = true
        g.add(eave)
      }
    }

    // ===========================================
    // Multi-lane road — fills the 40m central opening
    // ===========================================
    const laneWidth = 6
    const laneCount = 5   // 5 lanes through the wide opening
    const laneTotalW = laneWidth * laneCount + (laneCount - 1) * 0.5

    // Road surface — extends from outside through gate to inside campus
    const roadLength = 50
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(laneTotalW + 6, roadLength),
      laneAsphalt
    )
    road.rotation.x = -Math.PI / 2
    road.position.set(0, 0.018, 0)
    road.receiveShadow = true
    g.add(road)

    // Lane dividers (yellow dashed) — 4 dividers for 5 lanes
    for (let lane = 0; lane < laneCount - 1; lane++) {
      const lx = -laneTotalW / 2 + (lane + 1) * laneWidth + (lane + 1) * 0.25
      for (let d = -4; d < 5; d++) {
        const dash = new THREE.Mesh(
          new THREE.PlaneGeometry(0.18, 2.0),
          dividerMat
        )
        dash.rotation.x = -Math.PI / 2
        dash.position.set(lx, 0.025, d * 4.5)
        g.add(dash)
      }
    }

    // Central island divider
    const island = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, roadLength), concrete)
    island.position.set(0, 0.15, 0)
    island.castShadow = true
    island.receiveShadow = true
    g.add(island)

    // ===========================================
    // Barrier arms at gate line — 3 barriers across the wide road
    // ===========================================
    const barrierBaseGeo = new THREE.BoxGeometry(0.5, 0.8, 0.5)
    const barrierArmGeo = new THREE.BoxGeometry(5.5, 0.14, 0.2)
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.6, metalness: 0.1 })

    // Barriers at left, center-left, center-right, right
    const barrierPositions = [-laneTotalW / 3, -laneTotalW / 9, laneTotalW / 9, laneTotalW / 3]
    barrierPositions.forEach(bx => {
      const base = new THREE.Mesh(barrierBaseGeo, metal)
      base.position.set(bx, 0.4, 0)
      base.castShadow = true
      g.add(base)
      const arm = new THREE.Mesh(barrierArmGeo, barrierMat)
      arm.position.set(bx + 3, 0.85, 0)
      arm.castShadow = true
      g.add(arm)
    })

    // ===========================================
    // Side pedestrian walkways
    // ===========================================
    const pedPathMat = concrete
    for (let side = -1; side <= 1; side += 2) {
      const pedPath = new THREE.Mesh(
        new THREE.PlaneGeometry(8, roadLength),
        pedPathMat
      )
      pedPath.rotation.x = -Math.PI / 2
      pedPath.position.set(side * (GATE_W / 2 - 5), 0.021, 0)
      pedPath.receiveShadow = true
      g.add(pedPath)
    }

    // ===========================================
    // Flagpole + flag
    // ===========================================
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 18, 16), metal)
    pole.position.set(70, 9, 30)
    pole.castShadow = true
    g.add(pole)

    const flagMat = new THREE.MeshStandardMaterial({
      color: 0xd63a3a, roughness: 0.6, metalness: 0.0, side: THREE.DoubleSide
    })
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.5, 14, 8), flagMat)
    flag.position.set(73, 15, 30)
    flag.rotation.y = Math.PI / 2
    flag.castShadow = true
    g.add(flag)

    g.userData.flag = flag

    return g
  }
}
