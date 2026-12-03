// v3.6 이야기 그래프 검사 (dialogue-systems: 막다른 길 · 도달 못 하는 노드). 실행: npx tsx test/stories.check.ts
import { CHOICES, CHOICE_BY_ID } from '../src/data/choices';
const errs: string[] = [];
const refs = new Set<string>();
for (const d of CHOICES) for (const o of d.options) for (const oc of [o.success, o.fail]) if (oc.chain) {
  refs.add(oc.chain);
  if (!CHOICE_BY_ID[oc.chain]) errs.push(`${d.id}/${o.key}: 없는 후속 ${oc.chain}`);
  else if (!CHOICE_BY_ID[oc.chain].chainOnly) errs.push(`${d.id}/${o.key}: 후속 ${oc.chain}이 chainOnly가 아님`);
}
const DIRECT = ['last_push'];   // prepareDesk가 직접 넣는 결재
for (const d of CHOICES.filter((x) => x.chainOnly)) if (!refs.has(d.id) && !DIRECT.includes(d.id)) errs.push(`도달 못 하는 후속: ${d.id}`);
for (const d of CHOICES.filter((x) => x.storyStart)) if (!d.options.some((o) => o.success.chain || o.fail.chain)) errs.push(`이어지지 않는 시작: ${d.id}`);
for (const d of CHOICES) { const txt = [d.body, ...d.options.flatMap((o) => [o.label, o.desc, o.success.text, o.fail.text])].join(' '); if (txt.includes('{사람}') && !d.person) errs.push(`{사람}이 있는데 person 없음: ${d.id}`); }
const ids = CHOICES.map((d) => d.id); const dup = ids.filter((x, i) => ids.indexOf(x) !== i); if (dup.length) errs.push(`중복 id: ${dup.join(', ')}`);
console.log(`시작 ${CHOICES.filter((d) => d.storyStart).length} · 후속 ${CHOICES.filter((d) => d.chainOnly).length} · 평판 ${CHOICES.filter((d) => d.when.rep).length} · 전체 결재 ${CHOICES.length}`);
console.log(errs.length ? errs.join('\n') : '문제 없음');
if (errs.length) (globalThis as any).process.exit(1);
