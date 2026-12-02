import { autoLines, confirmed, conflict, mp, single, sp } from '../lib/routeHelpers'
import type { Crag, Route, TopoLine } from '../types'

/**
 * 원주 간현암 (간현암벽공원)
 *
 * 기준 자료: 현장 안내판(원주클라이머스 제작) — 여러 블로그의 안내판 사진으로 판독.
 * 교차 확인: 2007년 루트 목록(선객 블로그), 2026년 등반기(오늘바위), 산악정보 DB 검색 요약.
 * 개념도: 안내판의 루트 순서·피치 구성을 바탕으로 새로 그린 도식.
 */

const B = ['board']
const B7 = ['board', 'old2007']

// ── 주벽 좌측 (1~17) ─────────────────────────────────────────
const mainLeft: Route[] = [
  sp(1, '비몽사몽', '5.8', 15, 2, '이용대', { sources: B7, check: confirmed() }),
  mp(2, '꽁지', [['5.8', 20, 5], ['5.5', 13, 5], ['5.9', 10, 4], ['인공', 12, undefined, '캠 4개']], '임형택 / 서강호', {
    sources: B7,
    check: conflict(
      '4피치 표기가 다름. 프렌드(캠) 준비 필요',
      ['4피치', ['인공 (캠 4)', ['board']], ['5.11a (볼트 4 + 프렌드 다수)', ['old2007']]],
      ['개척자', ['임형택 / 서강호', ['board']], ['민영선 / 임형택', ['old2007']]],
    ),
  }),
  sp(3, '호랑이', '5.9', 26, 8, '이호랑', { sources: B, check: single() }),
  mp(4, '블루버드', [['5.9', 20, 7], ['5.10a', 15, 4], ['5.10c', 15, 5]], '김순봉 / 서강호', {
    sources: B7,
    check: { status: 'confirmed', note: '피치별 난이도 일치', variants: [{ label: '개척자', values: [{ value: '김순봉 / 서강호', sources: ['board'] }, { value: '김순봉 / 고경호', sources: ['old2007'] }] }] },
  }),
  mp(5, '볼트락', [['5.9', 26, 8], ['5.11a', 25, 10]], '전진택 / 이학현', { sources: B, check: single() }),
  mp(6, '어제보다 좋은날', [['5.6', 15, 2], ['5.10b', 18, 7], ['5.10b', 23, 8]], '김상태', {
    sources: B7,
    check: conflict('1·2피치는 일치', ['3피치', ['5.10b', ['board']], ['5.10a/b', ['old2007']]]),
  }),
  mp(7, '슬롯머신', [['5.6', 13, 2], ['5.11a', 15, 8], ['5.10a', 23, 9]], '서강호', {
    sources: B7,
    check: confirmed('크럭스(5.11a) 일치. 2007년 자료는 5.11a 한 피치(15m)만 기록'),
  }),
  mp(8, '목련이 피는 봄날', [['5.9', 18, 3], ['5.10d', 18, 5], ['5.10a', 23, 8]], '박용환 / 김영진', {
    sources: B7,
    check: conflict('1·2피치는 일치', ['3피치', ['5.10a', ['board']], ['5.10a/b', ['old2007']]]),
  }),
  mp(9, '(이름 미상)', [['5.7', 18, 3], ['5.10d', 18, 9], ['5.10a', 21, 6]], '서강호 / 유기훈', {
    sources: B,
    check: single('안내판의 루트 이름이 지워져 있음'),
  }),
  mp(10, '원주', [['5.7', 18, 4], ['5.10d', 18, 7], ['인공', 18, 8]], '김상태 / 서강호', {
    sources: B7,
    check: confirmed('1·2피치 난이도 일치. 3피치(인공)는 안내판에만 있음'),
  }),
  mp(11, '비오는 날에', [['5.10', 18, 4], ['5.10d', 18, 8]], '이승진', {
    sources: B7,
    check: conflict('2피치 난이도 차이가 큼 — 보수적으로 준비', ['1피치', ['5.10', ['board']], ['5.10a', ['old2007']]], ['2피치', ['5.10d', ['board']], ['5.11d', ['old2007']]]),
  }),
  sp(12, '남', '5.?', 11, 5, '전진택', { sources: B, check: single("안내판 난이도 칸이 지워져 '5'만 보임 — 현장 확인 필요") }),
  mp(13, '돌멩이 하나', [['5.9', 11, 4], ['5.12a', 17, 8]], '전진택', { sources: B7, check: confirmed() }),
  sp(14, '치악', '5.10a', 12, 4, '전진택', { sources: B, check: single() }),
  mp(15, '개혁', [['5.8', 12, 3], ['5.11b', 20, 9]], '서강호', {
    sources: B7,
    check: conflict(undefined, ['2피치', ['5.11b', ['board']], ['5.11c', ['old2007']]]),
  }),
  mp(16, '형수', [['5.8', 12, 3], ['5.11a', 20, 10]], '이승진', {
    sources: ['board', 'old2007', 'b2026'],
    check: conflict("최근 자료(안내판, 2026 블로그)는 5.11a. '형수 I'로도 부름", ['2피치', ['5.11a', ['board', 'b2026']], ['5.11d', ['old2007']]]),
  }),
  sp(17, '이안', '5.10a', 14, 5, '전진택', { sources: B, check: single() }),
]

// ── 주벽 우측 (18~37) ────────────────────────────────────────
const mainRight: Route[] = [
  sp(18, '혹', '5.10a', 20, 8, '이승진', { sources: B7, check: confirmed() }),
  sp(19, '엘리다', '5.10b', 18, 7, '이안식', { sources: ['board', 'old2007', 'b2026'], check: confirmed('입문자 인기 루트') }),
  sp(20, '독주', '5.10a', 17, 6, '이안식', { sources: B7, check: confirmed() }),
  sp(21, '별이 진다네', '5.10b', 20, 6, '정승권', { sources: B7, check: confirmed() }),
  sp(22, '형수 II', '5.12b/c', 16, 8, '이승진', { sources: ['board', 'old2007', 'b2026'], check: confirmed() }),
  sp(23, '챌린지', '5.13a/b', 15, 8, '장덕현', { sources: B, check: single() }),
  sp(24, '신토불이', '5.13a', 15, 7, '서강호', { sources: ['board', 'old2007', 'kormp'], check: confirmed() }),
  sp(25, '원골', '5.13a/b', 16, 8, '정승권 / 서강호', { sources: B7, check: confirmed("2007년 자료 이름 '원골길'") }),
  sp(26, '그린', '5.12c', 18, 7, '서강호', { sources: B7, check: confirmed() }),
  sp(27, '1004', '5.12d', 18, 9, '서강호', {
    sources: ['board', 'old2007', 'kormp'],
    check: conflict('안내판과 2007년 자료가 일치 (5.12d)', ['난이도', ['5.12d', ['board', 'old2007']], ['5.13c/d', ['kormp']]]),
  }),
  sp(28, '물결', '5.12a', 18, 10, '서강호', { sources: B7, check: confirmed() }),
  sp(29, 'YS', '5.12b', 20, 9, '서강호', { sources: B7, check: confirmed() }),
  sp(30, '허니문', '5.11d', 20, 9, '서강호', { sources: ['board', 'old2007', 'b2026'], check: confirmed() }),
  sp(31, '12월5일', '5.10a', 18, 7, '서강호', { sources: B7, check: confirmed() }),
  sp(32, '깍쟁이', '5.10b', 18, 7, '이승진', { sources: ['board', 'old2007', 'b2026'], check: confirmed('입문자 인기 루트') }),
  sp(33, '두리', '5.10a', 18, 7, '서강호', { sources: B, check: single() }),
  sp(34, '흐르는 시간속에', '5.10c', 18, 6, '이승진', { sources: B7, check: confirmed() }),
  sp(35, '고독', '5.10a/b', 10, 5, '한인숙', {
    sources: B7,
    check: { status: 'confirmed', variants: [{ label: '개척자', values: [{ value: '한인숙', sources: ['board'] }, { value: '이승진', sources: ['old2007'] }] }] },
  }),
  sp(36, '독종', '5.9', 15, 5, '한인숙', { sources: B7, check: confirmed() }),
  mp(37, '간현암 리지', [['5.9', 10, 4], ['5.10', 20, 5], ['5.8', 100]], '서강호 / 정이천', {
    sources: B7,
    notes: '3피치는 능선을 따라 약 100m',
    check: conflict(undefined, ['2피치', ['5.10', ['board']], ['5.9', ['old2007']]]),
  }),
]

const ridgeLine: TopoLine = {
  routeId: 'r37',
  points: [[0.88, 0.93], [0.89, 0.83], [0.895, 0.74], [0.89, 0.62], [0.86, 0.52], [0.8, 0.4], [0.7, 0.27], [0.55, 0.16], [0.38, 0.08]],
  belays: [2, 4],
}

// ── 숨은벽 ──────────────────────────────────────────────────
const hidden: Route[] = [
  sp(1, '백호', '5.11a', 8, 4, '이건섭', { prefix: 'h', sources: B7, check: confirmed() }),
  sp(2, '이라', '5.10a', 8, 5, '이건섭', { prefix: 'h', sources: B7, check: confirmed() }),
  sp(3, '도새기', '5.10d', 8, 3, '이건섭', { prefix: 'h', sources: B7, check: confirmed() }),
  sp(4, '아라', '5.10c/d', 9, 4, '이건섭', { prefix: 'h', sources: B7, check: confirmed() }),
  sp(5, '미완성', '5.10c', 9, 3, '김석년', { prefix: 'h', sources: B7, check: confirmed() }),
  sp(6, '만건', '5.11a', 30, 5, '이건섭', { prefix: 'h', sources: B7, check: confirmed() }),
  sp(7, '만경', '5.10b', 30, 5, '이건섭', { prefix: 'h', sources: B7, check: confirmed() }),
]

// ── 좌벽 ────────────────────────────────────────────────────
const left: Route[] = [
  sp(1, '바라사부', '5.10c', 10, 1, '김상태', { prefix: 'l', sources: B7, notes: '볼트 1개 — 2007년 자료는 프렌드 2호 사용 표기', check: confirmed() }),
  sp(2, '실수연발', '5.10b', 15, 6, '조인순', { prefix: 'l', sources: B7, check: confirmed() }),
  sp(3, '금메달', '5.11a', 15, 6, '서강호', { prefix: 'l', sources: B7, check: confirmed() }),
  sp(4, '가인', '5.9', 15, 6, '서강호', {
    prefix: 'l',
    sources: B7,
    check: conflict(undefined, ['난이도', ['5.9', ['board']], ['5.10a', ['old2007']]], ['개척자', ['서강호', ['board']], ['조영순', ['old2007']]]),
  }),
  sp(5, '탄생', '5.9', 15, 6, '서강호', {
    prefix: 'l',
    sources: B7,
    check: { status: 'confirmed', variants: [{ label: '개척자', values: [{ value: '서강호', sources: ['board'] }, { value: '임형택', sources: ['old2007'] }] }] },
  }),
  sp(6, '퓨전10,11', '5.10d', 10, 5, '임형택', { prefix: 'l', sources: B, check: single() }),
  sp(7, '땡벌', '5.12d', 12, 7, '전진택', { prefix: 'l', sources: B, check: single() }),
]

// ── 하늘벽 ──────────────────────────────────────────────────
const sky: Route[] = [
  mp(1, '십년이 지난 후에', [['5.11c', 14, 10], ['5.10b', 20, 10], ['5.10d', 18, 10], ['5.10a', 20, 8]], '볼트락클럽', { prefix: 's', sources: B, check: single() }),
  mp(2, '알파40', [['5.10c', 14, 8], ['5.10b', 20, 11], ['5.12a/b', 18, 9], ['5.10a', 20, 8]], '볼트락클럽', { prefix: 's', sources: B, check: single() }),
  mp(3, '개미둥지 크랙', [['5.8', 13, 1], ['인공', 8, undefined, '캠 5개'], ['5.10a', 14, 6]], '서강호 / 정이천', {
    prefix: 's',
    sources: B7,
    notes: '2피치 크랙 구간 — 캠(프렌드) 필요',
    check: conflict(
      '피치별 난이도가 자료마다 크게 다름',
      ['1피치', ['5.8', ['board']], ['5.10a', ['old2007']]],
      ['2피치', ['인공 (캠 5)', ['board']], ['5.11d (프렌드 다수)', ['old2007']]],
      ['3피치', ['5.10a', ['board']], ['5.10c', ['old2007']]],
      ['개척자', ['서강호 / 정이천', ['board']], ['김상태 / 서강호', ['old2007']]],
    ),
  }),
  mp(4, '발칸', [['5.10a', 12, 7], ['5.9', 10, 5]], '김상태 / 이건섭', {
    prefix: 's',
    sources: B,
    check: single("2007년 자료의 '신장개업'(1P 5.10a, 2P 5.9)과 피치 구성이 같음 — 같은 루트인지 확인 필요"),
  }),
  mp(5, '겨울이 오는 길목', [['5.10b', 11, 6], ['5.8', 10, 5]], '서강호 / 신영조', {
    prefix: 's',
    sources: B7,
    check: conflict(undefined, ['2피치', ['5.8', ['board']], ['5.10a', ['old2007']]], ['1피치 길이', ['11m', ['board']], ['18m', ['old2007']]]),
  }),
  mp(6, 'VIP', [['5.10a', 10, 5], ['5.10b', 18, 9]], '임형택 / 서강호', { prefix: 's', sources: B, check: single() }),
  sp(7, '마누라', '5.10b', 18, 8, '김순봉 / 민영선', {
    prefix: 's',
    sources: B7,
    check: confirmed('1피치 일치. 2007년 자료에는 2피치(5.8, 10m)도 있음'),
  }),
]

// ── 우벽 ────────────────────────────────────────────────────
const right: Route[] = [
  sp(1, '미래도', '5.9', 21, 6, '이건섭', {
    prefix: 'w',
    sources: B7,
    check: { status: 'confirmed', variants: [{ label: '개척자', values: [{ value: '이건섭', sources: ['board'] }, { value: '김은희', sources: ['old2007'] }] }] },
  }),
  sp(2, '만남', '5.10', 19, 5, '이승진', { prefix: 'w', sources: B7, check: confirmed('2007년 자료는 5.10a') }),
  sp(3, '입영전야', '5.9', 18, 4, '서강호', {
    prefix: 'w',
    sources: B7,
    check: { status: 'confirmed', variants: [{ label: '개척자', values: [{ value: '서강호', sources: ['board'] }, { value: '김민영', sources: ['old2007'] }] }] },
  }),
]

// ── 여심바위 ────────────────────────────────────────────────
const yeosim: Route[] = [
  sp(1, '텐 시작', '5.10a', 17, 7, '이관희', { prefix: 'y', sources: B, check: single() }),
  sp(2, '송이송이', '5.10b', 17, 8, '송순남', { prefix: 'y', sources: B, check: single() }),
  sp(3, '삼손', '5.10d', 17, 10, '서강호', { prefix: 'y', sources: B, check: single() }),
  sp(4, '젠틀맨', '5.10a', 16, 6, '주봉길', { prefix: 'y', sources: B, check: single() }),
  sp(5, '일치월장', '5.10a', 18, 8, '서강호', { prefix: 'y', sources: B, check: single() }),
  sp(6, '사나이', '5.10a', 20, 8, '서강호', { prefix: 'y', sources: B, check: single() }),
  sp(7, '봄길', '5.10b', 26, 11, '김미영', { prefix: 'y', sources: B, check: single() }),
  sp(8, '등반여신', '5.10c', 25, 11, '이상미', { prefix: 'y', sources: B, check: single() }),
]

const L = (routeId: string, points: [number, number][], belays?: number[]): TopoLine => ({ routeId, points, belays })

export const ganhyeon: Crag = {
  id: 'ganhyeon',
  name: '간현암',
  region: '강원',
  address: '강원 원주시 지정면 간현리 산116-1 (간현관광지 · 간현암벽공원)',
  location: { lat: 37.361, lng: 127.82, approximate: true },
  styles: ['sport', 'multipitch'],
  description:
    '섬강변의 대표적인 하드프리(스포츠) 암장. 주벽 37개 루트와 숨은벽·좌벽·하늘벽·우벽·여심바위로 이루어져 있다. 5.8 입문 루트부터 5.13 루트, 2~4피치 멀티피치까지 있다.',
  approach: '소금산그랜드밸리 주차장(원주시 소금산길 21-2)에서 관광지 안 평지를 따라 도보 15~20분',
  parking:
    '소금산그랜드밸리 주차장이 일반적. 암장 가까이는 소금산 민박(지정면 장지길 125-7) 쪽 강변 공터. 여심바위→간현암 차량 통행로는 폐쇄(2024년 11월 기준), 도보는 가능',
  cautions: [
    '로프 45m 이상 권장 (자료에 따라 50~60m)',
    '관광지 안이라 주말·성수기에 관광객이 많음 — 하강·낙석 주의',
    '멀티피치 일부 피치는 인공등반·캠(프렌드) 필요',
    '안내판 문의: 원주클라이머스 033-761-4177',
  ],
  updatedAt: '2026-12-02',
  sources: [
    {
      id: 'board',
      kind: 'board',
      title: '간현암벽공원 현장 안내판 (원주클라이머스 제작)',
      url: 'https://m.blog.naver.com/kyutang87/224093889704',
      author: '안내판 사진: 규탱',
      date: '2025-11-30',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '루트명·피치별 난이도·길이·볼트·개척자의 기준 자료. 블로그에 실린 안내판 사진으로 판독',
    },
    {
      id: 'b2025',
      kind: 'blog',
      title: '[간현암장]정보 개념도, 주차 등',
      url: 'https://m.blog.naver.com/guddyd5421/224091461488',
      author: '최형용',
      date: '2025-11-28',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '안내판 사진(같은 판), 주차·로프 길이 정보',
    },
    {
      id: 'b2024',
      kind: 'blog',
      title: '간현암벽공원 강원도 원주 리드 클라이밍 (어프로치, 개념도, 가는길)',
      url: 'https://m.blog.naver.com/growing_island/223580120614',
      author: '다이브',
      date: '2024-09-11',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '안내판 사진, 주차장·어프로치 정보',
    },
    {
      id: 'old2007',
      kind: 'blog',
      title: '간현암 개요 (루트 목록)',
      url: 'https://m.blog.naver.com/pk114j/10018227205',
      author: '선객',
      date: '2007-06',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '독립된 과거 루트 목록 — 교차 확인용. 일부 루트는 이후 재평가·추가·이름 변경된 것으로 보임',
    },
    {
      id: 'b2026',
      kind: 'blog',
      title: '원주 간현암벽공원 간현암장 개념도 주차 어프로치',
      url: 'https://m.blog.naver.com/onulbawi/224380021259',
      author: '오늘바위',
      date: '2026-08-16',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '대표 루트 난이도(엘리다, 깍쟁이, 허니문, 형수 I·II)',
    },
    {
      id: 'kormp',
      kind: 'web',
      title: '산악정보 — 원주 간현암',
      url: 'http://kormp.co.kr/kmpdb/6343',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '검색 요약으로만 확인(신토불이 5.13a, 1004 5.13c/d). 사이트 직접 접속 불가',
    },
    {
      id: 'b2024b',
      kind: 'blog',
      title: '강원도 원주 암벽등반 간현암 개념도 여심바위 주차 후 도보 어프로치',
      url: 'https://m.blog.naver.com/caramelsnow/223670588980',
      author: '바위타는 은설',
      date: '2024-11-23',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '여심바위 주차 후 도보 어프로치, 차량 통행로 폐쇄 정보',
    },
  ],
  sectors: [
    {
      id: 'main-1',
      name: '주벽 ① 1~10',
      description: '주벽 맨 왼쪽. 2~4피치 멀티피치가 모여 있다 (1·3번은 싱글피치)',
      topo: { aspect: 0.9, lines: autoLines(mainLeft.slice(0, 10), { x0: 0.08, x1: 0.92, bottom: 0.94, top: 0.06, maxLen: 60, fan: -0.04, sway: 0.01 }) },
      routes: mainLeft.slice(0, 10),
    },
    {
      id: 'main-2',
      name: '주벽 ② 11~17',
      description: '2피치 루트 위주 (1피치 5.8~5.10 + 2피치 5.10d~5.12a)',
      topo: { aspect: 1.15, lines: autoLines(mainLeft.slice(10), { x0: 0.1, x1: 0.9, bottom: 0.93, top: 0.1, maxLen: 37, sway: 0.01 }) },
      routes: mainLeft.slice(10),
    },
    {
      id: 'main-3',
      name: '주벽 ③ 18~27',
      description: '15~20m 싱글피치 하드프리. 엘리다·형수 II·신토불이·1004 등',
      topo: { aspect: 1.35, lines: autoLines(mainRight.slice(0, 10), { x0: 0.07, x1: 0.93, bottom: 0.93, top: 0.12, maxLen: 20, sway: 0.008 }) },
      routes: mainRight.slice(0, 10),
    },
    {
      id: 'main-4',
      name: '주벽 ④ 28~37 · 간현암 리지',
      description:
        "허니문·깍쟁이 등 싱글피치와 능선을 따라 오르는 간현암 리지(37번). 2007년 자료에 있던 '딥세븐'(5.12a)·'딥식스'(5.12d)는 현재 안내판에 없음 — 현장 확인 필요",
      topo: {
        aspect: 1.35,
        lines: [...autoLines(mainRight.slice(10, 19), { x0: 0.06, x1: 0.72, bottom: 0.93, top: 0.45, maxLen: 20, sway: 0.008 }), ridgeLine],
      },
      routes: mainRight.slice(10),
    },
    {
      id: 'hidden',
      name: '숨은벽',
      description: '주벽 위쪽. 8~9m 짧은 루트 5개와 30m 루트 2개',
      topo: {
        aspect: 1.29,
        lines: [
          L('h1', [[0.376, 0.92], [0.372, 0.65], [0.372, 0.385]]),
          L('h2', [[0.452, 0.92], [0.458, 0.6], [0.468, 0.306]]),
          L('h3', [[0.511, 0.93], [0.522, 0.6], [0.54, 0.27]]),
          L('h4', [[0.565, 0.93], [0.56, 0.68], [0.572, 0.45], [0.583, 0.235]]),
          L('h5', [[0.647, 0.945], [0.672, 0.58], [0.65, 0.275]]),
          L('h6', [[0.718, 0.945], [0.726, 0.6], [0.735, 0.28]]),
          L('h7', [[0.8, 0.93], [0.81, 0.62], [0.797, 0.33]]),
        ],
      },
      routes: hidden,
    },
    {
      id: 'left',
      name: '좌벽',
      topo: {
        aspect: 1.24,
        lines: [
          L('l1', [[0.199, 0.705], [0.21, 0.55], [0.227, 0.368]]),
          L('l2', [[0.259, 0.758], [0.282, 0.52], [0.309, 0.293]]),
          L('l3', [[0.306, 0.775], [0.336, 0.53], [0.362, 0.293]]),
          L('l4', [[0.352, 0.798], [0.382, 0.55], [0.404, 0.3]]),
          L('l5', [[0.404, 0.826], [0.43, 0.57], [0.461, 0.32]]),
          L('l6', [[0.487, 0.874], [0.56, 0.807], [0.645, 0.667]]),
          L('l7', [[0.593, 0.896], [0.617, 0.763], [0.738, 0.518]]),
        ],
      },
      routes: left,
    },
    {
      id: 'sky',
      name: '하늘벽',
      description: '좌벽과 우벽 사이. 1·2번은 4피치, 3~6번은 2~3피치',
      topo: {
        aspect: 1.46,
        lines: [
          L('s1', [[0.193, 0.974], [0.24, 0.763], [0.297, 0.518], [0.419, 0.509], [0.443, 0.36], [0.491, 0.184]], [1, 2, 4]),
          L('s2', [[0.243, 0.974], [0.29, 0.768], [0.35, 0.53], [0.46, 0.53], [0.485, 0.37], [0.53, 0.19]], [1, 2, 4]),
          L('s3', [[0.74, 0.47], [0.7, 0.4], [0.69, 0.31], [0.75, 0.26], [0.79, 0.2], [0.8, 0.12]], [2, 4]),
          L('s4', [[0.8, 0.46], [0.805, 0.33], [0.83, 0.2], [0.835, 0.12]], [1]),
          L('s5', [[0.85, 0.45], [0.85, 0.32], [0.87, 0.21], [0.87, 0.13]], [1]),
          L('s6', [[0.9, 0.44], [0.895, 0.31], [0.905, 0.2], [0.905, 0.14]], [1]),
          L('s7', [[0.95, 0.33], [0.945, 0.24], [0.94, 0.15]]),
        ],
      },
      routes: sky,
    },
    {
      id: 'right',
      name: '우벽',
      topo: {
        aspect: 1.01,
        lines: [
          L('w1', [[0.475, 0.928], [0.383, 0.77], [0.369, 0.511], [0.383, 0.223], [0.411, 0.04]]),
          L('w2', [[0.53, 0.921], [0.447, 0.77], [0.433, 0.511], [0.454, 0.252], [0.461, 0.079]]),
          L('w3', [[0.6, 0.873], [0.505, 0.741], [0.495, 0.511], [0.518, 0.252], [0.514, 0.094]]),
        ],
      },
      routes: right,
    },
    {
      id: 'yeosim',
      name: '여심바위',
      description: '간현암에서 원재터널 방향으로 떨어진 별도 바위. 5.10a~c 위주로 입문·중급자에게 좋음',
      topo: {
        aspect: 1.215,
        lines: [
          L('y1', [[0.068, 0.869], [0.128, 0.647], [0.196, 0.397]]),
          L('y2', [[0.115, 0.871], [0.206, 0.578], [0.237, 0.4]]),
          L('y3', [[0.191, 0.879], [0.241, 0.681], [0.281, 0.397]]),
          L('y4', [[0.655, 0.909], [0.657, 0.647], [0.633, 0.5]]),
          L('y5', [[0.732, 0.898], [0.723, 0.647], [0.667, 0.429]]),
          L('y6', [[0.795, 0.874], [0.752, 0.612], [0.695, 0.357]]),
          L('y7', [[0.855, 0.869], [0.785, 0.612], [0.738, 0.353]]),
          L('y8', [[0.915, 0.86], [0.837, 0.647], [0.78, 0.388]]),
        ],
      },
      routes: yeosim,
    },
  ],
}
