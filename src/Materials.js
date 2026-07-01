import * as THREE from 'three'

function makeSolidTexture(colorHex) {
  const size = 4
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = colorHex
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1, 1)
  tex.needsUpdate = true
  return tex
}

export class Materials {
  constructor() {
    this._cache = new Map()
  }

  _key(name) {
    return name
  }

  concrete() {
    const k = this._key('concrete')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0xb9b9b9,
      roughness: 0.92,
      metalness: 0.02,
      map: makeSolidTexture('#b9b9b9')
    })

    this._cache.set(k, mat)
    return mat
  }

  asphalt() {
    const k = this._key('asphalt')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0x2c2f33,
      roughness: 0.98,
      metalness: 0.0,
      map: makeSolidTexture('#2c2f33')
    })

    this._cache.set(k, mat)
    return mat
  }

  paint() {
    const k = this._key('paint')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0xeef3f6,
      roughness: 0.6,
      metalness: 0.0,
      map: makeSolidTexture('#eef3f6')
    })

    this._cache.set(k, mat)
    return mat
  }

  metal() {
    const k = this._key('metal')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0x8c98a4,
      roughness: 0.35,
      metalness: 0.9,
      map: makeSolidTexture('#8c98a4')
    })

    this._cache.set(k, mat)
    return mat
  }

  glass() {
    const k = this._key('glass')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0xbfe7ff,
      roughness: 0.08,
      metalness: 0.0,
      transparent: true,
      opacity: 0.35
    })

    this._cache.set(k, mat)
    return mat
  }

  grass() {
    const k = this._key('grass')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0x3b8f4c,
      roughness: 0.95,
      metalness: 0.0,
      map: makeSolidTexture('#3b8f4c')
    })

    this._cache.set(k, mat)
    return mat
  }

  wood() {
    const k = this._key('wood')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0x6a4a2f,
      roughness: 0.9,
      metalness: 0.0,
      map: makeSolidTexture('#6a4a2f')
    })

    this._cache.set(k, mat)
    return mat
  }

  leaves() {
    const k = this._key('leaves')
    if (this._cache.has(k)) return this._cache.get(k)

    const mat = new THREE.MeshStandardMaterial({
      color: 0x2f8f4a,
      roughness: 0.85,
      metalness: 0.0,
      map: makeSolidTexture('#2f8f4a')
    })

    this._cache.set(k, mat)
    return mat
  }
}
