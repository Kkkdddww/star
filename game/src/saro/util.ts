// 사로 엔진이 쓰는 작은 도구 (사로 src/lib/data.ts에서 가져옴)
export function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** 명중 1발 점수: 1000 + 300(1 - t/T) + 100(1 - r/R) (서버 saro_submit과 같은 식) */
export function shotScore(t: number, T: number, r: number, R: number): number {
  return 1000 + 300 * Math.max(0, 1 - t / T) + 100 * Math.max(0, 1 - r / R);
}
/** 오늘의 사격 · 시험의 영점 오차 (시드가 같으면 모두 같다) */
export function seededZero(seed: number) {
  const r = mulberry32(seed);
  const s = () => (r() < 0.5 ? -1 : 1);
  return { x: s() * (4 + Math.floor(r() * 6)), y: s() * (4 + Math.floor(r() * 6)) };
}
/** 등급: 18발 특등 · 15발 1급 · 12발 2급 · 10발 3급 */
export function saroGrade(n: number): '특등' | '1급' | '2급' | '3급' | '불합격' {
  return n >= 18 ? '특등' : n >= 15 ? '1급' : n >= 12 ? '2급' : n >= 10 ? '3급' : '불합격';
}
