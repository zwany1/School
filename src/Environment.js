import * as THREE from 'three'

export class Environment {
  constructor(scene, renderer) {
    this.scene = scene
    this.renderer = renderer

    this.sky = null
  }

  init() {
    // Simple HDRI-like sky gradient using a large inverted sphere
    const geo = new THREE.SphereGeometry(2500, 64, 32)
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uTop: { value: new THREE.Color('#87bfff') },
        uBottom: { value: new THREE.Color('#e6f2ff') }
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 uTop;
        uniform vec3 uBottom;
        void main(){
          float h = normalize(vWorldPos).y * 0.5 + 0.5;
          vec3 col = mix(uBottom, uTop, smoothstep(0.0, 1.0, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })

    this.sky = new THREE.Mesh(geo, mat)
    this.sky.frustumCulled = false
    this.sky.name = 'Sky'
    this.scene.add(this.sky)

    this.scene.fog = new THREE.FogExp2(0xcfe9ff, 0.00025)
  }

  update(dt, t) {
    // Placeholder for cloud movement / day-night cycle
  }
}
