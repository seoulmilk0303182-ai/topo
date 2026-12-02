import { autoLines, confirmed, mp, single, sp } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/** 춘천 강촌 유선대 암장 — 춘천클라이머스 카페 루트표(2016) + 2016~2026 등반 기록 */
const C = 'cafe100'
const src = (id: string, kind: Source['kind'], title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind, title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})
const S = (prefix: string, n: number, name: string, grade: string, len: number | undefined, bolts: number | undefined, fa: string, notes?: string, sources = [C], check = single()) =>
  sp(n, name, grade, len, bolts, fa, { prefix, sources, notes, check })
const M = (prefix: string, n: number, name: string, rows: [string, number?, number?, string?][], fa: string, notes?: string, sources = [C], check = single(), type?: Route['type']) =>
  mp(n, name, rows, fa, { prefix, sources, notes, check, ...(type ? { type } : {}) })

const small: Route[] = [
  M('a', 1, '초심 B', [['5.6', undefined, 1, '슬링 1'], ['5.6', undefined, undefined, '슬링 다수'], ['5.7', undefined, 2, '피톤 1']], '조남희', '크랙. 확보는 나무 이용', [C], single(), 'trad'),
  M('a', 2, '101동 201호', [['5.10a', 18, 5], ['5.9', 22, 4, '캠 1']], '백종민', '페이스', [C, 'gs2022', 'dg2016'], confirmed()),
  S('a', 3, '시동', '5.11b', 20, 6, '백종민', '페이스. 개척 작업의 시작', [C, 'gs2022', 'cs2025'], confirmed()),
  M('a', 4, '102동 202호', [['5.10b', 18, 6], ['5.10c', 25, 8]], '백종민', '페이스', [C, 'gs2022'], confirmed('1피치 일치')),
  M('a', 5, '초심 A', [['5.7', undefined, 2], ['5.7', undefined, undefined, '슬링 다수'], ['5.8', undefined, 2, '피톤 1'], ['5.9', undefined, 2]], '조남희', '크랙·페이스. 3피치 확보는 피톤', [C], single(), 'trad'),
]
const big: Route[] = [
  S('b', 6, '코난발가락', '5.11a', 16, 8, '백종민', '페이스'),
  M('b', 7, 'EMPTY', [['5.10d', 20, 10], ['5.9', 17, 4]], '백종민', '페이스', [C, 'gf2020'], confirmed('1피치 5.10d·20m·퀵드로 10개 일치')),
  M('b', 8, '그리움', [['5.10c/A0', 28, 17], ['5.8', 16, 4, '슬링 1'], ['5.10a', 19, 8, '슬링 1']], '지창식', '페이스·오버행. 2피치 확보는 나무', [C, 'gs2024'], confirmed('1피치 5.10c·약 30m 일치')),
  M('b', 9, '프리텐션', [['5.11a', 21, 8], ['5.10b', 15, 6]], '백종민', '오버행·페이스'),
  S('b', 10, 'HANBIT', '5.10d', 31, 11, '백종민', '페이스·오버행'),
  M('b', 11, '하늘문', [['5.10c', 21, 7], ['5.10b', 22, 7]], '백종민', '페이스·오버행·크랙'),
]
const right: Route[] = [
  M('c', 12, '통천문', [['5.9', 24, 2, '슬링 3'], ['5.8', 26, 6, '슬링 1']], '지창식', '크랙', [C], single(), 'trad'),
  M('c', 13, '잔트가르', [['?', 14, 11], ['5.10a', 17, 3]], '백종민', '오버행·페이스. 1피치 난이도 미정(루트표 ???)'),
  S('c', 14, '챙이올', '5.10c', 16, 4, '백종민', '페이스'),
  M('c', 15, '선녀문', [['5.5', 18, undefined, '볼트 없음'], ['5.10a', 43, 11]], '지창식', '크랙. 1피치 확보는 나무'),
  S('c', 16, '바람개비', '5.10b', 12, 4, '백종민', '페이스'),
  { ...S('c', 17, '유선대 리지', '5.7', undefined, undefined, '한빛', '리지. 슬링 다수'), type: 'trad' },
]
const left: Route[] = [
  M('l', 1, '샹그리라 가는 길', [['5.9', 17, 5, '캠 1'], ['5.10a/A0', 14, 4]], '지창식', '페이스·크랙·오버행. 1피치 확보는 나무'),
  M('l', 2, '수류화개', [['5.9', 23, 8], ['5.8', 15, 1, '슬링 1']], '이형재', '슬랩·페이스'),
  S('l', 3, '작은 언덕', '5.9', 17, 7, '백종민', '페이스·크랙 (캠 1)'),
  S('l', 4, '오르락', '5.10a', 17, 7, '백종민', '페이스·크랙 (캠 1)'),
  M('l', 5, '시월이 가기 전에', [['5.10a', 18, 7], ['5.9', 11, 2]], '백종민', '페이스·크랙·오버행 (2015년 10월 완성)'),
  S('l', 6, '참나무', '5.10a', 23, 8, '지창식', '페이스'),
  S('l', 7, '벚꽃 피는 날', '5.9', 26, 7, '지창식', '페이스'),
  S('l', 8, '바다리', '5.7', 13, 4, '지창식', '페이스'),
  { ...S('l', 9, '좌벽 리지', '5.6', 50, 4, '지창식', '리지. 슬링 4'), type: 'trad' },
]

const lay = (rs: Route[], maxLen: number) => autoLines(rs, { x0: 0.08, x1: 0.92, bottom: 0.93, top: 0.08, maxLen, sway: 0.01 })

export const gangchonYuseondae: Crag = {
  id: 'gangchon-yuseondae',
  name: '강촌 유선대 암장',
  region: '강원',
  address: '강원 춘천시 남산면 강촌길 31-29 (강선사 뒤편, 강선봉)',
  location: { lat: 37.805, lng: 127.632, approximate: true },
  rockType: '규암 (차돌)',
  styles: ['sport', 'multipitch'],
  description: '강선사 뒤 계곡 양쪽의 높이 60m 암벽. 2~3피치 루트가 많아 짧은 멀티피치 연습에 좋고, 동남향이라 겨울에도 따뜻하다.',
  approach: '강촌역에서 등선봉 이정표 → 강선봉 등산로 쉼터 → 바위 오른쪽 샛길 5분 (약 30분). 차량은 레일바이크 주차장 → 출렁다리 → 강선사 → 임도 (약 30분)',
  parking: '강촌 레일바이크 주차장',
  cautions: [
    '⚠️ 규암이라 결이 불규칙하고 조각이 떨어질 수 있음 — 헬멧, 홀드 확인',
    '암장이 계곡 양옆에 있어 지나치기 쉬움',
    '일부 루트는 나무·피톤으로 확보 (루트 설명 참고)',
  ],
  updatedAt: '2026-12-02',
  sources: [
    src(C, 'cafe', '강촌 유선대암장 (루트표·개념도·오시는 길)', 'https://cafe.daum.net/chuncle/Fh5a/100', '춘천클라이머스 카페', '2016-10-22', '좌벽·작은벽·큰벽·우벽 루트표 (피치별 난이도·길이·볼트·개척자)'),
    src('gs2022', 'blog', '강촌 유선대 암장 - 2022년 11월 27일', 'https://m.blog.naver.com/gaussmt/222940201749', 'gaussmt', '2022-11-28', '101동 5.10a, 102동 5.10b, 시동 5.11b'),
    src('gs2024', 'blog', '강촌 유선대 암장 - 2024년 1월 27일', 'https://m.blog.naver.com/gaussmt/223336134670', 'gaussmt', '2024-01-28', '그리움 1피치 5.10c 약 30m'),
    src('cs2025', 'blog', '강촌 암벽등반 따뜻한 동남향 유선대 암장', 'https://m.blog.naver.com/caramelsnow/223791804609', '바위타는 은설', '2025-03-11', '시동 5.11b'),
    src('gf2020', 'blog', '[강촌 유선대] 성남 락페이스 식구들과', 'https://m.blog.naver.com/greenfrog025/222102058847', 'greenfrog025', '2020-09-28', '1피치 5.10d 20m 퀵드로 10개'),
    src('dg2016', 'blog', '2016.10.23 강촌 강선봉 유선대 암장', 'https://m.blog.naver.com/dugrrrr/220853501004', 'dugrrrr', '2016-10', '1피치 5.10a, 2피치 5.9'),
  ],
  sectors: [
    { id: 'small', name: '우벽 쪽 · 작은벽 (1~5)', description: '초심 A·B(크랙, 나무·피톤 확보)와 짧은 페이스', topo: { aspect: 1.1, lines: lay(small, 50) }, routes: small },
    { id: 'big', name: '우벽 쪽 · 큰벽 (6~11)', description: '2~3피치 페이스·오버행', topo: { aspect: 1.1, lines: lay(big, 65) }, routes: big },
    { id: 'right', name: '우벽 (12~17)', topo: { aspect: 1.1, lines: lay(right.slice(0, 5), 62) }, routes: right },
    { id: 'left', name: '좌벽 (1~9)', description: '5.6~5.10a — 입문·중급', topo: { aspect: 1.2, lines: lay(left.slice(0, 8), 32) }, routes: left },
  ],
}
