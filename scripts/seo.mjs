// 검색엔진용 정적 페이지 만들기 (공개 사이트 빌드에서만: .github/workflows/site.yml)
//
// 앱은 주소가 #/crag/<id> 인 한 페이지짜리라 구글·네이버가 암장별 페이지를 따로 모으지 못한다.
// 그래서 dist 에 암장마다 글로 된 소개 페이지(c/<id>/index.html)와 전체 목록(c/index.html),
// sitemap.xml, robots.txt 를 만든다. 내용은 앱과 같은 데이터(src/data/gen)에서 뽑고,
// 각 페이지의 단추로 앱의 개념도 화면(#/crag/<id>)에 들어간다. 사람·검색엔진 모두 같은 내용을 본다.
//
//   SITE_URL=https://rockrock.kro.kr node scripts/seo.mjs   (기본값 https://rockrock.kro.kr, 2026-12-13 HTTPS 적용)
import fs from 'node:fs'
import path from 'node:path'
import { isUnknownName, routeKey } from '../src/lib/groups.ts'
import { freeGrade, gradeValue, routeTypeLabel } from '../src/lib/grades.ts'

const ROOT = path.resolve(import.meta.dirname, '..')
const GEN = path.join(ROOT, 'src/data/gen')
const OUT = path.join(ROOT, 'dist')
const SITE = (process.env.SITE_URL || 'https://rockrock.kro.kr').replace(/\/$/, '')
const REGION_ORDER = ['서울', '경기', '인천', '강원', '충청', '전라', '경상', '제주']
const TYPE = { sport: '스포츠', trad: '트래드', multipitch: '멀티피치', boulder: '볼더링', aid: '인공등반', ridge: '릿지' }

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const index = JSON.parse(fs.readFileSync(path.join(GEN, 'index.json'), 'utf8')).filter((c) => !c.demo)
const crags = index
  .map((c) => {
    const f = path.join(GEN, 'c', `${c.id}.json`)
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null
  })
  .filter(Boolean)

/** 같은 루트가 여러 개념도에 실린 것은 한 번만 */
function routesOf(c) {
  const seen = new Set()
  const out = []
  for (const s of c.sectors)
    for (const r of s.routes) {
      // 앱의 루트 수(routeCount)와 같은 기준
      const k = routeKey(r.name)
      if (k && seen.has(k)) continue
      if (k) seen.add(k)
      out.push({ ...r, sector: s.name })
    }
  return out
}

/** 등반 형태: 단피치(한 피치로 끝나는 루트가 3개 이상)·멀티피치·릿지 */
const RIDGE = /릿지|리지/
function kindsOf(c) {
  const rs = c.sectors.flatMap((s) => s.routes)
  const multi = rs.some((r) => r.pitches?.length > 1 || r.type === 'multipitch')
  const ridge = RIDGE.test(c.name) || rs.some((r) => r.type === 'ridge' || RIDGE.test(r.name))
  const single = rs.filter((r) => !(r.pitches?.length > 1) && r.type !== 'multipitch' && r.type !== 'ridge').length >= 3
  return KINDS.filter((k) => ({ single, multi, ridge })[k.key])
}
const KINDS = [
  {
    key: 'single',
    slug: 'single-pitch',
    word: '단피치',
    h1: '단피치 암장 개념도 — 스포츠 클라이밍 자연암벽',
    title: '단피치 암장 개념도 · 스포츠 클라이밍 자연암벽 루트 | 바위길',
    intro: '한 피치(로프 한 동 길이)로 끝나는 단피치 루트가 있는 자연암벽 암장입니다. 볼트가 박힌 스포츠 클라이밍 루트가 대부분이라 실내 암장에서 리드 등반을 해 본 사람이 처음 바깥 바위에 나가기 좋습니다. 루트마다 난이도·길이·볼트 수와 하강(로워다운) 방법, 가는 길과 주차 위치를 개념도와 함께 정리했습니다.',
  },
  {
    key: 'multi',
    slug: 'multipitch',
    word: '멀티피치',
    h1: '멀티피치 암벽등반 개념도',
    title: '멀티피치 암벽등반 개념도 · 피치별 난이도·하강 | 바위길',
    intro: '여러 피치를 이어 오르는 멀티피치 루트가 있는 암장입니다. 북한산 인수봉·선인봉, 설악산 같은 큰 바위의 루트를 피치별 난이도·길이와 확보 지점, 하강(하강 포인트·로프 길이) 방법까지 개념도로 정리했습니다. 산악부·산악회 등반 계획이나 처음 가는 루트 예습에 쓰세요.',
  },
  {
    key: 'ridge',
    slug: 'ridge',
    word: '릿지',
    h1: '릿지 등반 개념도 — 암릉 코스',
    title: '릿지 등반 개념도 · 암릉 코스 피치·난이도 | 바위길',
    intro: '바위 능선(암릉)을 따라 오르는 릿지(리지) 등반 코스입니다. 코스마다 피치 수와 난이도, 길이와 하강 방법을 개념도로 정리했습니다. 산악부·산악회 릿지 산행이나 멀티피치 입문 코스를 고를 때 참고하세요.',
  },
]

/** 난이도 범위 — 앱의 암장 카드(gradeRange)와 같은 기준: 모든 개념도의 루트, 인공 등급은 떼고 */
function range(c) {
  const g = c.sectors.flatMap((s) => s.routes).map((r) => r.grade).filter((x) => x && !x.includes('?') && gradeValue(x) !== null)
  if (!g.length) return ''
  g.sort((a, b) => gradeValue(a) - gradeValue(b))
  const [lo, hi] = [freeGrade(g[0]), freeGrade(g.at(-1))]
  return lo === hi ? lo : `${lo} ~ ${hi}`
}

const CSS = `body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#1c1917;background:#fafaf9;line-height:1.6}
header{background:#292524;padding:12px 16px}header a{color:#fff;font-weight:800;text-decoration:none;font-size:1.15rem}
main{max-width:860px;margin:0 auto;padding:16px 16px 64px}h1{font-size:1.6rem;margin:12px 0 4px}h2{font-size:1.15rem;margin:28px 0 8px}
.muted{color:#78716c}.crumbs a{color:#ea580c}.go{display:inline-block;margin:14px 0;padding:12px 18px;border-radius:12px;background:#ea580c;color:#fff;font-weight:800;text-decoration:none}
dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:12px 0}dt{color:#78716c}dd{margin:0}
table{border-collapse:collapse;width:100%;font-size:.93rem;background:#fff}th,td{border-bottom:1px solid #e7e5e4;padding:6px 8px;text-align:left}th{color:#78716c;font-weight:600}
ul.list{padding-left:18px}ul.list li{margin:2px 0}a{color:#c2410c}footer{max-width:860px;margin:0 auto;padding:0 16px 40px;font-size:.85rem;color:#78716c}`

function page({ title, desc, canonical, body, rel, jsonld }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="icon" type="image/svg+xml" href="${rel}favicon.svg">
<meta property="og:type" content="website">
<meta property="og:site_name" content="바위길">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/og.png">
<meta name="theme-color" content="#ea580c">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
<style>${CSS}</style>
</head>
<body>
<header><a href="${rel}">바위길</a></header>
<main>
${body}
</main>
<footer><a href="${rel}c/">전체 암장</a> · <a href="${rel}c/single-pitch/">단피치</a> · <a href="${rel}c/multipitch/">멀티피치</a> · <a href="${rel}c/ridge/">릿지</a><br>바위길 (rockrock.kro.kr) — 전국 야외 암장(자연암벽) 개념도 모음. 루트 정보는 현장 안내판·개척 기록·등반 후기 등 공개 자료를 모아 정리했으며 출처를 함께 적었습니다. 현장 상황은 바뀔 수 있으니 직접 확인하세요.</footer>
</body>
</html>
`
}

function cragPage(c) {
  const rs = routesOf(c)
  const where = [c.region, c.group].filter(Boolean).join(' ')
  const rg = range(c)
  const types = (c.styles ?? []).map((s) => TYPE[s] ?? s).join('·')
  const kinds = kindsOf(c)
  const kw = kinds.map((k) => k.word).join('·')
  const title = `${c.name} 암벽등반 개념도 — ${kw ? kw + ' ' : ''}루트 ${rs.length}개 · ${where} | 바위길`
  const desc = `${c.name}(${c.address}) 자연암벽 클라이밍 개념도. ${kw ? kw + ' ' : ''}루트 ${rs.length}개${rg ? ` (${rg})` : ''}의 위치·난이도·길이·볼트 수, 가는 길·주차·하강 방법을 한눈에.`
  const url = `${SITE}/c/${encodeURIComponent(c.id)}/`
  const app = `../../#/crag/${encodeURIComponent(c.id)}`
  const info = [
    ['주소', c.address],
    ['종류', types],
    ['등반 형태', kinds.map((k) => k.word).join(' · ')],
    ['난이도', rg],
    ['가는 길', c.approach],
    ['주차', c.parking],
    ['하강', c.field?.descent],
    ['장비', c.field?.gear],
  ].filter(([, v]) => v)
  const rows = rs
    .map(
      (r, i) =>
        `<tr><td>${i + 1}</td><td>${esc(isUnknownName(r.name) ? '이름 모름' : r.name)}</td><td>${esc(r.grade ?? '')}</td><td>${r.lengthM ? r.lengthM + 'm' : ''}</td><td>${r.bolts ?? ''}</td><td>${esc(routeTypeLabel(r) ?? TYPE[r.type] ?? '')}${r.pitches?.length > 1 ? ` ${r.pitches.length}피치` : ''}</td></tr>`,
    )
    .join('\n')
  const sectors = c.sectors.length > 1 ? `<p class="muted">구역: ${c.sectors.map((s) => esc(s.name)).join(' · ')}</p>` : ''
  const srcs = (c.sources ?? [])
    .filter((s) => s.url)
    .slice(0, 12)
    .map((s) => `<li><a href="${esc(s.url)}" rel="nofollow noopener">${esc(s.title)}</a>${s.author ? ` <span class="muted">${esc(s.author)}</span>` : ''}</li>`)
    .join('\n')
  const cautions = (c.cautions ?? []).map((x) => `<li>${esc(x)}</li>`).join('\n')
  const body = `<p class="crumbs muted"><a href="../">전체 암장</a> › <a href="../#${encodeURIComponent(c.region)}">${esc(c.region)}</a>${c.group ? ` › ${esc(c.group)}` : ''}</p>
<h1>${esc(c.name)} 개념도</h1>
<p class="muted">${esc(c.address)}</p>
${c.description ? `<p>${esc(c.description)}</p>` : ''}
<a class="go" href="${app}">개념도 보기 — 루트 위치를 그림으로 →</a>
<dl>${info.map(([k, v]) => `<dt>${k}</dt><dd>${k === '등반 형태' ? kinds.map((x) => `<a href="../${x.slug}/">${x.word}</a>`).join(' · ') : esc(v)}</dd>`).join('')}</dl>
${cautions ? `<h2>주의사항</h2><ul class="list">${cautions}</ul>` : ''}
<h2>${esc(c.name)} 루트 ${rs.length}개</h2>
${sectors}
<table><thead><tr><th>#</th><th>루트</th><th>난이도</th><th>길이</th><th>볼트</th><th>종류</th></tr></thead>
<tbody>
${rows}
</tbody></table>
<a class="go" href="${app}">${esc(c.name)} 개념도 열기 →</a>
${srcs ? `<h2>자료 출처</h2><ul class="list">${srcs}</ul>` : ''}`
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: c.name,
    description: desc,
    url,
    address: c.address,
    touristType: '암벽등반',
    ...(c.location ? { geo: { '@type': 'GeoCoordinates', latitude: c.location.lat, longitude: c.location.lng } } : {}),
  }
  return { url, html: page({ title, desc, canonical: url, body, rel: '../../', jsonld }), lastmod: c.updatedAt }
}

function listPage() {
  const byRegion = new Map()
  for (const c of crags) byRegion.set(c.region, [...(byRegion.get(c.region) ?? []), c])
  const regions = [...byRegion.keys()].sort((a, b) => ((REGION_ORDER.indexOf(a) + 99) % 99) - ((REGION_ORDER.indexOf(b) + 99) % 99))
  const total = crags.reduce((n, c) => n + routesOf(c).length, 0)
  const body = `<h1>전국 암벽등반 개념도 · 암장 목록</h1>
<p>서울·경기·강원·충청·전라·경상·제주의 자연암벽 암장 ${crags.length}곳, 루트 ${total}개의 개념도를 한 가지 보기 쉬운 형식으로 정리했습니다. 북한산 인수봉, 선인봉, 설악산, 간현암, 조비산, 선운산 등 단피치 스포츠 클라이밍부터 멀티피치·릿지·트래드 루트까지 위치와 난이도, 길이, 볼트 수, 가는 길, 하강 방법을 확인할 수 있습니다. 산악부·산악회 등반 계획이나 처음 가는 암장 예습에 쓰세요.</p>
<p>등반 형태별로 보기: ${KINDS.map((k) => `<a href="${k.slug}/">${k.word} 암장 ${crags.filter((c) => kindsOf(c).includes(k)).length}곳</a>`).join(' · ')}</p>
<a class="go" href="../">바위길 열기 →</a>
${regions
  .map(
    (r) => `<h2 id="${esc(r)}">${esc(r)} 암장</h2>
<ul class="list">${byRegion
      .get(r)
      .map((c) => `<li><a href="${encodeURIComponent(c.id)}/">${esc(c.name)} 개념도</a> <span class="muted">${esc(c.group ?? '')} · 루트 ${routesOf(c).length}개</span></li>`)
      .join('\n')}</ul>`,
  )
  .join('\n')}`
  const url = `${SITE}/c/`
  return {
    url,
    html: page({
      title: '전국 암벽등반 개념도 · 암장 목록 — 클라이밍 루트 정보 | 바위길',
      desc: `전국 자연암벽 암장 ${crags.length}곳·루트 ${total}개의 개념도. 지역별 암장 목록과 루트 난이도·길이·볼트 수·가는 길.`,
      canonical: url,
      body,
      rel: '../',
    }),
  }
}

function regionList(list, rel) {
  const byRegion = new Map()
  for (const c of list) byRegion.set(c.region, [...(byRegion.get(c.region) ?? []), c])
  const regions = [...byRegion.keys()].sort((a, b) => ((REGION_ORDER.indexOf(a) + 99) % 99) - ((REGION_ORDER.indexOf(b) + 99) % 99))
  return regions
    .map(
      (r) => `<h2>${esc(r)}</h2>
<ul class="list">${byRegion
        .get(r)
        .map((c) => {
          const rg = range(c)
          return `<li><a href="${rel}${encodeURIComponent(c.id)}/">${esc(c.name)} 개념도</a> <span class="muted">${esc(c.group ?? '')} · 루트 ${routesOf(c).length}개${rg ? ` · ${esc(rg)}` : ''}</span></li>`
        })
        .join('\n')}</ul>`,
    )
    .join('\n')
}

/** 등반 형태별 모음 페이지 (c/single-pitch/ 등) */
function kindPage(k) {
  const list = crags.filter((c) => kindsOf(c).includes(k))
  const others = KINDS.filter((x) => x !== k)
    .map((x) => `<a href="../${x.slug}/">${x.word}</a>`)
    .join(' · ')
  const body = `<p class="crumbs muted"><a href="../">전체 암장</a> › ${k.word}</p>
<h1>${esc(k.h1)}</h1>
<p>${esc(k.intro)}</p>
<p class="muted">${k.word} 루트가 있는 암장 ${list.length}곳 · 다른 형태: ${others}</p>
<a class="go" href="../../">바위길 열기 →</a>
${regionList(list, '../')}`
  const url = `${SITE}/c/${k.slug}/`
  return {
    url,
    slug: k.slug,
    html: page({ title: k.title, desc: `${k.intro.split('. ')[0]}. 전국 ${list.length}곳의 암벽등반 개념도.`, canonical: url, body, rel: '../../' }),
  }
}

if (!fs.existsSync(OUT)) throw new Error('dist 가 없습니다 — 먼저 npm run build')
const kindPages = KINDS.map(kindPage)
for (const k of kindPages) {
  if (crags.some((c) => c.id === k.slug)) throw new Error(`암장 id 와 겹침: ${k.slug}`)
  fs.mkdirSync(path.join(OUT, 'c', k.slug), { recursive: true })
  fs.writeFileSync(path.join(OUT, 'c', k.slug, 'index.html'), k.html)
}
const pages = [listPage(), ...kindPages, ...crags.map(cragPage)]
fs.mkdirSync(path.join(OUT, 'c'), { recursive: true })
fs.writeFileSync(path.join(OUT, 'c/index.html'), pages[0].html)
for (const c of crags) {
  const p = pages.find((x) => x.url === `${SITE}/c/${encodeURIComponent(c.id)}/`)
  fs.mkdirSync(path.join(OUT, 'c', c.id), { recursive: true })
  fs.writeFileSync(path.join(OUT, 'c', c.id, 'index.html'), p.html)
}
const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>
${pages.map((p) => `<url><loc>${p.url}</loc><lastmod>${p.lastmod && p.lastmod > '2000' ? p.lastmod : today}</lastmod></url>`).join('\n')}
</urlset>
`
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sitemap)
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`seo: ${crags.length} crag pages, sitemap ${pages.length + 1} urls → ${SITE}`)
