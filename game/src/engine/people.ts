// v3.6 이어지는 이야기: 기억되는 사람 · 평판
// 이름은 세상 시드로 정해서 오늘의 기수 · 대항전에서 모두 같은 사람을 만나요. 관계는 내 선택으로 −2 ~ +2.
import { GIVEN_NAMES, SURNAMES } from '../data/config';
import { createRng } from './rng';
import type { Officer, Style } from './types';
import { hasJong } from './text';

export type Role = 'sub' | 'boss' | 'mentor' | 'junior' | 'friend' | 'senior';
export const ROLES: Role[] = ['sub', 'boss', 'mentor', 'junior', 'friend', 'senior'];
export const ROLE_LABEL: Record<Role, string> = { sub: '부하 부사관', boss: '모셨던 상관', mentor: '교육 과정 교관', junior: '아끼던 후배', friend: '동기', senior: '선배' };
export interface Person { role: Role; name: string; rel: number; met: number }

/** 세상 시드로 정해지는 이름 (만나기 전에도 같은 이름) */
export function nameFor(seed: number, role: Role): string {
  const r = createRng(seed * 7 + ROLES.indexOf(role) * 1013 + 5);
  return r.pick(SURNAMES) + r.pick(GIVEN_NAMES);
}
/** 글에 들어가는 부름말: 박지훈 하사, 동기 김민수 … */
export function callName(role: Role, name: string): string {
  return role === 'sub' ? `${name} 하사` : role === 'boss' ? `${name} 소령` : role === 'mentor' ? `${name} 교관` : role === 'junior' ? `${name} 소위` : role === 'friend' ? `동기 ${name}` : `${name} 선배`;
}
export function personOf(o: Officer, role: Role): Person | undefined { return o.people?.find((p) => p.role === role); }
/** 만나거나 관계가 바뀜 */
export function relate(o: Officer, seed: number, role: Role, d: number, year: number): Person {
  o.people ??= [];
  let p = personOf(o, role);
  if (!p) { p = { role, name: nameFor(seed, role), rel: 0, met: year }; o.people.push(p); }
  p.rel = Math.max(-2, Math.min(2, p.rel + d));
  return p;
}
/** 관계 +2인 사람 한 명당 보직 희망 조사 점수 +2 (최대 +4) */
export const allyBonus = (o: Officer) => Math.min(4, (o.people ?? []).filter((p) => p.rel >= 2).length * 2);

// ── 평판: 결재 성향이 쌓이면 붙는 이름 ──
export const REPUTATION: Record<Style, { name: string; desc: string }> = {
  원칙: { name: '원칙주의자', desc: '규정대로 하는 사람' },
  소통: { name: '해결사', desc: '사람 사이를 푸는 사람' },
  도전: { name: '승부사', desc: '큰 걸 노리는 사람' },
  편법: { name: '요령꾼', desc: '빨리 끝내는 사람' },
};
/** 결재 6번 이상, 가장 많이 고른 성향이 40% 이상이고 2등보다 많으면 그 평판 */
export function reputationOf(o: Officer): Style | null {
  const c = o.styles ?? {};
  const list = (Object.entries(c) as [Style, number][]).sort((a, b) => b[1] - a[1]);
  const total = list.reduce((s, x) => s + x[1], 0);
  if (total < 6 || !list.length) return null;
  if (list[0][1] / total < 0.4 || (list[1] && list[1][1] === list[0][1])) return null;
  return list[0][0];
}
/** 평판과 같은 성향 결재는 확률 +3 ("익숙한 방식") */
export const REP_ODDS = 3;

/** 글 속 {사람}을 부름말로 바꾸고 뒤 조사를 맞춰요 (가/이, 는/은, 를/을, 와/과) */
const JOSA: Record<string, [string, string]> = { 가: ['이', '가'], 이: ['이', '가'], 는: ['은', '는'], 은: ['은', '는'], 를: ['을', '를'], 을: ['을', '를'], 와: ['과', '와'], 과: ['과', '와'] };
export function fillPerson(text: string, seed: number, role: Role | undefined): string {
  if (!role || !text.includes('{사람}')) return text;
  const who = callName(role, nameFor(seed, role));
  const jong = hasJong(who);
  return text.replace(/\{사람\}(이|가|은|는|을|를|와|과)?/g, (_, j?: string) => who + (j ? JOSA[j][jong ? 0 : 1] : ''));
}
