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

/**
 * 번호(bk-N)로 이어 붙인 자료가 엉뚱한 암장에 붙지 않았는지 검사한다.
 * 책에서 옮긴 하강·장비·접근 정보(field.src 의 '○권 ○쪽')는 그 쪽이 실제로 들어 있는 암장에만 있어야 한다.
 * (책 암장을 합치거나 빼면 뒤 번호가 밀린다 — 2026-12 에 23곳이 옆 암장의 하강 방법을 보여 준 적이 있다)
 */
function checkLinks(crags, placeIds) {
  const ids = new Set(crags.map((c) => c.id))
  const out = placeIds.filter((id) => !ids.has(id)).map((id) => `places.ts 의 '${id}' 암장이 없음`)
  for (const c of crags) {
    const own = new Set(c.sectors.map((s) => /^book(\d+)-(\d+)/.exec(s.id)?.slice(1).join('-')).filter(Boolean))
    const cited = (c.field?.src ?? []).flatMap((s) => [...s.matchAll(/(\d)권 ([\d·]+)쪽/g)].flatMap((m) => m[2].split('·').map((p) => `${m[1]}-${p}`)))
    if (cited.length && !cited.some((p) => own.has(p))) out.push(`${c.id} ${c.name}: 현장 정보의 근거(${cited.join(', ')})가 이 암장의 책 쪽(${[...own].join(', ') || '없음'})과 다름`)
  }
  return out
}

const server = await createServer({
  root: ROOT,
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  logLevel: 'error',
})
try {
  const { crags } = await server.ssrLoadModule('/src/data/crags.ts')
  const { placeIds } = await server.ssrLoadModule('/src/data/places.ts')
  const problems = checkLinks(crags, placeIds)
  if (problems.length) throw new Error(`암장 자료 연결이 어긋남:\n  ${problems.join('\n  ')}`)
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
