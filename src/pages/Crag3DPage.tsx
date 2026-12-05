import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { getCrag } from '../data/crags'
import { dedupeSectors } from '../lib/dedupe'
import { FACES_3D, type Face3D } from '../lib/faces3d'
import { gradeColor } from '../lib/grades'
import type { Route, Sector } from '../types'

/**
 * 바위를 3D로 보고, 면마다 정리한 개념도의 루트 선을 바위 표면에 감싸 붙인다.
 * 바위 모양은 실측(DEM)이 아니라 방위별로 가파름을 다르게 준 근사 모양이다.
 */
const D2R = Math.PI / 180
const HS = 1.5 // 높이 배율 (밑지름 약 2 — 인수봉은 폭에 비해 높이 솟은 종 모양)

const angDiff = (a: number, b: number) => ((a - b + 540) % 360) - 180

function baseR(az: number) {
  // 남북으로 조금 길고, 남서쪽이 살짝 부푼 밑면
  return 1 + 0.12 * Math.cos(2 * (az - 15) * D2R) + 0.05 * Math.cos((az - 210) * D2R)
}
function steep(az: number) {
  // 클수록 벽이 곧게 서다가 위에서 둥글어진다 — 동면이 가장 가파르고 서면은 슬랩
  return 2 + 1.6 * Math.max(0, Math.cos((az - 70) * D2R)) + 0.6 * Math.max(0, Math.cos((az - 175) * D2R))
}
function radius(az: number, h: number) {
  let r = baseR(az) * Math.pow(Math.max(0, 1 - Math.pow(h, steep(az))), 0.38)
  // 귀바위: 동북 어깨에 귀처럼 튀어나온 바위
  const da = angDiff(az, 56) / 9
  const dh = (h - 0.86) / 0.06
  r += 0.11 * Math.exp(-(da * da + dh * dh))
  // 세로 골(크랙 결)
  r *= 1 + 0.012 * Math.sin(az * D2R * 15) * (1 - h)
  return r
}
function surf(az: number, h: number, lift = 0) {
  const r = radius(az, h) + lift
  return new THREE.Vector3(r * Math.sin(az * D2R), h * HS, -r * Math.cos(az * D2R))
}
function toAzH(f: Face3D, u: number, y: number): [number, number] {
  return [f.az + (0.5 - u) * f.w, f.h0 + (1 - y) * (f.h1 - f.h0)]
}

function rockGeometry() {
  const A = 180
  const H = 80
  const pos: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const c = new THREE.Color()
  for (let j = 0; j <= H; j++) {
    const h = Math.min(j / H, 0.9995)
    for (let i = 0; i <= A; i++) {
      const az = (i / A) * 360
      const p = surf(az, h)
      pos.push(p.x, p.y, p.z)
      // 화강암 바탕 + 세로 물때 줄무늬(인수봉 특유의 검은 줄), 아래쪽은 이끼로 조금 어둡게
      const n = 0.025 * Math.sin(az * 0.7) * Math.cos(h * 23)
      const streak = Math.max(0, Math.sin(az * D2R * 23 + Math.sin(az * D2R * 7) * 2) * Math.sin(az * D2R * 11 + 1.3)) ** 3
      const wet = 0.16 * streak * Math.sin(Math.PI * Math.min(1, h * 1.15)) + 0.07 * (1 - h) ** 3
      c.setRGB(0.78 + n - wet, 0.75 + n - wet * 0.95, 0.7 + n - wet * 0.85)
      col.push(c.r, c.g, c.b)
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

function labelSprite(text: string) {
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
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }))
  s.scale.set((w / 68) * 0.09, 0.09, 1)
  s.renderOrder = 10
  return s
}

interface Placed {
  route: Route
  sector: Sector
  face: Face3D
}

export default function Crag3DPage() {
  const { id = '' } = useParams()
  const crag = getCrag(id)
  const faces = FACES_3D[id]
  const placed = useMemo(() => {
    if (!crag || !faces) return [] as Placed[]
    const { sectors } = dedupeSectors(crag.sectors)
    const out: Placed[] = []
    for (const s of sectors) {
      const f = faces[s.id]
      if (!f || !s.topo) continue
      for (const r of s.routes) if (s.topo.lines.some((l) => l.routeId === r.id)) out.push({ route: r, sector: s, face: f })
    }
    return out
  }, [crag, faces])

  const box = useRef<HTMLDivElement>(null)
  const api = useRef<{ look: (az: number) => void; select: (id: string | null) => void } | null>(null)
  const [sel, setSel] = useState<Placed | null>(null)

  useEffect(() => {
    if (!box.current || !crag || !faces) return
    const el = box.current
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#eef1f4')
    scene.fog = new THREE.Fog('#eef1f4', 6, 12)
    const cam = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.05, 50)
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    el.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight('#ffffff', '#7d8a70', 1.25))
    const sun = new THREE.DirectionalLight('#fff4e2', 2.4)
    sun.position.set(3, 4, 2) // 남동쪽 위에서
    scene.add(sun)

    const rock = new THREE.Mesh(rockGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))
    scene.add(rock)
    // 바닥 숲
    const ground = new THREE.Mesh(new THREE.CircleGeometry(4.5, 64), new THREE.MeshStandardMaterial({ color: '#a9b897', roughness: 1 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.005
    scene.add(ground)
    const treeMat = new THREE.MeshStandardMaterial({ color: '#7f9670', roughness: 1 })
    const treeGeo = new THREE.ConeGeometry(0.06, 0.18, 6)
    const trees = new THREE.InstancedMesh(treeGeo, treeMat, 260)
    const m = new THREE.Matrix4()
    for (let k = 0; k < 260; k++) {
      const az = (k * 137.508) % 360
      const d = baseR(az) + 0.12 + ((k * 0.618) % 1) * 1.6
      const s = 0.7 + ((k * 0.37) % 1) * 0.8
      m.compose(new THREE.Vector3(d * Math.sin(az * D2R), 0.09 * s, -d * Math.cos(az * D2R)), new THREE.Quaternion(), new THREE.Vector3(s, s, s))
      trees.setMatrixAt(k, m)
    }
    scene.add(trees)

    // 면 이름표
    for (const f of Object.values(faces)) {
      const sp = labelSprite(f.label)
      sp.position.copy(surf(f.az, 0.12, 0.35))
      scene.add(sp)
    }

    // 루트 선
    const pickables: THREE.Mesh[] = []
    const visuals = new Map<string, THREE.Mesh>()
    const dots = new THREE.MeshBasicMaterial({ color: '#ffffff' })
    const dotGeo = new THREE.SphereGeometry(0.011, 8, 6)
    for (const p of placed) {
      const line = p.sector.topo!.lines.find((l) => l.routeId === p.route.id)!
      const pts = line.points.map(([u, y]) => surf(...toAzH(p.face, u, y), 0.012))
      if (pts.length < 2) continue
      const curve = new THREE.CatmullRomCurve3(pts)
      const segs = Math.max(16, pts.length * 8)
      const color = new THREE.Color(gradeColor(p.route.grade))
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.0065, 6), mat)
      scene.add(tube)
      visuals.set(p.route.id, tube)
      const pick = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.025, 5), new THREE.MeshBasicMaterial({ visible: false }))
      pick.userData.id = p.route.id
      scene.add(pick)
      pickables.push(pick)
      for (const b of line.belays ?? []) {
        const d = new THREE.Mesh(dotGeo, dots)
        d.position.copy(surf(...toAzH(p.face, line.points[b][0], line.points[b][1]), 0.014))
        tube.add(d)
      }
    }

    const controls = new OrbitControls(cam, renderer.domElement)
    controls.target.set(0, 0.65, 0)
    controls.enableDamping = true
    controls.minDistance = 1.2
    controls.maxDistance = 7
    controls.maxPolarAngle = 88 * D2R
    const place = (az: number, dist = 3.6, up = 1.1) => {
      cam.position.set(dist * Math.sin(az * D2R), up, -dist * Math.cos(az * D2R))
    }
    place(80)
    controls.update()

    let anim: { from: THREE.Vector3; to: THREE.Vector3; t: number; tf: THREE.Vector3; tt: THREE.Vector3 } | null = null
    const flyTo = (pos: THREE.Vector3, target: THREE.Vector3) => {
      anim = { from: cam.position.clone(), to: pos, t: 0, tf: controls.target.clone(), tt: target }
    }
    const look = (az: number) => flyTo(new THREE.Vector3(3.3 * Math.sin(az * D2R), 1.05, -3.3 * Math.cos(az * D2R)), new THREE.Vector3(0, 0.65, 0))
    const select = (rid: string | null) => {
      for (const [k, t] of visuals) {
        const mt = t.material as THREE.MeshBasicMaterial
        mt.opacity = !rid || k === rid ? 1 : 0.28
        t.scale.setScalar(1)
        t.renderOrder = k === rid ? 5 : 0
      }
      const p = placed.find((x) => x.route.id === rid)
      if (!p) return
      // 그 루트의 가운데를 정면에서 보도록
      const line = p.sector.topo!.lines.find((l) => l.routeId === rid)!
      const mid = line.points[Math.floor(line.points.length / 2)]
      const [az, h] = toAzH(p.face, mid[0], mid[1])
      const target = surf(az, h)
      const out = new THREE.Vector3(Math.sin(az * D2R), 0.25, -Math.cos(az * D2R)).normalize()
      flyTo(target.clone().add(out.multiplyScalar(1.7)), target)
    }
    api.current = { look, select }

    // 누르기(끌기와 구분)
    const ray = new THREE.Raycaster()
    let down: [number, number] | null = null
    const onDown = (e: PointerEvent) => (down = [e.clientX, e.clientY])
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
      const r = renderer.domElement.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam)
      const hit = ray.intersectObjects([rock, ...pickables])[0]
      const rid = hit && hit.object !== rock ? (hit.object.userData.id as string) : null
      // 바위 앞쪽 선만 — 바위에 먼저 맞으면 선택 해제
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
        anim.t = Math.min(1, anim.t + 0.04)
        const e = 1 - (1 - anim.t) ** 3
        cam.position.lerpVectors(anim.from, anim.to, e)
        controls.target.lerpVectors(anim.tf, anim.tt, e)
        if (anim.t >= 1) anim = null
      }
      controls.update()
      renderer.render(scene, cam)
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
      renderer.dispose()
      el.removeChild(renderer.domElement)
      api.current = null
    }
  }, [crag, faces, placed])

  if (!crag || !faces) return <p>3D 보기가 없는 암장입니다.</p>
  const faceList = Object.entries(faces)
  return (
    <div className="view3d">
      <div className="view3d-head">
        <Link to={`/crag/${crag.id}`}>← {crag.name} 개념도</Link>
        <h1>{crag.name} 3D</h1>
      </div>
      <div className="face-btns">
        {faceList.map(([sid, f]) => (
          <button key={sid} onClick={() => api.current?.look(f.az)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="view3d-canvas" ref={box} />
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
      <p className="view3d-note muted">
        바위 모양은 실측이 아닌 근사 모양입니다. 선은 면별 개념도({placed.length}개 루트)를 방위에 맞춰 감싸 붙였으므로 위치는 대략적입니다.
      </p>
    </div>
  )
}
