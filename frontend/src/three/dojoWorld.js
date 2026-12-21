// Dunia 3D landing page: pulau dojo melayang di atas lautan awan.
// Gaya anime: shading 2 nada (toon) + garis tinta hitam (OutlineEffect).
// Kamera dikendalikan progres scroll: dari atas (melihat atap) ke depan dojo.
import * as THREE from 'three'
import { OutlineEffect } from 'three/examples/jsm/effects/OutlineEffect.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const INK = [0.035, 0.035, 0.075]
const SOFT_INK = [0.1, 0.12, 0.22]
const FAR_INK = [0.2, 0.33, 0.58]

// ---------- util ----------
const rngFrom = (seed) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const smooth = (t) => t * t * (3 - 2 * t)
const clamp01 = (x) => Math.min(Math.max(x, 0), 1)
const lerp = (a, b, t) => a + (b - a) * t
const DEG = Math.PI / 180

function canvasTexture(w, h, draw, { repeat = false } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

// Bentuk pulau: lingkaran yang sedikit tidak rata
const islandR = (a) => 25 + 1.8 * Math.sin(3 * a + 0.6) + 1.1 * Math.sin(5 * a + 2.1) + 0.6 * Math.sin(9 * a + 0.3)

// Atap pinggul melengkung khas Jepang (ujung sudut naik), dengan UV untuk tekstur genteng
function hipRoof(ew, ed, rw, rd, y0, h, lift, segs = 12) {
  const pos = []
  const uv = []
  const idx = []
  const N = 9 // 8 titik keliling + 1 duplikat untuk sambungan UV
  for (let s = 0; s <= segs; s++) {
    const t = s / segs
    const w = ew + (rw - ew) * t
    const d = ed + (rd - ed) * t
    const y = y0 + h * Math.pow(t, 1.7)
    const cl = lift * Math.pow(1 - t, 3)
    const el = lift * 0.3 * Math.pow(1 - t, 3)
    const ring = [
      [-w / 2, y + cl, -d / 2], [0, y + el, -d / 2], [w / 2, y + cl, -d / 2], [w / 2, y + el, 0],
      [w / 2, y + cl, d / 2], [0, y + el, d / 2], [-w / 2, y + cl, d / 2], [-w / 2, y + el, 0]
    ]
    ring.push(ring[0])
    let acc = 0
    for (let i = 0; i < N; i++) {
      if (i > 0) {
        const a = ring[i - 1]
        const b = ring[i]
        acc += Math.hypot(b[0] - a[0], b[2] - a[2])
      }
      pos.push(...ring[i])
      uv.push(acc / 0.7, t * h * 0.9)
    }
  }
  for (let s = 0; s < segs; s++) {
    for (let i = 0; i < N - 1; i++) {
      const a = s * N + i
      const b = s * N + i + 1
      const c = (s + 1) * N + i
      const d = (s + 1) * N + i + 1
      idx.push(a, c, b, b, c, d)
    }
  }
  const top = segs * N
  idx.push(top, top + 4, top + 2, top, top + 6, top + 4)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Menggabungkan banyak geometri per material supaya draw call sedikit (penting untuk HP)
class Builder {
  constructor() {
    this.buckets = new Map()
    this.m = new THREE.Matrix4()
    this.q = new THREE.Quaternion()
    this.e = new THREE.Euler()
    this.v = new THREE.Vector3()
    this.s = new THREE.Vector3()
  }

  add(geo, mat, { p = [0, 0, 0], r = [0, 0, 0], s = 1, cast = true } = {}) {
    const sc = typeof s === 'number' ? [s, s, s] : s
    this.e.set(r[0], r[1], r[2])
    this.q.setFromEuler(this.e)
    this.m.compose(this.v.set(p[0], p[1], p[2]), this.q, this.s.set(sc[0], sc[1], sc[2]))
    let g = geo.index ? geo.toNonIndexed() : geo.clone()
    g.applyMatrix4(this.m)
    for (const name of Object.keys(g.attributes)) {
      if (!['position', 'normal', 'uv', 'color'].includes(name)) g.deleteAttribute(name)
    }
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
    }
    const key = mat.uuid + (cast ? '1' : '0')
    if (!this.buckets.has(key)) this.buckets.set(key, { mat, cast, list: [] })
    this.buckets.get(key).list.push(g)
    return g
  }

  build(parent) {
    for (const { mat, cast, list } of this.buckets.values()) {
      const merged = mergeGeometries(list, false)
      if (!merged) continue
      const mesh = new THREE.Mesh(merged, mat)
      mesh.castShadow = cast
      mesh.receiveShadow = true
      parent.add(mesh)
      list.forEach((g) => g.dispose())
    }
    this.buckets.clear()
  }
}

// ---------- kamera: titik kunci adegan ----------
// pol = sudut dari tegak lurus ke bawah (0 = lihat lurus ke bawah), az = putaran, r = jarak
// ox/oy = geser bingkai (pulau tampil lebih kiri/kanan/atas/bawah di layar)
const KEYS = {
  desktop: [
    { p: 0, pol: 4, az: 24, r: 90, ty: 0, tz: -3, ox: -0.07, oy: -0.3, fov: 34 },
    { p: 0.4, pol: 34, az: 38, r: 74, ty: 2, tz: -2, ox: 0.02, oy: -0.08, fov: 34 },
    { p: 0.72, pol: 60, az: 20, r: 58, ty: 4, tz: -1, ox: 0.08, oy: -0.02, fov: 34 },
    { p: 1, pol: 66, az: 8, r: 58, ty: 4, tz: -1.5, ox: 0.19, oy: 0.02, fov: 34 }
  ],
  mobile: [
    { p: 0, pol: 4, az: 24, r: 118, ty: 0, tz: -3, ox: 0, oy: -0.26, fov: 46 },
    { p: 0.4, pol: 34, az: 38, r: 96, ty: 2, tz: -2, ox: 0, oy: -0.1, fov: 46 },
    { p: 0.72, pol: 66, az: 20, r: 80, ty: 4, tz: 0, ox: 0, oy: 0.04, fov: 46 },
    { p: 1, pol: 66, az: 8, r: 72, ty: 4, tz: -1.5, ox: 0, oy: 0.14, fov: 46 }
  ]
}
const CAM_FIELDS = ['pol', 'az', 'r', 'ty', 'tz', 'ox', 'oy', 'fov']

function sampleKeys(keys, p) {
  let a = keys[0]
  let b = keys[keys.length - 1]
  for (let i = 0; i < keys.length - 1; i++) {
    if (p >= keys[i].p && p <= keys[i + 1].p) {
      a = keys[i]
      b = keys[i + 1]
      break
    }
  }
  const t = a === b ? 0 : smooth(clamp01((p - a.p) / (b.p - a.p)))
  const out = {}
  for (const f of CAM_FIELDS) out[f] = lerp(a[f], b[f], t)
  return out
}

export function createDojoWorld(canvas, opts = {}) {
  const mobile = !!opts.mobile
  const reduce = !!opts.reduce
  const rnd = rngFrom(20261221)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 2400)
  const fogNear = new THREE.Color('#2F86E8')
  const fogFar = new THREE.Color('#BFE3FF')
  scene.fog = new THREE.Fog(fogNear.clone(), 60, 380)

  // ---------- material ----------
  const gradientMap = new THREE.DataTexture(new Uint8Array([130, 255]), 2, 1, THREE.RedFormat)
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter
  gradientMap.needsUpdate = true
  const mats = new Map()
  const toon = (key, color, extra = {}, outline = {}) => {
    if (mats.has(key)) return mats.get(key)
    const { thick = 0.0048, ink = INK, visible = true } = outline
    const m = new THREE.MeshToonMaterial({ color, gradientMap, ...extra })
    m.userData.outlineParameters = { thickness: thick, color: ink, alpha: 1, visible }
    mats.set(key, m)
    return m
  }

  // ---------- tekstur ----------
  const tex = {
    roof: canvasTexture(64, 64, (g, w, h) => {
      g.fillStyle = '#3A4F92'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#26356A'
      g.fillRect(0, 0, 14, h)
      g.fillStyle = '#5A72BE'
      g.fillRect(16, 0, 4, h)
      g.fillStyle = 'rgba(20,28,60,0.35)'
      g.fillRect(0, h - 6, w, 6)
    }, { repeat: true }),
    rafter: canvasTexture(64, 64, (g, w, h) => {
      g.fillStyle = '#6B3524'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#4A2216'
      g.fillRect(0, 0, 18, h)
    }, { repeat: true }),
    shoji: canvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = '#FBF5E6'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#5B2C1D'
      g.lineWidth = 8
      for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke() }
      for (let j = 0; j <= 6; j++) { g.beginPath(); g.moveTo(0, j * h / 6); g.lineTo(w, j * h / 6); g.stroke() }
      g.fillStyle = '#5B2C1D'
      g.fillRect(0, h - 40, w, 40)
    }),
    plaque: canvasTexture(512, 140, (g, w, h) => {
      g.fillStyle = '#20140E'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#F2C14E'
      g.lineWidth = 12
      g.strokeRect(10, 10, w - 20, h - 20)
      g.fillStyle = '#FFD166'
      g.font = '800 76px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('NEWCODE', w / 2, h / 2 + 4)
    }),
    toriiPlaque: canvasTexture(128, 256, (g, w, h) => {
      g.fillStyle = '#1B120D'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#F2C14E'
      g.lineWidth = 10
      g.strokeRect(8, 8, w - 16, h - 16)
      g.fillStyle = '#FFD166'
      g.font = '800 64px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      ;['N', 'C'].forEach((ch, i) => g.fillText(ch, w / 2, h * (0.32 + i * 0.38)))
    }),
    crest: canvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = '#F7EFDC'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#E8B23A'
      g.beginPath(); g.arc(w / 2, h * 0.6, 74, 0, Math.PI * 2); g.fill()
      g.strokeStyle = '#7A4A10'
      g.lineWidth = 8
      g.stroke()
      g.fillStyle = '#2A1708'
      g.font = '800 92px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('N', w / 2, h * 0.62)
    }),
    noren: canvasTexture(256, 256, (g, w, h) => {
      g.fillStyle = '#1E4FB8'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#F7F1E3'
      g.beginPath(); g.arc(w / 2, h * 0.5, 62, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#1E4FB8'
      g.font = '800 84px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('N', w / 2, h * 0.53)
      g.strokeStyle = '#163E93'
      g.lineWidth = 6
      for (const x of [w / 3, (2 * w) / 3]) { g.beginPath(); g.moveTo(x, h * 0.2); g.lineTo(x, h); g.stroke() }
    }),
    flag: canvasTexture(128, 384, (g, w, h) => {
      g.fillStyle = '#2155C8'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#F7F1E3'
      g.fillRect(0, 0, w, 26)
      g.beginPath(); g.arc(w / 2, h * 0.34, 40, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#2155C8'
      g.font = '800 56px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('N', w / 2, h * 0.35)
      g.fillStyle = '#F7F1E3'
      g.font = '700 30px Arial, sans-serif'
      ;['K', 'O', 'D', 'E'].forEach((ch, i) => g.fillText(ch, w / 2, h * (0.55 + i * 0.1)))
    }),
    gravel: canvasTexture(512, 384, (g, w, h) => {
      g.fillStyle = '#E9E4D8'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#C9C1AF'
      g.lineWidth = 3
      for (let y = 8; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
      const rocks = [[0.3, 0.42, 1], [0.68, 0.3, 0.8], [0.6, 0.74, 0.65]]
      for (const [rx, ry, s] of rocks) {
        g.fillStyle = '#E9E4D8'
        g.beginPath(); g.arc(rx * w, ry * h, 70 * s, 0, Math.PI * 2); g.fill()
        for (let k = 1; k <= 5; k++) { g.beginPath(); g.arc(rx * w, ry * h, 12 * k * s + 10, 0, Math.PI * 2); g.stroke() }
      }
    }),
    water: canvasTexture(128, 128, (g, w, h) => {
      g.fillStyle = '#2F86D9'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = 'rgba(200,236,255,0.55)'
      g.lineWidth = 3
      for (let i = 0; i < 7; i++) {
        const y = 10 + i * 17
        g.beginPath(); g.moveTo(10 + (i % 2) * 30, y); g.quadraticCurveTo(40, y - 6, 70 + (i % 3) * 12, y); g.stroke()
      }
    }, { repeat: true }),
    fall: canvasTexture(64, 256, (g, w, h) => {
      g.fillStyle = '#7CC6FF'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 18; i++) {
        g.fillStyle = i % 3 ? 'rgba(255,255,255,0.75)' : 'rgba(40,120,210,0.6)'
        const x = (i * 37) % w
        g.fillRect(x, (i * 53) % h, 3 + (i % 3), 40 + (i % 4) * 20)
      }
    }, { repeat: true }),
    petal: canvasTexture(32, 32, (g) => {
      g.fillStyle = '#FFB7D3'
      g.beginPath(); g.ellipse(16, 16, 12, 7, 0.6, 0, Math.PI * 2); g.fill()
      g.fillStyle = '#FF8DB8'
      g.beginPath(); g.ellipse(18, 17, 6, 3, 0.6, 0, Math.PI * 2); g.fill()
    })
  }
  tex.fall.repeat.set(1, 3)
  tex.water.repeat.set(3, 3)

  // ---------- palet ----------
  const M = {
    grass: toon('grass', '#2FA046'),
    grassDark: toon('grassDark', '#1F7F3A', {}, { thick: 0.003 }),
    flowerW: toon('flowerW', '#FFFFFF', {}, { visible: false }),
    flowerY: toon('flowerY', '#FFD23F', {}, { visible: false }),
    flowerP: toon('flowerP', '#FF7FB0', {}, { visible: false }),
    cliff: toon('cliff', '#FFFFFF', { vertexColors: true }),
    root: toon('root', '#6B4128', {}, { thick: 0.003 }),
    vine: toon('vine', '#2E8A3E', {}, { thick: 0.003 }),
    rock: toon('rock', '#8D97AC'),
    rockDark: toon('rockDark', '#6E7893'),
    moss: toon('moss', '#3E9A44'),
    stone: toon('stone', '#DAD4C8'),
    stoneDark: toon('stoneDark', '#B5AE9F'),
    path: toon('path', '#CFC7B5', {}, { thick: 0.0035 }),
    wood: toon('wood', '#9C5A36'),
    woodDark: toon('woodDark', '#5B2C1D'),
    woodTrim: toon('woodTrim', '#3E1E14', {}, { thick: 0.003 }),
    shoji: toon('shoji', '#FFFFFF', { map: tex.shoji }),
    interior: toon('interior', '#241A2C', {}, { visible: false }),
    roof: toon('roof', '#FFFFFF', { map: tex.roof }, { thick: 0.0058 }),
    roofUnder: toon('roofUnder', '#FFFFFF', { map: tex.rafter, side: THREE.BackSide }, { visible: false }),
    ridge: toon('ridge', '#233066'),
    gold: toon('gold', '#F2B83A'),
    white: toon('white', '#F7EFDC'),
    plaque: toon('plaque', '#FFFFFF', { map: tex.plaque }),
    crest: toon('crest', '#FFFFFF', { map: tex.crest, side: THREE.DoubleSide }),
    noren: toon('noren', '#FFFFFF', { map: tex.noren, side: THREE.DoubleSide }),
    lantern: toon('lantern', '#E5392E', { emissive: '#7A1408' }),
    lanternGlow: toon('lanternGlow', '#FFE7A1', { emissive: '#FFB84A', emissiveIntensity: 0.5 }),
    black: toon('black', '#1E1717'),
    red: toon('red', '#E23A2E'),
    bronze: toon('bronze', '#B67A2C'),
    gravel: toon('gravel', '#FFFFFF', { map: tex.gravel }, { thick: 0.003 }),
    water: toon('water', '#FFFFFF', { map: tex.water }, { visible: false }),
    lily: toon('lily', '#3DAA4F', {}, { thick: 0.0025 }),
    lotus: toon('lotus', '#FF8DB8', {}, { thick: 0.0025 }),
    bamboo: toon('bamboo', '#7BC043', {}, { thick: 0.003 }),
    leaf: toon('leaf', '#3F9D3A', {}, { thick: 0.003 }),
    pine: toon('pine', '#1E7A45'),
    pineLight: toon('pineLight', '#2C9455'),
    trunk: toon('trunk', '#5E3524'),
    sakura: toon('sakura', '#FFB3CF'),
    sakuraDeep: toon('sakuraDeep', '#FF8DB7'),
    sakuraLight: toon('sakuraLight', '#FFD6E6'),
    straw: toon('straw', '#E2C27A'),
    bush: toon('bush', '#237F3B'),
    cloud: toon('cloud', '#FFFFFF', {}, { thick: 0.0045, ink: SOFT_INK }),
    cloudFar: toon('cloudFar', '#FFFFFF', {}, { thick: 0.0022, ink: FAR_INK }),
    snow: toon('snow', '#F4F8FF', {}, { thick: 0.0026, ink: FAR_INK })
  }

  // ---------- cahaya ----------
  const sun = new THREE.DirectionalLight('#FFF1D6', 2.3)
  sun.position.set(-42, 72, 52)
  sun.castShadow = true
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 20, far: 200 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.05
  scene.add(sun, sun.target)
  scene.add(new THREE.HemisphereLight('#D6ECFF', '#58789E', 1.05))

  // ---------- langit (kubah gradasi) ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color('#1677EE') },
      horizon: { value: new THREE.Color('#BFE3FF') },
      bottom: { value: new THREE.Color('#2F86E8') }
    },
    vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = normalize(vPos).y; vec3 c = h > 0.0 ? mix(horizon, top, pow(clamp(h * 1.6, 0.0, 1.0), 0.6)) : mix(horizon, bottom, smoothstep(0.0, 0.3, -h)); gl_FragColor = vec4(c, 1.0); }'
  })
  // warna di shader dipakai apa adanya (sRGB), jadi simpan versi sRGB
  skyMat.uniforms.top.value.setStyle('#1677EE', THREE.LinearSRGBColorSpace)
  skyMat.uniforms.horizon.value.setStyle('#BFE3FF', THREE.LinearSRGBColorSpace)
  skyMat.uniforms.bottom.value.setStyle('#2F86E8', THREE.LinearSRGBColorSpace)
  skyMat.userData.outlineParameters = { visible: false }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), skyMat)
  sky.renderOrder = -1
  scene.add(sky)

  // ================= PULAU =================
  const island = new THREE.Group()
  scene.add(island)
  const B = new Builder()

  // Lapisan rumput (pinggir membulat)
  {
    const shape = new THREE.Shape()
    const n = 120
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const r = islandR(a)
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.45, bevelSegments: 2, curveSegments: 4 })
    geo.rotateX(-Math.PI / 2)
    B.add(geo, M.grass, { p: [0, -1.1, 0] })
  }

  // Tebing batu berlapis di bawah pulau (warna per lapisan)
  {
    const rings = 12
    const seg = 80
    const pos = []
    const col = []
    const bands = ['#7A4E33', '#8A5A3C', '#8E99AE', '#7F8BA4', '#727D96', '#646F8C', '#5A6482']
    const c = new THREE.Color()
    const verts = []
    for (let j = 0; j <= rings; j++) {
      const t = j / rings
      const y = -0.9 - t * 26 - (j === rings ? 2 : 0)
      const s = j === rings ? 0.02 : Math.pow(1 - t, 1.25) * (1 - 0.08 * Math.sin(t * 9))
      const row = []
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2
        const noise = j === 0 ? 1.02 : 1 + (rnd() - 0.5) * 0.16
        const r = islandR(a) * s * noise
        row.push([Math.cos(a) * r, y + (j > 0 && j < rings ? (rnd() - 0.5) * 1.4 : 0), Math.sin(a) * r])
      }
      verts.push(row)
    }
    for (let j = 0; j < rings; j++) {
      c.set(bands[Math.min(Math.floor((j / rings) * bands.length), bands.length - 1)])
      for (let i = 0; i < seg; i++) {
        const a = verts[j][i]
        const b = verts[j][(i + 1) % seg]
        const d = verts[j + 1][i]
        const e = verts[j + 1][(i + 1) % seg]
        pos.push(...a, ...b, ...d, ...b, ...e, ...d)
        for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.computeVertexNormals()
    const cliff = new THREE.Mesh(g, M.cliff)
    cliff.castShadow = true
    cliff.receiveShadow = true
    island.add(cliff)
  }

  // Akar dan sulur menjuntai dari tepi pulau
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2
    const r = islandR(a) * (0.9 + rnd() * 0.06)
    const len = 2.5 + rnd() * 6
    const isVine = rnd() < 0.55
    const geo = new THREE.CylinderGeometry(0.05, isVine ? 0.1 : 0.16, len, 5)
    B.add(geo, isVine ? M.vine : M.root, { p: [Math.cos(a) * r, -1.2 - len / 2, Math.sin(a) * r], r: [(rnd() - 0.5) * 0.3, 0, (rnd() - 0.5) * 0.3], cast: false })
    if (isVine) {
      for (let k = 0; k < 3; k++) {
        B.add(new THREE.IcosahedronGeometry(0.28, 0), M.leaf, { p: [Math.cos(a) * r + (rnd() - 0.5) * 0.4, -1.6 - rnd() * len, Math.sin(a) * r + (rnd() - 0.5) * 0.4], cast: false })
      }
    }
  }

  // ---------- Dojo utama ----------
  const HC = -4 // pusat bangunan (z)
  const PODIUM_TOP = 1.4
  const FL = PODIUM_TOP + 0.35
  const PH = 4.4
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
  // rusuk sudut atap (garis tegas yang terlihat jelas dari atas)
  const rib = (a, b, t, mat) => {
    const o = new THREE.Object3D()
    o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    o.lookAt(b[0], b[1], b[2])
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    B.add(box(t, t, len), mat, { p: [o.position.x, o.position.y, o.position.z], r: [o.rotation.x, o.rotation.y, o.rotation.z], cast: false })
  }
  const hipRibs = (ew, ed, rw, rd, y0, h, lift, cz, t) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      rib([sx * ew / 2, y0 + lift + 0.12, cz + sz * ed / 2], [sx * rw / 2, y0 + h + 0.12, cz + sz * rd / 2], t, M.ridge)
    }
  }

  // fondasi batu bertingkat + tangga depan
  B.add(box(21, PODIUM_TOP, 15), M.stoneDark, { p: [0, PODIUM_TOP / 2, HC + 0.5] })
  B.add(box(21.6, 0.22, 15.6), M.stone, { p: [0, PODIUM_TOP - 0.05, HC + 0.5] })
  for (let i = 0; i < 6; i++) {
    const h = (PODIUM_TOP * (6 - i)) / 6
    B.add(box(7.4, h, 0.62), M.stone, { p: [0, h / 2, HC + 8 + 0.31 + i * 0.62] })
  }
  for (const s of [-1, 1]) B.add(box(0.7, 1.0, 3.8), M.stoneDark, { p: [s * 4.05, 0.5, HC + 9.7] })

  // lantai kayu + beranda
  B.add(box(19.6, 0.35, 13.4), M.wood, { p: [0, FL - 0.17, HC] })
  // tiang
  const xs = [-8, -4.8, -1.6, 1.6, 4.8, 8]
  for (const x of xs) for (const z of [HC + 5, HC - 5]) B.add(box(0.5, PH, 0.5), M.woodDark, { p: [x, FL + PH / 2, z] })
  for (const z of [HC - 1.7, HC + 1.7]) for (const x of [-8, 8]) B.add(box(0.5, PH, 0.5), M.woodDark, { p: [x, FL + PH / 2, z] })
  // pagar beranda
  for (const x of [-9.5, -6.4, -3.2, 3.2, 6.4, 9.5]) B.add(box(0.22, 1.0, 0.22), M.woodDark, { p: [x, FL + 0.5, HC + 6.5] })
  for (const s of [-1, 1]) B.add(box(6.6, 0.18, 0.2), M.woodDark, { p: [s * 6.35, FL + 1.0, HC + 6.5] })
  for (const s of [-1, 1]) B.add(box(0.2, 0.18, 13), M.woodDark, { p: [s * 9.6, FL + 1.0, HC] })
  for (const s of [-1, 1]) for (const z of [-4, 0, 4]) B.add(box(0.22, 1.0, 0.22), M.woodDark, { p: [s * 9.6, FL + 0.5, HC + z] })

  // dinding shoji (depan: bagian tengah terbuka sebagai pintu)
  const wallH = PH - 0.5
  for (let i = 0; i < xs.length - 1; i++) {
    const cx = (xs[i] + xs[i + 1]) / 2
    if (Math.abs(cx) > 1) B.add(box(3.0, wallH, 0.14), M.shoji, { p: [cx, FL + wallH / 2 + 0.1, HC + 4.95] })
    B.add(box(3.0, wallH, 0.14), M.shoji, { p: [cx, FL + wallH / 2 + 0.1, HC - 4.95] })
  }
  for (const s of [-1, 1]) for (const z of [-3.35, 0, 3.35]) B.add(box(0.14, wallH, 3.1), M.shoji, { p: [s * 7.95, FL + wallH / 2 + 0.1, HC + z] })
  // pintu masuk: interior gelap, pintu geser terbuka, noren
  B.add(box(3.2, wallH, 0.1), M.interior, { p: [0, FL + wallH / 2 + 0.1, HC + 4.4], cast: false })
  for (const s of [-1, 1]) B.add(box(1.0, wallH, 0.12), M.shoji, { p: [s * 1.15, FL + wallH / 2 + 0.1, HC + 5.12] })
  // balok atas, balok tengah, dan deretan balok penyangga (tokyō)
  const beamY = FL + PH + 0.25
  for (const z of [HC + 5, HC - 5]) {
    B.add(box(16.8, 0.55, 0.6), M.woodDark, { p: [0, beamY, z] })
    B.add(box(16.4, 0.28, 0.3), M.woodDark, { p: [0, FL + 0.55, z] })
  }
  for (const x of [-8, 8]) B.add(box(0.6, 0.55, 10.6), M.woodDark, { p: [x, beamY, HC] })
  for (let x = -8; x <= 8.01; x += 0.8) {
    for (const z of [HC + 5.35, HC - 5.35]) B.add(box(0.36, 0.36, 0.5), M.wood, { p: [x, beamY + 0.45, z], cast: false })
  }
  for (let z = -4.8; z <= 4.81; z += 0.8) for (const x of [-8.35, 8.35]) B.add(box(0.5, 0.36, 0.36), M.wood, { p: [x, beamY + 0.45, HC + z], cast: false })

  // atap bawah (besar) + sisi bawah kayu
  const R1 = beamY + 0.75
  const roof1 = hipRoof(25, 18.5, 13, 2.6, R1, 4.4, 1.6)
  B.add(roof1, M.roof, { p: [0, 0, HC] })
  B.add(roof1, M.roofUnder, { p: [0, -0.18, HC], cast: false })
  // badan atas
  B.add(box(11, 2.4, 5.6), M.shoji, { p: [0, R1 + 3.4, HC] })
  B.add(box(11.4, 0.4, 6), M.woodDark, { p: [0, R1 + 4.65, HC] })
  // atap atas
  const roof2 = hipRoof(15.5, 10, 7.6, 0.9, R1 + 4.75, 3.0, 1.1)
  hipRibs(15.5, 10, 7.6, 0.9, R1 + 4.75, 3.0, 1.1, HC, 0.3)
  B.add(roof2, M.roof, { p: [0, 0, HC] })
  B.add(roof2, M.roofUnder, { p: [0, -0.15, HC], cast: false })
  // gable irimoya kiri-kanan atap atas dengan lambang
  for (const s of [-1, 1]) {
    const tri = new THREE.Shape()
    tri.moveTo(-1.1, 0); tri.lineTo(1.1, 0); tri.lineTo(0, 1.7); tri.lineTo(-1.1, 0)
    const g = new THREE.ShapeGeometry(tri)
    B.add(g, M.crest, { p: [s * 3.95, R1 + 6.0, HC], r: [0, (s * Math.PI) / 2, 0] })
  }
  // bubungan, ujung onigawara, dan hiasan ikan emas (shachihoko)
  const RT = R1 + 7.8
  B.add(box(8.6, 0.7, 0.9), M.ridge, { p: [0, RT, HC] })
  B.add(box(8.9, 0.18, 1.05), M.gold, { p: [0, RT + 0.42, HC] })
  for (const s of [-1, 1]) {
    B.add(box(0.9, 1.2, 1.1), M.ridge, { p: [s * 4.5, RT + 0.2, HC] })
    B.add(new THREE.SphereGeometry(0.42, 10, 8), M.gold, { p: [s * 4.75, RT + 1.0, HC], s: [1, 1.3, 0.9] })
    B.add(new THREE.ConeGeometry(0.34, 1.4, 8), M.gold, { p: [s * 4.55, RT + 1.85, HC], r: [0, 0, s * 0.55] })
    B.add(new THREE.ConeGeometry(0.34, 0.9, 3), M.gold, { p: [s * 4.25, RT + 2.55, HC], r: [0, 0, -s * 0.9], s: [1, 1, 0.4] })
  }
  hipRibs(25, 18.5, 13, 2.6, R1, 4.4, 1.6, HC, 0.36)

  // serambi depan: atap pelana kecil + pediment dengan lambang N
  const PZ = HC + 7.6
  for (const s of [-1, 1]) B.add(box(0.45, PH + 0.1, 0.45), M.woodDark, { p: [s * 3.4, FL + (PH + 0.1) / 2, PZ + 0.4] })
  B.add(box(7.4, 0.45, 0.5), M.woodDark, { p: [0, FL + PH - 0.05, PZ + 0.4] })
  const PY = FL + PH + 0.2
  for (const s of [-1, 1]) B.add(box(4.9, 0.32, 6.4), M.roof, { p: [s * 2.25, PY + 1.1, PZ - 0.6], r: [0, 0, -s * 0.47] })
  {
    const tri = new THREE.Shape()
    tri.moveTo(-4.1, 0); tri.lineTo(4.1, 0); tri.lineTo(0, 2.05); tri.lineTo(-4.1, 0)
    B.add(new THREE.ShapeGeometry(tri), M.crest, { p: [0, PY, PZ + 2.55] })
    B.add(box(0.4, 0.4, 6.6), M.ridge, { p: [0, PY + 2.2, PZ - 0.6] })
    for (const s of [-1, 1]) B.add(box(4.8, 0.28, 0.3), M.woodTrim, { p: [s * 2.1, PY + 1.0, PZ + 2.65], r: [0, 0, -s * 0.47] })
  }
  B.add(box(3.6, 0.85, 0.12), M.plaque, { p: [0, FL + PH - 0.75, PZ + 0.7], cast: false })
  // noren dan lampion merah
  for (const x of [-1.05, 0, 1.05]) B.add(new THREE.PlaneGeometry(1.0, 1.5), M.noren, { p: [x, FL + PH - 1.0, HC + 5.25], cast: false })
  for (const s of [-1, 1]) {
    const lx = s * 2.4
    const ly = FL + PH - 1.9
    B.add(new THREE.CylinderGeometry(0.5, 0.5, 1.05, 14), M.lantern, { p: [lx, ly, PZ + 0.9] })
    B.add(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12), M.black, { p: [lx, ly + 0.6, PZ + 0.9] })
    B.add(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12), M.black, { p: [lx, ly - 0.6, PZ + 0.9] })
    B.add(box(0.04, 0.6, 0.04), M.black, { p: [lx, ly + 0.95, PZ + 0.9], cast: false })
  }
  // semak di sekeliling fondasi
  for (const [x, z] of [[-9.6, 4.8], [-7.6, 5.4], [7.6, 5.4], [9.6, 4.8], [-11, 1], [11, 1], [-11, -4], [11, -4], [-11, -9], [11, -9]]) {
    B.add(new THREE.SphereGeometry(0.95, 10, 8), M.bush, { p: [x, 0.65, HC + z], s: [1.2, 0.85, 1.1] })
  }

  // ---------- Jalan batu, lentera, bendera, torii ----------
  for (let i = 0; i < 12; i++) {
    const z = HC + 12.5 + i * 1.12
    B.add(box(1.7, 0.18, 0.95), M.path, { p: [-0.9, 0.36, z + (i % 2) * 0.2], cast: false })
    B.add(box(1.7, 0.18, 0.95), M.path, { p: [0.9, 0.36, z + ((i + 1) % 2) * 0.2], cast: false })
  }
  const stoneLantern = (x, z) => {
    B.add(box(1.1, 0.35, 1.1), M.stone, { p: [x, 0.45, z] })
    B.add(new THREE.CylinderGeometry(0.22, 0.28, 1.4, 8), M.stone, { p: [x, 1.3, z] })
    B.add(box(1.0, 0.22, 1.0), M.stone, { p: [x, 2.1, z] })
    B.add(box(0.8, 0.8, 0.8), M.lanternGlow, { p: [x, 2.6, z] })
    B.add(new THREE.ConeGeometry(1.0, 0.75, 4), M.stone, { p: [x, 3.35, z], r: [0, Math.PI / 4, 0] })
    B.add(new THREE.SphereGeometry(0.16, 8, 6), M.stone, { p: [x, 3.82, z] })
  }
  for (const z of [HC + 14.5, HC + 18.5]) for (const s of [-1, 1]) stoneLantern(s * 3.4, z)

  // Torii besar
  {
    const TZ = HC + 23
    for (const s of [-1, 1]) {
      B.add(new THREE.CylinderGeometry(0.42, 0.5, 7.6, 14), M.red, { p: [s * 3.7, 3.8 + 0.2, TZ] })
      B.add(new THREE.CylinderGeometry(0.62, 0.62, 0.6, 14), M.black, { p: [s * 3.7, 0.5, TZ] })
    }
    B.add(box(9.6, 0.55, 0.6), M.red, { p: [0, 5.9, TZ] }) // nuki
    B.add(box(10.4, 0.5, 0.9), M.red, { p: [0, 7.25, TZ] }) // shimaki
    B.add(box(11.2, 0.6, 1.15), M.black, { p: [0, 7.8, TZ] }) // kasagi
    for (const s of [-1, 1]) B.add(box(1.8, 0.6, 1.15), M.black, { p: [s * 6.1, 8.0, TZ], r: [0, 0, s * 0.22] })
    B.add(box(0.5, 1.4, 0.5), M.red, { p: [0, 6.6, TZ] })
    B.add(box(0.95, 1.6, 0.2), M.black, { p: [0, 6.6, TZ + 0.34] })
  }
  // plakat torii memakai tekstur vertikal
  const toriiPlaqueMat = toon('toriiPlaque', '#FFFFFF', { map: tex.toriiPlaque })
  B.add(new THREE.PlaneGeometry(0.85, 1.5), toriiPlaqueMat, { p: [0, 6.6, HC + 23 + 0.45], cast: false })

  // Bendera nobori (dianimasikan, jadi tidak digabung)
  const flags = []
  const flagMat = toon('flag', '#FFFFFF', { map: tex.flag, side: THREE.DoubleSide }, { thick: 0.003 })
  for (const z of [HC + 13.6, HC + 17.6, HC + 21.2]) {
    for (const s of [-1, 1]) {
      const x = s * 5.2
      B.add(new THREE.CylinderGeometry(0.07, 0.07, 5.6, 6), M.woodDark, { p: [x, 2.8 + 0.3, z] })
      B.add(box(1.3, 0.08, 0.08), M.woodDark, { p: [x - s * 0.6, 5.4, z] })
      const pivot = new THREE.Group()
      pivot.position.set(x, 0, z)
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.5, 1, 6), flagMat)
      flag.position.set(-s * 0.62, 3.6, 0)
      flag.rotation.y = s * 0.25
      flag.castShadow = true
      pivot.add(flag)
      island.add(pivot)
      flags.push({ pivot, phase: rnd() * 6, s })
    }
  }

  // ---------- Menara lonceng ----------
  {
    const [bx, bz] = [-13, -10]
    B.add(box(4.8, 0.9, 4.8), M.stoneDark, { p: [bx, 0.45, bz] })
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add(box(0.36, 4.6, 0.36), M.woodDark, { p: [bx + sx * 1.7, 0.9 + 2.3, bz + sz * 1.7] })
    for (const sz of [-1, 1]) B.add(box(4.0, 0.3, 0.3), M.woodDark, { p: [bx, 2.0, bz + sz * 1.7] })
    B.add(box(4.2, 0.4, 4.2), M.woodDark, { p: [bx, 5.6, bz] })
    B.add(hipRoof(7.2, 7.2, 1.6, 1.6, 5.8, 2.0, 0.7), M.roof, { p: [bx, 0, bz] })
    B.add(new THREE.SphereGeometry(0.4, 10, 8), M.gold, { p: [bx, 7.95, bz] })
    B.add(new THREE.CylinderGeometry(0.75, 0.98, 1.8, 16, 1, true), M.bronze, { p: [bx, 4.0, bz] })
    B.add(new THREE.SphereGeometry(0.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.bronze, { p: [bx, 4.9, bz] })
    B.add(box(0.16, 0.6, 0.16), M.black, { p: [bx, 5.4, bz] })
    B.add(new THREE.CylinderGeometry(0.16, 0.16, 2.6, 8), M.wood, { p: [bx + 0.3, 3.9, bz + 1.4], r: [0, 0, Math.PI / 2] })
  }

  // ---------- Pagoda 3 tingkat ----------
  {
    const [gx, gz] = [13.5, -10.5]
    B.add(box(6.4, 0.9, 6.4), M.stoneDark, { p: [gx, 0.45, gz] })
    let y = 0.9
    for (let k = 0; k < 3; k++) {
      const w = 3.8 - k * 0.6
      B.add(box(w, 1.8, w), k === 0 ? M.red : M.white, { p: [gx, y + 0.9, gz] })
      B.add(box(w * 0.34, 1.2, 0.1), M.woodDark, { p: [gx, y + 0.8, gz + w / 2 + 0.03], cast: false })
      B.add(hipRoof(w + 3.2, w + 3.2, w * 0.55, w * 0.55, y + 1.8, 1.1, 0.75, 8), M.roof, { p: [gx, 0, gz] })
      y += 1.8 + 1.1
    }
    B.add(new THREE.CylinderGeometry(0.1, 0.12, 4.2, 8), M.gold, { p: [gx, y + 2.0, gz] })
    for (let k = 0; k < 7; k++) B.add(new THREE.TorusGeometry(0.42 - k * 0.03, 0.08, 6, 14), M.gold, { p: [gx, y + 0.8 + k * 0.42, gz], r: [Math.PI / 2, 0, 0] })
    B.add(new THREE.SphereGeometry(0.32, 10, 8), M.gold, { p: [gx, y + 4.2, gz] })
  }

  // ---------- Taman batu (karesansui) ----------
  {
    const [zx, zz, zw, zd] = [12, 9, 8, 6]
    B.add(new THREE.BoxGeometry(zw, 0.12, zd), M.gravel, { p: [zx, 0.42, zz], cast: false })
    for (const s of [-1, 1]) {
      B.add(box(zw + 0.5, 0.3, 0.3), M.woodDark, { p: [zx, 0.45, zz + s * (zd / 2 + 0.1)] })
      B.add(box(0.3, 0.3, zd + 0.5), M.woodDark, { p: [zx + s * (zw / 2 + 0.1), 0.45, zz] })
    }
    const zr = [[0.3, 0.42, 1], [0.68, 0.3, 0.8], [0.6, 0.74, 0.65]]
    for (const [rx, ry, s] of zr) {
      const x = zx - zw / 2 + rx * zw
      const z = zz - zd / 2 + ry * zd
      B.add(new THREE.DodecahedronGeometry(0.9 * s, 0), M.rock, { p: [x, 0.7 * s, z], s: [1.2, 0.9, 1] })
      B.add(new THREE.SphereGeometry(0.55 * s, 8, 6), M.moss, { p: [x - 0.1, 1.25 * s, z], s: [1, 0.35, 1] })
    }
  }

  // ---------- Kolam koi + jembatan merah + sungai + air terjun ----------
  const [px, pz, prx, prz] = [-11, 9, 4.2, 3.0]
  {
    const sh = new THREE.Shape()
    sh.absellipse(0, 0, prx, prz, 0, Math.PI * 2)
    const wg = new THREE.ShapeGeometry(sh, 32)
    wg.rotateX(-Math.PI / 2)
    B.add(wg, M.water, { p: [px, 0.33, pz], cast: false })
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2
      B.add(new THREE.DodecahedronGeometry(0.42 + rnd() * 0.25, 0), M.rock, { p: [px + Math.cos(a) * (prx + 0.15), 0.42, pz + Math.sin(a) * (prz + 0.15)], s: [1, 0.6, 1], cast: false })
    }
    for (let i = 0; i < 8; i++) {
      const a = rnd() * Math.PI * 2
      const rr = 0.35 + rnd() * 0.55
      B.add(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 12, 1, false, 0.3, Math.PI * 1.8), M.lily, { p: [px + Math.cos(a) * prx * rr, 0.38, pz + Math.sin(a) * prz * rr], r: [0, rnd() * 6, 0], cast: false })
    }
    for (const [ox, oz] of [[1.6, -0.8], [-2.2, 0.9]]) B.add(new THREE.ConeGeometry(0.28, 0.42, 6), M.lotus, { p: [px + ox, 0.6, pz + oz] })
    // jembatan melengkung
    const n = 12
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      const x = px - prx - 0.6 + t * (2 * prx + 1.2)
      const y = 0.5 + Math.sin(t * Math.PI) * 1.3
      const ang = Math.cos(t * Math.PI) * 0.62
      B.add(box((2 * prx + 1.2) / n + 0.08, 0.22, 1.7), M.wood, { p: [x, y, pz], r: [0, 0, ang] })
      if (i % 2 === 0) for (const s of [-1, 1]) B.add(box(0.14, 0.9, 0.14), M.red, { p: [x, y + 0.5, pz + s * 0.8] })
      for (const s of [-1, 1]) B.add(box((2 * prx + 1.2) / n + 0.1, 0.14, 0.16), M.red, { p: [x, y + 0.95, pz + s * 0.8], r: [0, 0, ang] })
    }
  }
  // sungai kecil dari kolam ke tepi pulau
  const fallA = Math.atan2(11, -21.5)
  const fallR = islandR(fallA)
  const W = [Math.cos(fallA) * (fallR + 0.35), Math.sin(fallA) * (fallR + 0.35)]
  {
    const dir = [W[0] - px, W[1] - pz]
    const L = Math.hypot(dir[0], dir[1])
    const u = [dir[0] / L, dir[1] / L]
    const start = [px + u[0] * prx * 0.9, pz + u[1] * prz * 0.9]
    const len = Math.hypot(W[0] - start[0], W[1] - start[1])
    const ang = Math.atan2(u[0], u[1])
    B.add(box(1.6, 0.1, len + 0.6), M.water, { p: [(start[0] + W[0]) / 2, 0.34, (start[1] + W[1]) / 2], r: [0, ang, 0], cast: false })
    for (let k = 0; k <= 6; k++) {
      const t = k / 6
      for (const s of [-1, 1]) {
        const cx = start[0] + (W[0] - start[0]) * t + s * u[1] * 1.05
        const cz = start[1] + (W[1] - start[1]) * t - s * u[0] * 1.05
        B.add(new THREE.DodecahedronGeometry(0.38 + rnd() * 0.2, 0), M.rock, { p: [cx, 0.45, cz], s: [1, 0.6, 1], cast: false })
      }
    }
  }
  // air terjun (dianimasikan)
  const fallMat = new THREE.MeshBasicMaterial({ map: tex.fall, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
  fallMat.userData.outlineParameters = { visible: false }
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 34), fallMat)
  fall.position.set(W[0], 0.3 - 17, W[1])
  fall.rotation.y = Math.atan2(Math.cos(fallA), Math.sin(fallA))
  island.add(fall)
  for (let k = 0; k < 5; k++) {
    B.add(new THREE.SphereGeometry(0.45 + rnd() * 0.3, 10, 8), M.cloud, { p: [W[0] + (rnd() - 0.5) * 1.6, 0.35, W[1] + (rnd() - 0.5) * 1.6], s: [1, 0.6, 1], cast: false })
  }

  // Ikan koi (dianimasikan)
  const kois = []
  const koiColors = ['#FF7A1A', '#FFFFFF', '#FF4D2E', '#FFB21A', '#FFFFFF']
  koiColors.forEach((col, i) => {
    const g = new THREE.Group()
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), toon('koi' + i, col, {}, { thick: 0.0025 }))
    body.scale.set(1, 0.4, 0.45)
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 3), body.material)
    tail.rotation.z = Math.PI / 2
    tail.position.x = -0.45
    tail.scale.set(1, 1, 0.3)
    g.add(body, tail)
    if (col === '#FFFFFF') {
      const spot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), toon('koiSpot', '#FF4D2E', {}, { visible: false }))
      spot.position.set(0.1, 0.1, 0)
      spot.scale.set(1, 0.5, 1)
      g.add(spot)
    }
    island.add(g)
    kois.push({ g, speed: 0.25 + rnd() * 0.25, phase: rnd() * 6, r: 0.45 + rnd() * 0.35 })
  })

  // ---------- Pepohonan ----------
  const sakuraTree = (x, z, sc) => {
    B.add(new THREE.CylinderGeometry(0.28 * sc, 0.5 * sc, 3.2 * sc, 8), M.trunk, { p: [x, 1.6 * sc, z], r: [0, 0, 0.12] })
    B.add(new THREE.CylinderGeometry(0.16 * sc, 0.26 * sc, 2.2 * sc, 7), M.trunk, { p: [x + 0.8 * sc, 3.6 * sc, z], r: [0, 0, -0.6] })
    B.add(new THREE.CylinderGeometry(0.16 * sc, 0.26 * sc, 2.0 * sc, 7), M.trunk, { p: [x - 0.7 * sc, 3.5 * sc, z + 0.2], r: [0.2, 0, 0.6] })
    const puffs = [[0, 4.6, 0, 1.9], [-1.6, 4.0, 0.4, 1.4], [1.7, 4.1, -0.3, 1.5], [0.4, 5.6, 0.3, 1.4], [-0.9, 5.2, -0.9, 1.2], [1.0, 5.0, 1.1, 1.2], [-0.4, 3.6, 1.4, 1.1], [0.9, 3.7, -1.4, 1.0], [-1.9, 4.9, -0.6, 0.9]]
    puffs.forEach(([dx, dy, dz, r], i) => {
      const m = i % 3 === 0 ? M.sakuraDeep : i % 3 === 1 ? M.sakura : M.sakuraLight
      B.add(new THREE.IcosahedronGeometry(r * sc, 1), m, { p: [x + dx * sc, dy * sc, z + dz * sc] })
    })
  }
  sakuraTree(-8, 16.5, 1.1)
  sakuraTree(7.6, 17, 1.05)
  sakuraTree(-18, 2.5, 0.95)
  sakuraTree(19.5, -7.5, 0.95)

  const pineTree = (x, z, sc) => {
    B.add(new THREE.CylinderGeometry(0.3 * sc, 0.55 * sc, 3.6 * sc, 8), M.trunk, { p: [x, 1.8 * sc, z], r: [0, 0, -0.18] })
    B.add(new THREE.CylinderGeometry(0.16 * sc, 0.26 * sc, 3.0 * sc, 7), M.trunk, { p: [x + 1.3 * sc, 3.4 * sc, z], r: [0, 0, -1.0] })
    B.add(new THREE.CylinderGeometry(0.16 * sc, 0.24 * sc, 2.6 * sc, 7), M.trunk, { p: [x - 1.0 * sc, 3.9 * sc, z + 0.4], r: [0.3, 0, 0.95] })
    const pads = [[0.2, 5.2, 0, 2.0], [2.6, 4.3, 0, 1.6], [-2.0, 4.7, 0.8, 1.5], [0.6, 6.4, -0.3, 1.3], [-0.6, 3.8, -1.2, 1.2]]
    pads.forEach(([dx, dy, dz, r], i) => {
      B.add(new THREE.SphereGeometry(r * sc, 12, 8), i % 2 ? M.pineLight : M.pine, { p: [x + dx * sc, dy * sc, z + dz * sc], s: [1, 0.42, 1] })
    })
  }
  pineTree(19.5, 5, 1.0)
  pineTree(-19.5, -4.5, 1.0)
  pineTree(-13, -18, 1.05)
  pineTree(11, -19.5, 1.0)
  pineTree(16.5, 15.5, 0.85)

  const bamboo = (cx, cz) => {
    for (let i = 0; i < 13; i++) {
      const x = cx + (rnd() - 0.5) * 4
      const z = cz + (rnd() - 0.5) * 3
      const h = 6 + rnd() * 3
      const tilt = [(rnd() - 0.5) * 0.12, 0, (rnd() - 0.5) * 0.12]
      B.add(new THREE.CylinderGeometry(0.11, 0.13, h, 6), M.bamboo, { p: [x, h / 2, z], r: tilt })
      for (let k = 0; k < 3; k++) {
        B.add(new THREE.ConeGeometry(0.35, 1.3, 4), M.leaf, { p: [x + (rnd() - 0.5) * 1.2, h * (0.65 + k * 0.12), z + (rnd() - 0.5) * 1.2], r: [rnd() * 1.4, rnd() * 3, rnd() * 1.4] })
      }
    }
  }
  bamboo(-6, -17)
  bamboo(4.5, -17.5)

  // Tiang latihan makiwara
  for (const [x, z] of [[17, -1.5], [18.8, 0.6], [16.2, 1.4]]) {
    B.add(box(0.36, 3.0, 0.36), M.wood, { p: [x, 1.5, z] })
    B.add(new THREE.CylinderGeometry(0.32, 0.32, 1.0, 10), M.straw, { p: [x, 2.4, z] })
    B.add(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), M.woodTrim, { p: [x, 2.0, z], cast: false })
    B.add(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), M.woodTrim, { p: [x, 2.8, z], cast: false })
  }

  // Rumput tambahan dan bunga kecil (hindari area bangunan)
  const blocked = [
    [-11.5, 11.5, -14, 6], // dojo + fondasi + tangga
    [-2.2, 2.2, 6, 22], // jalan
    [7.5, 16.5, 5.5, 12.5], // taman batu
    [-15.6, -6.2, 5.6, 12.4], // kolam
    [-16, -10, -13, -7], // menara lonceng
    [10, 17, -14, -7] // pagoda
  ]
  const free = (x, z) => !blocked.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)
  for (let i = 0; i < 260; i++) {
    const a = rnd() * Math.PI * 2
    const rr = Math.sqrt(rnd()) * (islandR(a) - 1.2)
    const x = Math.cos(a) * rr
    const z = Math.sin(a) * rr
    if (!free(x, z)) continue
    if (i % 3 === 0) {
      const fm = [M.flowerW, M.flowerY, M.flowerP][i % 9 === 0 ? 1 : i % 2 ? 0 : 2]
      B.add(new THREE.SphereGeometry(0.14, 6, 4), fm, { p: [x, 0.42, z], cast: false })
    } else {
      B.add(new THREE.ConeGeometry(0.18, 0.55, 4), M.grassDark, { p: [x, 0.55, z], r: [0, rnd() * 3, 0], cast: false })
    }
  }

  B.build(island)

  // Batu-batu kecil melayang mengorbit pulau
  const orbit = new THREE.Group()
  {
    const ob = new Builder()
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + rnd() * 0.4
      const r = 30 + rnd() * 9
      const y = -8 + rnd() * 12
      const s = 0.7 + rnd() * 1.6
      ob.add(new THREE.DodecahedronGeometry(s, 0), i % 2 ? M.rock : M.rockDark, { p: [Math.cos(a) * r, y, Math.sin(a) * r], r: [rnd(), rnd(), rnd()], s: [1, 0.75, 1], cast: false })
      ob.add(new THREE.SphereGeometry(s * 0.7, 8, 6), M.moss, { p: [Math.cos(a) * r, y + s * 0.55, Math.sin(a) * r], s: [1, 0.3, 1], cast: false })
    }
    ob.build(orbit)
  }
  island.add(orbit)

  // Kelopak sakura berjatuhan
  const PETALS = mobile ? 140 : 260
  const petalPos = new Float32Array(PETALS * 3)
  const petalVel = new Float32Array(PETALS * 2)
  for (let i = 0; i < PETALS; i++) {
    petalPos[i * 3] = (rnd() - 0.5) * 56
    petalPos[i * 3 + 1] = rnd() * 22 - 2
    petalPos[i * 3 + 2] = (rnd() - 0.5) * 56
    petalVel[i * 2] = 0.6 + rnd() * 0.8
    petalVel[i * 2 + 1] = rnd() * 6
  }
  const petalGeo = new THREE.BufferGeometry()
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3))
  const petalMat = new THREE.PointsMaterial({ map: tex.petal, size: 0.55, transparent: true, depthWrite: false, alphaTest: 0.2 })
  petalMat.userData.outlineParameters = { visible: false }
  const petals = new THREE.Points(petalGeo, petalMat)
  island.add(petals)

  // ================= AWAN & GUNUNG =================
  const puffGeo = new THREE.SphereGeometry(1, 12, 8)
  const puffFar = new THREE.SphereGeometry(1, 10, 6)
  const cloudCluster = (list, cx, cy, cz, sc, count, spread = 1, geo = puffGeo) => {
    for (let k = 0; k < count; k++) {
      const a = rnd() * Math.PI * 2
      const d = rnd() * sc * 1.2 * spread
      const r = sc * (0.55 + rnd() * 0.55) * (k === 0 ? 1.3 : 1)
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(cx + Math.cos(a) * d, cy + r * 0.25 + rnd() * sc * 0.2, cz + Math.sin(a) * d * 0.7),
        new THREE.Quaternion(),
        new THREE.Vector3(r * 1.15, r * 0.72, r)
      )
      const g = geo.clone().applyMatrix4(m)
      g.deleteAttribute('uv')
      list.push(g)
    }
  }
  // awan di ketinggian sekitar pulau (dilewati kamera saat menukik)
  const nearClouds = new THREE.Group()
  {
    const list = []
    const spots = [[-40, 4, 6, 5, 7], [42, -2, -6, 5, 7], [-36, -6, -20, 5, 6], [40, 8, 18, 4, 6], [-30, 14, 30, 4, 5], [30, -8, -30, 5, 6], [-62, 40, -10, 6, 7], [64, 34, 20, 6, 7], [10, 46, -58, 6, 6], [-20, 30, 60, 5, 6]]
    for (const [x, y, z, s, n] of spots) cloudCluster(list, x, y, z, s, n)
    const mesh = new THREE.Mesh(mergeGeometries(list, false), M.cloud)
    nearClouds.add(mesh)
    list.forEach((g) => g.dispose())
  }
  scene.add(nearClouds)

  // lautan awan jauh di bawah
  const seaClouds = new THREE.Group()
  {
    const list = []
    const clusters = mobile ? 300 : 420
    for (let i = 0; i < clusters; i++) {
      const a = rnd() * Math.PI * 2
      const r = 10 + Math.sqrt(rnd()) * 430
      const s = 5 + rnd() * 6
      cloudCluster(list, Math.cos(a) * r, -118 + rnd() * 8, Math.sin(a) * r, s, 3 + Math.floor(rnd() * 3), 1.5, puffFar)
    }
    const mesh = new THREE.Mesh(mergeGeometries(list, false), M.cloudFar)
    seaClouds.add(mesh)
    list.forEach((g) => g.dispose())
  }
  scene.add(seaClouds)

  // ================= KAMERA & LOOP =================
  const keys = mobile ? KEYS.mobile : KEYS.desktop
  let target = 0
  let cam = sampleKeys(keys, 0)
  let width = 1
  let height = 1
  let active = true
  let raf = 0
  let last = performance.now()
  let clock = 0
  let firstFrame = null
  let needsRender = true
  const T = new THREE.Vector3()

  const applyCamera = () => {
    const pol = cam.pol * DEG
    const az = (cam.az + (reduce ? 0 : Math.sin(clock * 0.12) * 2.5 * (1 - clamp01(target * 3)))) * DEG
    T.set(0, cam.ty, cam.tz)
    camera.position.set(T.x + cam.r * Math.sin(pol) * Math.sin(az), T.y + cam.r * Math.cos(pol), T.z + cam.r * Math.sin(pol) * Math.cos(az))
    camera.up.set(0, 1, 0)
    camera.lookAt(T)
    camera.fov = cam.fov
    camera.setViewOffset(width, height, cam.ox * width, cam.oy * height, width, height)
    camera.updateProjectionMatrix()
    sky.position.copy(camera.position)
    // kabut: kebiruan saat melihat ke bawah, pucat saat melihat cakrawala
    const f = smooth(clamp01((cam.pol - 20) / 55))
    scene.fog.color.copy(fogNear).lerp(fogFar, f)
    skyMat.uniforms.bottom.value.copy(scene.fog.color).convertLinearToSRGB()
  }

  const effect = new OutlineEffect(renderer, { defaultThickness: 0.0048, defaultColor: INK, defaultAlpha: 1, defaultKeepAlive: true })

  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (!active) return
    clock += dt
    const goal = sampleKeys(keys, target)
    let moving = false
    const k = reduce ? 1 : 1 - Math.exp(-dt * 4.5)
    for (const fKey of CAM_FIELDS) {
      const d = goal[fKey] - cam[fKey]
      if (Math.abs(d) > 0.001) moving = true
      cam[fKey] += d * k
    }
    if (!reduce) {
      island.position.y = Math.sin(clock * 0.6) * 0.45
      orbit.rotation.y += dt * 0.05
      nearClouds.rotation.y += dt * 0.008
      seaClouds.rotation.y += dt * 0.0025
      tex.fall.offset.y += dt * 1.1
      tex.water.offset.x += dt * 0.03
      flags.forEach((f) => {
        f.pivot.rotation.y = Math.sin(clock * 1.5 + f.phase) * 0.18
      })
      kois.forEach((ko) => {
        const a = clock * ko.speed + ko.phase
        ko.g.position.set(px + Math.cos(a) * prx * ko.r, 0.36, pz + Math.sin(a) * prz * ko.r)
        ko.g.rotation.y = -a - Math.PI / 2
      })
      for (let i = 0; i < PETALS; i++) {
        const iy = i * 3 + 1
        petalPos[iy] -= petalVel[i * 2] * dt
        petalPos[i * 3] += Math.sin(clock * 0.9 + petalVel[i * 2 + 1]) * dt * 0.8
        petalPos[i * 3 + 2] += dt * 0.35
        if (petalPos[iy] < -2) {
          petalPos[iy] = 20
          petalPos[i * 3] = (rnd() - 0.5) * 56
          petalPos[i * 3 + 2] = (rnd() - 0.5) * 56
        }
      }
      petalGeo.attributes.position.needsUpdate = true
      needsRender = true
    } else {
      kois.forEach((ko) => {
        const a = ko.phase
        ko.g.position.set(px + Math.cos(a) * prx * ko.r, 0.36, pz + Math.sin(a) * prz * ko.r)
        ko.g.rotation.y = -a - Math.PI / 2
      })
    }
    if (moving) needsRender = true
    if (!needsRender) return
    needsRender = false
    applyCamera()
    effect.render(scene, camera)
    if (firstFrame) { firstFrame(); firstFrame = null }
  }

  const api = {
    setProgress(p) {
      target = clamp01(p)
      needsRender = true
    },
    resize(w, h) {
      width = Math.max(1, Math.round(w))
      height = Math.max(1, Math.round(h))
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      needsRender = true
    },
    setActive(v) {
      active = v
      if (v) { last = performance.now(); needsRender = true }
    },
    onFirstFrame(cb) { firstFrame = cb },
    // untuk pengujian: lompat langsung ke posisi kamera tanpa peredam
    jump(p) {
      target = clamp01(p)
      cam = sampleKeys(keys, target)
      needsRender = true
    },
    dispose() {
      cancelAnimationFrame(raf)
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
      })
      mats.forEach((m) => m.dispose())
      Object.values(tex).forEach((t) => t.dispose())
      skyMat.dispose()
      fallMat.dispose()
      petalMat.dispose()
      renderer.dispose()
    }
  }
  raf = requestAnimationFrame(tick)
  return api
}
