/**
 * 암장 데이터를 미리 계산해 나눠 둔다 (npm run dev / build 가 먼저 실행).
 *
 *   src/data/gen/index.json   목록·검색·지도용 가벼운 색인 (첫 화면 코드에 들어감)
 *   src/data/gen/c/<id>.json  암장 한 곳의 전체 데이터 (그 암장을 열 때만 받음)
 *
 * 원본은 그대로 src/data/*.ts · book/generated.ts · web/*.json — 여기서 crags.ts 의 조립 과정
 * (책·웹 자료 합치기, 빈 정보 채우기, 묶음 정하기)을 한 번 돌려 결과만 JSON 으로 쓴다.
 */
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
  const { cragTags } = await server.ssrLoadModule('/src/lib/tags.ts')
  mkdirSync(join(OUT, 'c'), { recursive: true })
  const keep = new Set()
  const write = (f, s) => {
    // 바뀐 것만 다시 써서 dev 서버가 쓸데없이 새로고침하지 않게
    if (!existsSync(f) || readFileSync(f, 'utf8') !== s) writeFileSync(f, s)
  }
  for (const c of crags) {
    write(join(OUT, 'c', `${c.id}.json`), JSON.stringify(c))
    keep.add(`${c.id}.json`)
  }
  for (const f of readdirSync(join(OUT, 'c'))) if (!keep.has(f)) rmSync(join(OUT, 'c', f))

  // 색인: 목록 카드·지역 묶음·지도·검색에 쓰는 것만 (루트는 이름·등급만, 개념도·설명·출처 없음)
  const lite = crags.map(({ sectors, sources, description, approach, parking, cautions, field, ...meta }) => ({
    ...meta,
    tags: cragTags({ sectors, description, approach, parking, cautions, field }),
    sectors: sectors.map((s) => ({ name: s.name, routes: s.routes.map((r) => ({ name: r.name, grade: r.grade })) })),
  }))
  write(join(OUT, 'index.json'), JSON.stringify(lite))
  console.log(`data: 암장 ${crags.length}곳 → src/data/gen`)
} finally {
  await server.close()
}
