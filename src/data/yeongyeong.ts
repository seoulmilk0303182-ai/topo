import { autoLines, confirmed, conflict, sp } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/**
 * 대구 연경 도약대 암장
 * 기준: 현장 안내판(Black Diamond 후원, 2026 블로그 사진)과 같은 번호 체계의 루트표 B.
 * 비교: 같은 카페 글에 함께 실린 옛 루트표 A (2010, 번호 체계가 다름).
 * 대부분 루트는 두 표가 일치해 '교차 확인'으로, 값이 다르면 두 값을 모두 남겼다.
 */
const SRC = ['board', 'tblA']
const R = (n: number, name: string, grade: string, len: number | undefined, bolts: number, fa: string, check = confirmed(), notes?: string): Route =>
  sp(n, name, grade, len, bolts, fa || undefined, { prefix: 'k', sources: SRC, check, notes })

const front: Route[] = [
  R(1, '쉬운길', '5.9', 8, 3, '파워클라이밍센터', confirmed()),
  R(2, '무지개', '5.10b', 11, 3, '극등회', confirmed()),
  R(3, '갈라진 세상', '5.8', 11, 4, '박본현,권종국', confirmed()),
  R(3.5, '바위를 좋아하는 사람들', '5.12a', 11, 5, '파워클라이밍센터', confirmed(), '안내판 번호 3-1'),
  R(4, '횡단도로', '5.11a', 18, 6, '극등회', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.11a', ['board']], ['5.11b', ['tblA']]], ['길이', ['18m', ['board']], ['14m', ['tblA']]])),
  R(5, '때빵', '5.9', 12, 4, '박본현,권종국', confirmed()),
  R(6, '날개변형', '5.12b', 10, 6, '파워', confirmed()),
  R(7, '날개', '5.11c', 9, 5, '극등회', confirmed()),
  R(8, '등용문', '5.10c', 14, 5, '극등회', conflict('현재 안내판 값을 대표로 표시', ['길이', ['14m', ['board']], ['11m', ['tblA']]])),
  R(9, '탈춤', '5.11a', 14, 5, '극등회', conflict('현재 안내판 값을 대표로 표시', ['길이', ['14m', ['board']], ['11m', ['tblA']]])),
  R(10, '미리내', '5.10d', 15, 6, '산악회미리내', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10d', ['board']], ['5.10c', ['tblA']]], ['길이', ['15m', ['board']], ['11m', ['tblA']]])),
  R(11, '무명길', '5.12a', 15, 5, '', conflict('현재 안내판 값을 대표로 표시', ['길이', ['15m', ['board']], ['11m', ['tblA']]])),
]
const side: Route[] = [
  R(12, '오리알', '5.10b', 11, 3, '극등회', confirmed()),
  R(13, '초보운전', '5.9', 11, 3, '극등회', confirmed()),
  R(14, '거짓말', '5.10c', 11, 3, '극등회', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10c', ['board']], ['5.10a', ['tblA']]])),
]
const yong1: Route[] = [
  R(15, '아이고허리야', '5.10d', 12, 5, '박본현,권종국', confirmed()),
  R(16, '미루어짐작', '5.10c', 12, 5, '박본현,권종국', confirmed()),
  R(17, '에어서플라이', '5.11a', 10, 5, '박본현,권종국', confirmed()),
  R(18, '이륙2', '5.11c', 9, 4, '박본현,권종국', confirmed()),
  R(19, '40대의 기수', '5.10a', 9, 4, '박본현,권종국', conflict('현재 안내판 값을 대표로 표시', ['볼트', ['4개', ['board']], ['9개', ['tblA']]])),
]
const yong2: Route[] = [
  R(20, '날은 흐리고 비는 내리는데', '5.10d', 10, 4, '', confirmed()),
  R(21, '미친놈', '5.11c', 11, 4, '박본현,권종국', confirmed()),
  R(22, '만세', '5.11c', 12, 4, '박본현,권종국', confirmed()),
  R(23, '+1-1=0', '5.11b', 10, 4, '박본현,권종국', confirmed()),
  R(24, '이지', '5.11d', 10, 4, '박본현,권종국', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.11d', ['board']], ['5.11c', ['tblA']]])),
]
const go: Route[] = [
  R(25, '에로스', '5.7', 10, 4, '성상용', confirmed()),
  R(26, '쌍바위 좌', '5.8', 8, 3, '성상용', confirmed()),
  R(27, '쌍바위 우', '5.8', 8, 3, '성상용', confirmed()),
  R(28, '진혼곡', '5.10c', 20, 8, '박본현,권종국', confirmed()),
  R(29, 'Taegu Sport Climbing 96', '5.9', 20, 8, '박본현,권종국', confirmed()),
  R(30, '재주는 곰이넘고', '5.10c', 16, 5, '박본현,권종국', confirmed()),
  R(31, '마빡길', '5.10a', 18, 5, '미리내', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10a', ['board']], ['5.9', ['tblA']]])),
  R(32, '안일97', '5.11a', 10, 4, '안일', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.11a', ['board']], ['5.10d', ['tblA']]], ['볼트', ['4개', ['board']], ['3개', ['tblA']]])),
  R(33, '4인방', '5.10d', 8, 3, '안일', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10d', ['board']], ['5.11a', ['tblA']]], ['볼트', ['3개', ['board']], ['4개', ['tblA']]])),
  R(34, '레옹백', '5.10a', 13, 5, '박본현,권종국', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10a', ['board']], ['5.10b', ['tblA']]])),
  R(35, '여탕', '5.10a', 15, 5, '박본현,권종국', confirmed()),
  R(36, '미완성', '5.9', 15, 5, '박본현,권종국', confirmed()),
  R(37, '때빵', '5.9', 15, 5, '박본현,권종국', confirmed()),
  R(38, '민들레꽃처럼살아야한다', '5.10a', 15, 5, '', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10a', ['board']], ['5.10b', ['tblA']]])),
  R(39, '홀로서기', '5.10a', 15, 5, '박본현,권종국', confirmed()),
  R(40, '마지막길', '5.10c', 10, 4, '안일', confirmed()),
  R(41, '청산이 소리쳐 부르거든', '5.10d', 18, 5, '', confirmed()),
  R(42, '직벽등인', '5.10b', 16, 6, '박본현,권종국', confirmed()),
  R(43, '자유를 찾아서', '5.12a', 16, 6, '극등회', confirmed()),
  R(44, '화려한 출발', '5.10c', 16, 6, '박본현,권종국', confirmed()),
  R(45, '보물찾기', '5.10a', 16, 6, '박본현,권종국', confirmed()),
  R(46, '빠삐용', '5.11b', 10, 5, '극등회', confirmed()),
  R(47, '로빈슨 크루소', '5.11d', 10, 5, '극등회', confirmed()),
  R(48, '데드포인트', '5.13a', 10, 6, '박본현,권종국', confirmed()),
  R(49, '솟구쳐 일어서라', '5.11c', 10, 5, '박본현,권종국', confirmed()),
  R(50, '보물섬', '5.10a', 11, 5, '박본현,권종국', conflict('현재 안내판 값을 대표로 표시', ['난이도', ['5.10a', ['board']], ['5.10c', ['tblA']]])),
]
const src = (id: string, kind: Source['kind'], title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind, title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})
const lay = (rs: Route[], maxLen: number) => autoLines(rs, { x0: 0.06, x1: 0.94, bottom: 0.93, top: 0.12, maxLen, sway: 0.008 })

export const yeongyeong: Crag = {
  id: 'daegu-yeongyeong',
  name: '대구 연경 도약대 암장',
  region: '경상',
  address: '대구 북구 연경동 819 (연경체육공원 주차장 뒤)',
  location: { lat: 35.94, lng: 128.63, approximate: true },
  styles: ['sport'],
  description: '주차장 바로 뒤의 하드프리 암장. 도약대(정면·측면)·용바위·고바위에 50여 개 루트가 있다. 어프로치가 거의 없고 저녁에는 조명을 켤 수 있다.',
  approach: '연경체육공원 주차장 입구에서 보이는 낮은 산 왼쪽 끝 등산로 — 어프로치 거의 없음',
  parking: '연경체육공원 주차장 (화장실 있음)',
  cautions: ['주택가·체육공원 인접 — 소음 주의', '용바위·고바위 일부는 110~170° 오버행·천장'],
  updatedAt: '2026-12-02',
  sources: [
    src('board', 'board', '연경동 도약대 암장 현장 안내판 (Black Diamond 후원)', 'https://m.blog.naver.com/onulbawi/224466784701', '안내판 사진: 오늘바위', '2026-11-06', '루트 번호·이름·난이도·볼트·길이. 카페 글의 루트표 B와 번호·값 일치'),
    src('tblA', 'cafe', '대구 연경동 암장 개념도 — 옛 루트 난이도 표', 'https://cafe.daum.net/chuncle/Fh5a/36', '춘천클라이머스 카페 (미리내 재게시)', '2010-10-26', '같은 글의 두 번째 표(B)는 안내판과 같고, 첫 번째 표(A)는 번호 체계가 다른 옛 자료 — 비교용'),
    src('ohiim', 'blog', '대구 연경 도약대 암장 (개념도/하드프리/가는법)', 'https://m.blog.naver.com/ohiimliam/223291802712', 'ohiimliam', '2023-12-13', '주차·어프로치'),
  ],
  sectors: [
    { id: 'front', name: '도약대 정면 (1~11)', topo: { aspect: 1.4, lines: lay(front, 18) }, routes: front },
    { id: 'side', name: '도약대 측면 (12~14)', topo: { aspect: 1.4, lines: lay(side, 18) }, routes: side },
    { id: 'yong1', name: '용바위 1 (15~19)', description: '110~130° 오버행', topo: { aspect: 1.4, lines: lay(yong1, 18) }, routes: yong1 },
    { id: 'yong2', name: '용바위 2 (20~24)', topo: { aspect: 1.4, lines: lay(yong2, 18) }, routes: yong2 },
    { id: 'go1', name: '고바위 ① (25~34)', topo: { aspect: 1.4, lines: lay(go.slice(0, 10), 22) }, routes: go.slice(0, 10) },
    { id: 'go2', name: '고바위 ② (35~44)', topo: { aspect: 1.4, lines: lay(go.slice(10, 20), 22) }, routes: go.slice(10, 20) },
    { id: 'go3', name: '고바위 ③ (45~50)', description: '데드포인트(5.13a)·솟구쳐 일어서라 — 170° 천장', topo: { aspect: 1.4, lines: lay(go.slice(20), 22) }, routes: go.slice(20) },
  ],
}
