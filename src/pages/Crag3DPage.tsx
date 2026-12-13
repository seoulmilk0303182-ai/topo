import { useTitle } from '../lib/useTitle'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { useCrag } from '../lib/store'
import { dedupeSectors } from '../lib/dedupe'
import { VIEWS_3D, type Face3D, type Rock3D } from '../lib/faces3d'
import { gradeColor } from '../lib/grades'
import type { Route, Sector } from '../types'

/**
 * 실제 지형(공개 DEM) 위에 바위를 세우고, 면마다 정리한 개념도의 루트 선을 바위 표면에 감싸 붙인다.
 * - 주변 산줄기·봉우리(백운대·만경대 등)는 DEM 그대로 (30m 격자)
 * - 30m 격자로는 인수봉 같은 뾰족한 바위가 뭉개지므로, 바위는 실제 정상 높이까지 따로 세운다.
 *   방위별 기슭 높이는 DEM 에서 읽고, 모양(동면이 가파르고 서면은 슬랩, 귀바위 돌출)은 근사
 * 좌표: 1 단위 = 100m, x 동쪽 · z 남쪽 · y 위 (해발 BASE 를 0 으로)
 */
const D2R = Math.PI / 180
const U = 100
const BASE = 400

interface Terrain {
  rows: number
  cols: number
  x0: number
  z0: number
  dx: number
  dz: number
  h: ArrayLike<number>
  summit: [number, number]
  /** 고해상도 지형: 높이×10 을 Uint16(LE) 로 담은 base64 */
  hb64?: string
  /** 산길·도로 (x 동쪽, z 남쪽 m) */
  trails?: { k: string; p: [number, number][] }[]
  /** 위성영상으로 나눈 바위(255)·숲(0) — 지형과 같은 원점·범위, 격자 d m */
  rock?: { rows: number; cols: number; d: number; b64?: string; v?: Float32Array }
  rockSource?: string
}

/** 격자가 촘촘하면(10m 이하) 바위를 따로 세우지 않고 지형 그대로 쓴다 */
const isHires = (t: Terrain) => t.dx <= 10

function decodeTerrain(t: Terrain): Terrain {
  if (!t.hb64) return t
  const bin = atob(t.hb64)
  const u8 = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i)
  const dv = new DataView(u8.buffer)
  const h = new Float32Array(u8.length / 2)
  for (let i = 0; i < h.length; i++) h[i] = dv.getUint16(i * 2, true) / 10
  let rock = t.rock
  if (rock?.b64) {
    const rb = atob(rock.b64)
    const v = new Float32Array(rb.length)
    for (let i = 0; i < rb.length; i++) v[i] = rb.charCodeAt(i) / 255
    rock = { ...rock, b64: undefined, v }
  }
  return { ...t, h, hb64: undefined, rock }
}

/** 위성영상 바위 정도 0(숲)~1(맨바위). 자료가 없으면 -1 */
function rockAt(t: Terrain, x: number, z: number) {
  const r = t.rock
  if (!r?.v) return -1
  const c = Math.min(r.cols - 1.001, Math.max(0, (x - t.x0) / r.d))
  const q = Math.min(r.rows - 1.001, Math.max(0, (z - t.z0) / r.d))
  const i = Math.floor(q)
  const j = Math.floor(c)
  const fr = q - i
  const fc = c - j
  const g = (a: number, b: number) => r.v![a * r.cols + b]
  return g(i, j) * (1 - fr) * (1 - fc) + g(i + 1, j) * fr * (1 - fc) + g(i, j + 1) * (1 - fr) * fc + g(i + 1, j + 1) * fr * fc
}

/** 결정적 난수 (같은 칸이면 같은 값) */
const hash2 = (i: number, j: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** 바위 정도: 임상도·위성영상으로 정한 값 + 아주 가파른 곳(위에서 찍은 영상엔 수직벽이 거의 안 보임) */
function rockiness(t: Terrain, x: number, z: number, slope: number) {
  const sat = rockAt(t, x, z)
  const steep = Math.min(1, Math.max(0, (slope - 48) / 14))
  if (sat < 0) return -1
  return Math.max(sat, steep)
}

const angDiff = (a: number, b: number) => ((a - b + 540) % 360) - 180

function demAt(t: Terrain, x: number, z: number) {
  const c = Math.min(t.cols - 1.001, Math.max(0, (x - t.x0) / t.dx))
  const r = Math.min(t.rows - 1.001, Math.max(0, (z - t.z0) / t.dz))
  const i = Math.floor(r)
  const j = Math.floor(c)
  const fr = r - i
  const fc = c - j
  const g = (a: number, b: number) => t.h[a * t.cols + b]
  return g(i, j) * (1 - fr) * (1 - fc) + g(i + 1, j) * fr * (1 - fc) + g(i, j + 1) * (1 - fr) * fc + g(i + 1, j + 1) * fr * fc
}

/** 지형 원점에서 본 위도·경도의 x(동쪽)·z(남쪽) m */
function localXZ(t: Terrain, lat: number, lng: number): [number, number] {
  const [lat0, lng0] = t.summit
  return [(lng - lng0) * 111320 * Math.cos(lat0 * D2R), -(lat - lat0) * 111320]
}

/** 바위 모델: 방위별 기슭 높이(DEM)와 모양. 바위 정상(ox, oz)을 중심으로 방위를 잰다 */
function makeRock(terrain: Terrain, v: Rock3D) {
  const [ox, oz] = v.at ? localXZ(terrain, ...v.at) : [0, 0]
  // 이 바위 정상을 원점으로 옮긴 지형 읽기
  const t = { ...terrain, x0: terrain.x0 - ox, z0: terrain.z0 - oz }
  const S = v.summit
  const sh = v.shape
  const shape = (az: number) => 1 + sh.elong * Math.cos(2 * (az - sh.axis) * D2R) + 0.05 * Math.cos((az - 210) * D2R)
  const hires = isHires(t)
  // 30m 격자는 벽 아래를 높게 뭉개므로, 기슭보다 조금 바깥 링에서 읽고 조금 낮춘다.
  // 고해상도 지형은 정상에서 그 방위로 나가며 경사가 32° 아래로 처음 누그러지는 곳을 벽 밑동으로 본다
  // 면마다 밑동 해발을 준 바위: 방위 사이는 가까운 면일수록 크게 섞고, 그 높이까지 내려가는 곳을 기슭으로
  const ctl = Object.values(v.faces).flatMap((f) => (f.foot != null ? [[f.az, f.foot] as const] : []))
  const footAt = (az: number): [number, number] => {
    const sx = Math.sin(az * D2R)
    const sz = -Math.cos(az * D2R)
    if (ctl.length) {
      let ws = 0
      let sum = 0
      for (const [a, e] of ctl) {
        const w = 1 / (Math.abs(angDiff(az, a)) + 5) ** 2
        ws += w
        sum += w * e
      }
      const fe = sum / ws
      for (let r = 5; r < 1500; r += 1) if (demAt(t, r * sx, r * sz) <= fe) return [fe, r]
      return [fe, v.footR]
    }
    const d0 = v.footR * shape(az) * 1.1
    if (!hires) return [demAt(t, d0 * sx, d0 * sz) - 15, d0]
    const lim = Math.tan(32 * D2R)
    for (let r = 12; r < d0 * 2; r += 1) {
      const a = demAt(t, r * sx, r * sz)
      if ((a - demAt(t, (r + 6) * sx, (r + 6) * sz)) / 6 < lim) return [a, r]
    }
    return [demAt(t, d0 * sx, d0 * sz), d0]
  }
  const raw = Array.from({ length: 360 }, (_, az) => footAt(az))
  const smooth = (k: 0 | 1) =>
    raw.map((_, az) => {
      let s = 0
      for (let q = -8; q <= 8; q++) s += raw[(az + q + 360) % 360][k]
      return s / 17
    })
  const foot = smooth(0)
  const footRad = smooth(1)
  const F = (az: number) => foot[Math.round(((az % 360) + 360) % 360) % 360]
  const Rf = (az: number) => v.footR * shape(az)
  const steep = (az: number) => 1.7 + 1.4 * Math.max(0, Math.cos((az - sh.steepAz) * D2R)) + 0.6 * Math.max(0, Math.cos((az - sh.steepAz - 105) * D2R))
  // 바위 표면 요철: 여러 주기의 물결을 겹친 결정적 노이즈 (같은 입력이면 같은 모양)
  const bumpy = (az: number, h: number) => {
    const a = az * D2R
    return (
      0.022 * Math.sin(a * 7 + h * 9.1) * Math.cos(h * 13 - a * 3) +
      0.012 * Math.sin(a * 19 + h * 23 + 1.7) +
      0.007 * Math.sin(a * 41 - h * 37 + 0.4) * Math.cos(a * 11 + h * 29)
    )
  }
  /** h: 0 기슭 ~ 1 정상 (음수는 땅속) → 정상에서의 수평 거리(m) */
  const radius = (az: number, h: number) => {
    let r = h < 0 ? Rf(az) * (1 - h * 0.5) : Rf(az) * Math.pow(Math.max(0, 1 - Math.pow(h, steep(az))), 0.48)
    if (sh.bump) {
      const da = angDiff(az, sh.bump[0]) / 9
      const dh = (h - sh.bump[1]) / 0.06
      r += sh.bump[2] * Rf(az) * Math.exp(-(da * da + dh * dh))
    }
    r *= 1 + (0.012 * Math.sin(az * D2R * 15) + bumpy(az, h)) * (1 - Math.min(1, Math.abs(h)) ** 3)
    return r
  }
  const elev = (az: number, h: number) => F(az) + h * (S - F(az))
  // 고해상도 지형: 정상에서 그 방위로 걸어 나가며 그 높이 아래로 처음 내려가는 곳이 벽면
  // (바깥에서 들어오면 남쪽의 더 높은 백운대 쪽 땅에 먼저 닿는다)
  const demRadius = (az: number, h: number) => {
    const e = elev(az, h)
    const sx = Math.sin(az * D2R)
    const sz = -Math.cos(az * D2R)
    const max = footRad[Math.round(((az % 360) + 360) % 360) % 360] * 1.15
    for (let r = 0; r < max; r += 0.5) if (demAt(t, r * sx, r * sz) < e) return Math.max(0, r - 0.25)
    return max
  }
  const point = (az: number, h: number, liftM = 0) => {
    const r = (hires ? demRadius(az, h) : radius(az, h)) + liftM
    const y = hires ? Math.max(elev(az, h), demAt(t, r * Math.sin(az * D2R), -r * Math.cos(az * D2R))) + liftM * 0.6 : elev(az, h)
    return new THREE.Vector3((ox + r * Math.sin(az * D2R)) / U, (y - BASE) / U, (oz - r * Math.cos(az * D2R)) / U)
  }
  return { F, Rf, radius, elev, point, hires, ox, oz, def: v }
}
type Rock = ReturnType<typeof makeRock>

function rockGeometry(rock: Rock) {
  const A = 240
  const H = 120
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= H; j++) {
    const h = Math.min(-0.25 + (j / H) * 1.25, 0.9995)
    for (let i = 0; i <= A; i++) {
      const az = (i / A) * 360
      const p = rock.point(az, h)
      pos.push(p.x, p.y, p.z)
      // 화강암 바탕 + 세로 물때 줄무늬, 아래쪽은 이끼로 조금 어둡게
      const hh = Math.max(0, h)
      const n = 0.025 * Math.sin(az * 0.7) * Math.cos(hh * 23)
      const streak = Math.max(0, Math.sin(az * D2R * 23 + Math.sin(az * D2R * 7) * 2) * Math.sin(az * D2R * 11 + 1.3)) ** 3
      const wet = 0.16 * streak * Math.sin(Math.PI * Math.min(1, hh * 1.15)) + 0.08 * (1 - hh) ** 3
      col.push(0.78 + n - wet, 0.75 + n - wet * 0.95, 0.7 + n - wet * 0.85)
    }
  }
  for (let j = 0; j < H; j++)
    for (let i = 0; i < A; i++) {
      const a = j * (A + 1) + i
      const b = a + A + 1
      idx.push(a, b, a + 1, a + 1, b, b + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/** DEM 지형. 바위 자리는 기슭 높이 아래로 눌러 바위가 땅에서 솟게 한다 */
function terrainGeometry(t: Terrain, rocks: Rock[]) {
  const hires = isHires(t)
  const K = hires ? 1 : 3 // 격자 보간 배수
  const R = (t.rows - 1) * K + 1
  const C = (t.cols - 1) * K + 1
  const pos = new Float32Array(R * C * 3)
  const hs = new Float32Array(R * C)
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++) {
      const x = t.x0 + (j / K) * t.dx
      const z = t.z0 + (i / K) * t.dz
      let e = demAt(t, x, z)
      if (!hires)
        for (const rock of rocks) {
          const d = Math.hypot(x - rock.ox, z - rock.oz)
          const az = (Math.atan2(x - rock.ox, -(z - rock.oz)) / D2R + 360) % 360
          const rf = rock.Rf(az)
          if (d < rf * 1.3) e = Math.min(e, rock.F(az) - 3 + Math.max(0, d - rf) * 0.8)
        }
      hs[i * C + j] = e
      pos.set([x / U, (e - BASE) / U, z / U], (i * C + j) * 3)
    }
  const col = new Float32Array(R * C * 3)
  const c = new THREE.Color()
  const forest = new THREE.Color('#7d9268')
  const forestHi = new THREE.Color('#9aab84')
  const granite = new THREE.Color('#d3cdc2')
  const forestDeep = new THREE.Color('#3e5a30')
  for (let i = 0; i < R; i++)
    for (let j = 0; j < C; j++) {
      const k = i * C + j
      const gx = (hs[i * C + Math.min(C - 1, j + 1)] - hs[i * C + Math.max(0, j - 1)]) / ((2 * t.dx) / K)
      const gz = (hs[Math.min(R - 1, i + 1) * C + j] - hs[Math.max(0, i - 1) * C + j]) / ((2 * t.dz) / K)
      const slope = Math.atan(Math.hypot(gx, gz)) / D2R
      const e = hs[k]
      c.copy(forest).lerp(forestHi, Math.min(1, Math.max(0, (e - 350) / 400)))
      // 가파른 곳·높은 능선은 바위가 드러나게
      const x = t.x0 + (j / K) * t.dx
      const z = t.z0 + (i / K) * t.dz
      const sat = hires ? rockiness(t, x, z, slope) : -1
      if (sat >= 0) {
        // 숲: 짙은 초록에 얼룩, 바위: 화강암 회백색에 물때 줄무늬
        const n = hash2(i, j)
        c.copy(forestDeep).lerp(forest, 0.35 + 0.4 * n)
        c.lerp(granite, sat)
        if (sat > 0.4) c.offsetHSL(0, 0, 0.04 * Math.sin(j * 1.7 + i * 0.3) * Math.cos(i * 0.9 - j * 0.4) - 0.03 * n)
      } else {
        const rk = hires
          ? Math.min(1, Math.max(0, (slope - 34) / 14)) * Math.min(1, Math.max(0, (e - 420) / 120))
          : Math.min(1, Math.max(0, (slope - 28) / 14)) * Math.min(1, Math.max(0, (e - 450) / 150))
        c.lerp(granite, rk)
      }
      col.set([c.r, c.g, c.b], k * 3)
    }
  const idx: number[] = []
  for (let i = 0; i < R - 1; i++)
    for (let j = 0; j < C - 1; j++) {
      const a = i * C + j
      idx.push(a, a + C, a + 1, a + 1, a + C, a + C + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// 이름표는 거리와 상관없이 화면에서 같은 크기 (size: 화면 높이 대비)
function labelSprite(text: string, size = 0.04) {
  const cv = document.createElement('canvas')
  const ctx = cv.getContext('2d')!
  ctx.font = 'bold 44px system-ui, sans-serif'
  const w = Math.ceil(ctx.measureText(text).width) + 36
  cv.width = w
  cv.height = 68
  ctx.font = 'bold 44px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(28,25,23,0.78)'
  ctx.beginPath()
  ctx.roundRect(0, 0, w, 68, 34)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 18, 36)
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, sizeAttenuation: false }))
  s.scale.set((w / 68) * size, size, 1)
  s.renderOrder = 10
  return s
}

interface Placed {
  route: Route
  sector: Sector
  face: Face3D
  /** 몇 번째 바위 */
  ri: number
}

/** 면 단추: 같은 바위의 같은 이름표끼리 묶는다 */
const faceKey = (ri: number, f: Face3D) => `${ri}:${f.label}`

const faceAzH = (f: Face3D, u: number, y: number): [number, number] => [f.az + (0.5 - u) * f.w, f.h0 + (1 - y) * (f.h1 - f.h0)]

export default function Crag3DPage() {
  const { id = '' } = useParams()
  const { crag, loading } = useCrag(id)
  useTitle(crag ? `${crag.name} 3D` : null)
  const view = VIEWS_3D[id]
  const placed = useMemo(() => {
    if (!crag || !view) return [] as Placed[]
    const { sectors } = dedupeSectors(crag.sectors)
    const out: Placed[] = []
    for (const s of sectors) {
      const ri = view.rocks.findIndex((k) => k.faces[s.id])
      if (ri < 0 || !s.topo) continue
      const f = view.rocks[ri].faces[s.id]
      for (const r of s.routes) if (s.topo.lines.some((l) => l.routeId === r.id)) out.push({ route: r, sector: s, face: f, ri })
    }
    return out
  }, [crag, view])

  /** 면 단추 (같은 바위·같은 이름표는 하나로). 바위가 여럿이면 바위 이름을 붙인다 */
  const faceBtns = useMemo(() => {
    if (!view) return []
    const out: { key: string; ri: number; f: Face3D; label: string }[] = []
    view.rocks.forEach((r, ri) => {
      for (const f of Object.values(r.faces)) {
        const key = faceKey(ri, f)
        if (out.some((b) => b.key === key)) continue
        out.push({ key, ri, f, label: view.rocks.length > 1 ? `${r.name} ${f.label}` : f.label })
      }
    })
    return out
  }, [view])

  const box = useRef<HTMLDivElement>(null)
  const api = useRef<{ look: (ri: number, az: number) => void; select: (id: string | null) => void } | null>(null)
  const [sel, setSel] = useState<Placed | null>(null)
  const [face, setFace] = useState<string | null>(null)
  const [params] = useSearchParams()
  const compass = useRef<HTMLDivElement>(null)
  const [terrain, setTerrain] = useState<Terrain | null>(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    if (!view) return
    fetch(view.terrain)
      .then((r) => r.json())
      .then((t: Terrain) => setTerrain(decodeTerrain(t)))
      .catch(() => setErr(true))
  }, [view])

  useEffect(() => {
    if (!box.current || !crag || !view || !terrain) return
    const el = box.current
    const rocks = view.rocks.map((r) => makeRock(terrain, r))
    const hires = isHires(terrain)
    const scene = new THREE.Scene()
    // 하늘: 위는 짙은 파랑, 지평선 쪽은 옅게 (안개 색과 이어지게)
    const sky = document.createElement('canvas')
    sky.width = 2
    sky.height = 256
    const sg = sky.getContext('2d')!
    const grad = sg.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#3f7fc4')
    grad.addColorStop(0.55, '#9cc4e8')
    grad.addColorStop(1, '#dfe9f1')
    sg.fillStyle = grad
    sg.fillRect(0, 0, 2, 256)
    const skyTex = new THREE.CanvasTexture(sky)
    skyTex.colorSpace = THREE.SRGBColorSpace
    scene.background = skyTex
    scene.fog = new THREE.Fog('#d6e4ef', 9, 26)
    const cam = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.05, 80)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setSize(el.clientWidth, el.clientHeight)
    el.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight('#ffffff', '#6f7d63', 1.25))
    const sun = new THREE.DirectionalLight('#fff4e2', 2.4)
    sun.position.set(6, 8, 4) // 남동쪽 위에서 — 바위 그림자가 서북쪽 비탈에 진다
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 })
    sun.shadow.bias = -0.0008
    sun.shadow.normalBias = 0.02
    scene.add(sun)

    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })
    const rockMeshes = hires
      ? []
      : rocks.map((rock) => {
          const m = new THREE.Mesh(rockGeometry(rock), rockMat)
          m.castShadow = true
          m.receiveShadow = true
          scene.add(m)
          return m
        })
    const ground = new THREE.Mesh(terrainGeometry(terrain, rocks), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))
    ground.receiveShadow = true
    ground.castShadow = hires
    scene.add(ground)

    // 숲에 작은 나무 (위성영상으로 숲인 곳, 정상 둘레 700m 안)
    if (hires && terrain.rock?.v) {
      const SP = 10
      const R0 = 700
      const mats: THREE.Matrix4[] = []
      const cols: THREE.Color[] = []
      const m4 = new THREE.Matrix4()
      const q = new THREE.Quaternion()
      for (let i = -R0 / SP; i <= R0 / SP; i++)
        for (let j = -R0 / SP; j <= R0 / SP; j++) {
          const x = j * SP + (hash2(i, j) - 0.5) * SP * 0.9
          const z = i * SP + (hash2(j, i) - 0.5) * SP * 0.9
          if (x * x + z * z > R0 * R0) continue
          const e = demAt(terrain, x, z)
          const sl = Math.atan(Math.hypot(demAt(terrain, x + 3, z) - demAt(terrain, x - 3, z), demAt(terrain, x, z + 3) - demAt(terrain, x, z - 3)) / 6) / D2R
          // 숲은 빽빽이, 나무가 드문드문 선 바위 지역(0.5~0.7)은 듬성듬성
          const rk = rockiness(terrain, x, z, sl)
          const keep = rk < 0.2 ? 0.75 : rk < 0.7 && rk > 0.45 ? 0.22 : 0
          if (sl > 42 || hash2(i + 7, j - 3) >= keep) continue
          const hgt = 7 + hash2(i - 5, j + 9) * 6
          m4.compose(new THREE.Vector3(x / U, (e + hgt * 0.42 - BASE) / U, z / U), q, new THREE.Vector3(hgt / U, hgt / U, hgt / U))
          mats.push(m4.clone())
          cols.push(new THREE.Color().setHSL(0.27 + hash2(i, j + 1) * 0.06, 0.38, 0.22 + hash2(i + 2, j) * 0.1))
        }
      const cone = new THREE.ConeGeometry(0.28, 1, 5)
      const trees = new THREE.InstancedMesh(cone, new THREE.MeshStandardMaterial({ roughness: 1 }), mats.length)
      mats.forEach((mm, k) => (trees.setMatrixAt(k, mm), trees.setColorAt(k, cols[k])))
      trees.instanceMatrix.needsUpdate = true
      if (trees.instanceColor) trees.instanceColor.needsUpdate = true
      trees.receiveShadow = true
      scene.add(trees)
    }

    // 산길·도로: 지형 위에 흰 선
    if (terrain.trails?.length) {
      const trailMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })
      const lim = Math.min(-terrain.x0, -terrain.z0) - 5
      for (const tr of terrain.trails) {
        const pts: THREE.Vector3[] = []
        for (let k = 0; k < tr.p.length - 1; k++) {
          const [ax, az] = tr.p[k]
          const [bx, bz] = tr.p[k + 1]
          const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4))
          for (let q = 0; q < n; q++) {
            const x = ax + ((bx - ax) * q) / n
            const z = az + ((bz - az) * q) / n
            if (Math.abs(x) < lim && Math.abs(z) < lim) pts.push(new THREE.Vector3(x / U, (demAt(terrain, x, z) + 1.2 - BASE) / U, z / U))
          }
        }
        if (pts.length < 2) continue
        const curve = new THREE.CatmullRomCurve3(pts)
        scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 2, 0.004, 4), trailMat))
      }
    }

    // 이름표: 면, 주변 봉우리
    rocks.forEach((rock) => {
      const seen = new Set<string>()
      for (const f of Object.values(rock.def.faces)) {
        if (seen.has(f.label)) continue
        seen.add(f.label)
        const sp = labelSprite(f.label, 0.032)
        sp.position.copy(rock.point(f.az, 0.16, 70))
        scene.add(sp)
      }
      const top = labelSprite(`${view.rocks.length > 1 ? rock.def.name : crag.name} ${rock.def.summit}m`, 0.04)
      top.position.set(rock.ox / U, (rock.def.summit + 45 - BASE) / U, rock.oz / U)
      scene.add(top)
    })
    for (const [name, lat, lng, ele] of view.peaks) {
      const [x, z] = localXZ(terrain, lat, lng)
      const sp = labelSprite(name, 0.036)
      sp.position.set(x / U, (Math.max(ele, demAt(terrain, x, z)) + 40 - BASE) / U, z / U)
      scene.add(sp)
    }

    // 루트 선
    const pickables: THREE.Mesh[] = []
    const visuals = new Map<string, THREE.Mesh>()
    const dots = new THREE.MeshBasicMaterial({ color: '#ffffff' })
    const dotGeo = new THREE.SphereGeometry(0.011, 8, 6)
    const routePts = (p: Placed) => {
      const line = p.sector.topo!.lines.find((l) => l.routeId === p.route.id)!
      return { line, pts: line.points.map(([u, y]) => rocks[p.ri].point(...faceAzH(p.face, u, y), 1.2)) }
    }
    for (const p of placed) {
      const { line, pts } = routePts(p)
      if (pts.length < 2) continue
      const curve = new THREE.CatmullRomCurve3(pts)
      const segs = Math.max(16, pts.length * 8)
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(gradeColor(p.route.grade)), transparent: true, opacity: 1 })
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.0075, 6), mat)
      scene.add(tube)
      visuals.set(p.route.id, tube)
      const pick = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.03, 5), new THREE.MeshBasicMaterial({ visible: false }))
      pick.userData.id = p.route.id
      scene.add(pick)
      pickables.push(pick)
      for (const b of line.belays ?? []) {
        const d = new THREE.Mesh(dotGeo, dots)
        d.position.copy(rocks[p.ri].point(...faceAzH(p.face, line.points[b][0], line.points[b][1]), 1.5))
        tube.add(d)
      }
    }

    // 바위들의 가운데 (바위마다 중간 높이)
    const mids = rocks.map((r) => new THREE.Vector3(r.ox / U, (r.elev(90, 0.45) - BASE) / U, r.oz / U))
    const mid = mids.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(mids.length)
    const spread = Math.max(0, ...mids.map((m) => Math.hypot(m.x - mid.x, m.z - mid.z)))
    const controls = new OrbitControls(cam, renderer.domElement)
    controls.target.copy(mid)
    controls.enableDamping = true
    controls.minDistance = 0.8
    controls.maxDistance = 20
    controls.maxPolarAngle = 86 * D2R
    const camAt = (c: THREE.Vector3, az: number, dist: number, up: number) =>
      new THREE.Vector3(c.x + dist * Math.sin(az * D2R), c.y + up, c.z - dist * Math.cos(az * D2R))
    cam.position.copy(camAt(mid, view.startAz ?? 100, 6.5 + spread * 1.6, 2.2 + spread * 0.5))
    controls.update()

    let anim: { from: THREE.Vector3; to: THREE.Vector3; t: number; tf: THREE.Vector3; tt: THREE.Vector3 } | null = null
    const flyTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
      anim = { from: cam.position.clone(), to: pos, t: 0, tf: controls.target.clone(), tt: target }
    }
    const look = (ri: number, az: number) => flyTo(camAt(mids[ri], az, 4.2, 2.0), mids[ri].clone())
    const select = (rid: string | null) => {
      for (const [k, tb] of visuals) {
        ;(tb.material as THREE.MeshBasicMaterial).opacity = !rid || k === rid ? 1 : 0.28
        tb.renderOrder = k === rid ? 5 : 0
      }
      const p = placed.find((x) => x.route.id === rid)
      if (!p) return
      // 그 루트의 가운데를 정면에서 보도록
      const line = p.sector.topo!.lines.find((l) => l.routeId === rid)!
      const m = line.points[Math.floor(line.points.length / 2)]
      const [az, h] = faceAzH(p.face, m[0], m[1])
      const target = rocks[p.ri].point(az, h)
      const out = new THREE.Vector3(Math.sin(az * D2R), 0.3, -Math.cos(az * D2R)).normalize()
      flyTo(target.clone().add(out.multiplyScalar(2.6)), target)
    }
    api.current = { look, select }
    // 개념도의 '3D에서 보기'로 들어오면 그 루트를 골라 둔다
    const want = params.get('r')
    const wanted = want && placed.find((x) => x.route.id === want)
    if (wanted) {
      setSel(wanted)
      setFace(faceKey(wanted.ri, wanted.face))
      setTimeout(() => select(want), 300)
    }

    // 누르기(끌기와 구분)
    const ray = new THREE.Raycaster()
    let down: [number, number] | null = null
    const onDown = (e: PointerEvent) => (down = [e.clientX, e.clientY])
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
      const r = renderer.domElement.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam)
      const hit = ray.intersectObjects([...rockMeshes, ground, ...pickables])[0]
      const rid = hit && pickables.includes(hit.object as THREE.Mesh) ? (hit.object.userData.id as string) : null
      setSel(placed.find((x) => x.route.id === rid) ?? null)
      select(rid)
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    const ro = new ResizeObserver(() => {
      cam.aspect = el.clientWidth / el.clientHeight
      cam.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, el.clientHeight)
    })
    ro.observe(el)

    let raf = 0
    const tick = () => {
      if (anim) {
        anim.t = Math.min(1, anim.t + 0.035)
        const e = 1 - (1 - anim.t) ** 3
        cam.position.lerpVectors(anim.from, anim.to, e)
        controls.target.lerpVectors(anim.tf, anim.tt, e)
        if (anim.t >= 1) anim = null
      }
      controls.update()
      // 카메라가 산비탈 속으로 들어가지 않게
      const floor = (demAt(terrain, cam.position.x * U, cam.position.z * U) + 25 - BASE) / U
      if (cam.position.y < floor) cam.position.y = floor
      renderer.render(scene, cam)
      // 나침반: 화면 위쪽이 가리키는 방위만큼 N 을 돌린다
      if (compass.current) {
        const d = new THREE.Vector3().subVectors(controls.target, cam.position)
        const heading = Math.atan2(d.x, -d.z) / D2R
        compass.current.style.transform = `rotate(${-heading}deg)`
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      renderer.domElement.removeEventListener('pointerdown', onDown)
      renderer.domElement.removeEventListener('pointerup', onUp)
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        mesh.geometry?.dispose()
        const mt = mesh.material as THREE.Material | THREE.Material[] | undefined
        if (Array.isArray(mt)) mt.forEach((x) => x.dispose())
        else mt?.dispose()
      })
      skyTex.dispose()
      renderer.dispose()
      el.removeChild(renderer.domElement)
      api.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crag, view, placed, terrain])

  // 3D 보기가 없거나 없앤 암장(선인봉 등)은 개념도로
  if (!view) return <Navigate to={`/crag/${id}`} replace />
  if (loading) return <p className="muted">불러오는 중…</p>
  if (!crag) return <p>암장을 찾을 수 없습니다.</p>
  return (
    <div className="view3d">
      <div className="view3d-head">
        <Link to={`/crag/${crag.id}`}>← {crag.name} 개념도</Link>
        <h1>{crag.name} 3D</h1>
      </div>
      <div className="face-btns">
        {faceBtns.map(({ key, ri, f, label }) => (
          <button key={key} className={face === key ? 'on' : undefined} onClick={() => (api.current?.look(ri, f.az), setFace(face === key ? null : key))}>
            {label}
          </button>
        ))}
      </div>
      <div className="view3d-canvas" ref={box}>
        <div className="compass" aria-hidden="true">
          <div ref={compass}>
            <b>N</b>▲
          </div>
        </div>
        {!terrain && <p className="view3d-loading muted">{err ? '지형 데이터를 불러오지 못했습니다.' : '지형 불러오는 중…'}</p>}
      </div>
      {face && (
        <div className="face-routes">
          {placed
            .filter((x) => faceKey(x.ri, x.face) === face)
            .sort((a, b) => a.route.number - b.route.number)
            .map((x) => (
              <button
                key={x.route.id}
                className={sel?.route.id === x.route.id ? 'on' : undefined}
                onClick={() => (setSel(x), api.current?.select(x.route.id))}
              >
                <span className="dot" style={{ background: gradeColor(x.route.grade) }} />
                {x.route.name} <small>{x.route.grade}</small>
              </button>
            ))}
        </div>
      )}
      {sel ? (
        <div className="view3d-pick">
          <span className="num" style={{ background: gradeColor(sel.route.grade) }}>
            {sel.route.number}
          </span>
          <div>
            <b>{sel.route.name}</b> <span style={{ color: gradeColor(sel.route.grade), fontWeight: 700 }}>{sel.route.grade}</span>
            <div className="muted">
              {sel.sector.name}
              {sel.route.pitches && sel.route.pitches.length > 1 && ` · ${sel.route.pitches.length}피치`}
              {sel.route.lengthM ? ` · ${sel.route.lengthM}m` : ''}
            </div>
          </div>
          <Link className="go" to={`/crag/${crag.id}?r=${sel.route.id}`}>
            개념도에서 보기 →
          </Link>
        </div>
      ) : (
        <p className="view3d-hint muted">끌어서 돌리고, 두 손가락(휠)으로 확대합니다. 선을 누르면 그 루트로 갑니다.</p>
      )}
      {terrain && isHires(terrain) ? (
        <p className="view3d-note muted">
          지형은 {view.map ?? '1:1000'} 수치지형도의 등고선과 표고점으로 만든 {terrain.dx}m 격자입니다. 바위 모양도 이 실측 지형 그대로이지만, 수직벽·오버행은
          등고선으로 다 나타나지 않아 실제보다 덜 가파르게 보일 수 있습니다. 흰 선은 지도의 산길·도로입니다. 바위와 숲은 산림청 임상도(1:5000)의 비산림 경계와 위성영상(10m) 식생으로 나눴고, 위에서 찍은 영상에 잘 안 보이는 아주 가파른 벽은 바위로 칠했습니다. 루트 선은 면별 개념도({placed.length}개
          루트)를 벽면에 감싸 붙인 것이라 위치는 대략적입니다.
        </p>
      ) : (
        <p className="view3d-note muted">
          주변 지형은 실측 공개 DEM(30m 격자)입니다. {view.rocks.map((r) => r.name).join('·')} 바위는 그 격자로는 뭉개져서, 실제 정상 높이(
          {view.rocks.map((r) => `${r.summit}m`).join('·')})와 방위별 기슭 높이에
          맞춰 따로 세운 근사 모양입니다. 선은 면별 개념도({placed.length}개 루트)를 감싸 붙인 것이라 위치는 대략적입니다.
        </p>
      )}
      <p className="view3d-note muted">{view.credit}</p>
    </div>
  )
}
