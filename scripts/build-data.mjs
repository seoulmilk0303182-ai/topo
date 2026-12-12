/**
 * 암장 데이터를 미리 계산해 나눠 둔다 (npm run dev / build 가 먼저 실행).
 *
 *   src/data/gen/index.json   목록·검색·지도용 가벼운 색인 (첫 화면 코드에 들어감)
 *   src/data/gen/c/<id>.json  암장 한 곳의 전체 데이터 (그 암장을 열 때만 받음)
 *   src/data/gen/manifest.json 판 번호: 내용 해시(v)·만든 시각(at)·파일별 해시 — 앱이 원격 데이터와 비교 (src/lib/remoteData.ts)
 *
 * 원본은 그대로 src/data/*.ts · book/generated.ts · web/*.json — 여기서 crags.ts 의 조립 과정
 * (책·웹 자료 합치기, 빈 정보 채우기, 묶음 정하기)을 한 번 돌려 결과만 JSON 으로 쓴다.
 */
import { createHash } from 'node:crypto'
import { createServer } from 'vite'
import { mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'src/data/gen')

const server = await createServer({
  root: ROOT,
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { crags } = await server.ssrLoadModule('/src/data/crags.ts')
  mkdirSync(join(OUT, 'c'), { recursive: true })
  const keep = new Set()
  const write = (f, s) => {
    // 바뀐 것만 다시 써서 dev 서버가 쓸데없이 새로고침하지 않게
    if (!existsSync(f) || readFileSync(f, 'utf8') !== s) writeFileSync(f, s)
  }
  const hash = (str) => createHash('sha256').update(str).digest('hex').slice(0, 12)
  const fileHash = {}
  for (const c of crags) {
    const s = JSON.stringify(c)
    write(join(OUT, 'c', `${c.id}.json`), s)
    fileHash[c.id] = hash(s)
    keep.add(`${c.id}.json`)
  }
  for (const f of readdirSync(join(OUT, 'c'))) if (!keep.has(f)) rmSync(join(OUT, 'c', f))

  // 색인: 목록 카드·지역 묶음·지도·검색에 쓰는 것만 (루트는 이름·등급만, 개념도·설명·출처 없음)
  const lite = crags.map(({ sectors, sources, description, approach, parking, cautions, field, ...meta }) => ({
    ...meta,
    sectors: sectors.map((s) => ({ name: s.name, routes: s.routes.map((r) => ({ name: r.name, grade: r.grade })) })),
  }))
  const indexStr = JSON.stringify(lite)
  write(join(OUT, 'index.json'), indexStr)

  // 판 번호. 내용이 그대로면 예전 시각을 유지해 파일이 바뀌지 않게 한다.
  const v = hash(indexStr + JSON.stringify(fileHash))
  const mf = join(OUT, 'manifest.json')
  let at = new Date().toISOString()
  try {
    const old = JSON.parse(readFileSync(mf, 'utf8'))
    if (old.v === v) at = old.at
  } catch {
    /* 처음 */
  }
  write(mf, JSON.stringify({ v, at, index: hash(indexStr), c: fileHash }))
  console.log(`data: 암장 ${crags.length}곳 → src/data/gen`)
} finally {
  await server.close()
}
