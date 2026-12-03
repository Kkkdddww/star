// v3.5 사격장: 사로 측정사격을 말뚝 로비의 탭으로.
// 서버: SQL 2026-12-02_v3.5_saro (saro_start · saro_submit · saro_board · saro_today). SQL 전에는 "준비 중"으로 보여요.
import { createEngine, type EngineConfig, type EngineResult } from '../saro/engine';
import { saroGrade, seededZero } from '../saro/util';
import { cleanNick } from '../data/banned';
import { myId, saroBoard, saroStart, saroSubmit, saroToday, SaroMissing, type SaroMode, type SaroResult, type SaroRow } from '../net/api';
import { invalidate, load, refresh } from './social';
import { nameOf, teamTag } from './contest';
import { hobongOf } from '../engine/hobong';
import { track } from '../net/analytics';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const DAILY_LIMIT = 3;
const DIST_NAME: Record<number, string> = { 100: '가까운 표적', 150: '중간 표적', 200: '먼 표적', 250: '가장 먼 표적' };
const MODE_NAME: Record<SaroMode, string> = { daily: '오늘의 사격', normal: '일반 사격', streak: '연속사격', exam: '특등사수 시험' };

// ── 이 기기 저장: 영점 · 최고 기록 (서버가 없어도 연습은 돼요) ──
interface Local { zero: { x: number; y: number } | null; zeroDay: string; bestRange: number; bestStreak: number }
const KEY = 'malttuk-saro-v1';
function local(): Local {
  try { return { zero: null, zeroDay: '', bestRange: -1, bestStreak: 0, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { zero: null, zeroDay: '', bestRange: -1, bestStreak: 0 }; }
}
function saveLocal(f: (l: Local) => void) { const l = local(); f(l); try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* 무시 */ } }
const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

export const rg = {
  tab: 'd' as 'd' | 'n' | 's',
  result: null as null | { mode: SaroMode; res: EngineResult; srv: SaroResult | null; err: string | null; attempt: number },
  board: 'daily' as 'daily' | 'streak' | 'weekly',
};
let engine: ReturnType<typeof createEngine> | null = null;

// ── 로비 ──
const missing = (e: { state: string; msg?: string }) => e.state === 'error' && /준비 중/.test(e.msg ?? '');
function boardRow(r: SaroRow, streak: boolean): string {
  const v = streak ? `${r.streak ?? 0}연속` : saroGrade(r.hits ?? 0);
  const sub = streak ? `이번 주 ${r.attempts}판` : `${r.hits}/20 · 평균 ${r.avg_time ? r.avg_time.toFixed(1) : '-'}초`;
  // v3.5.3 커리어 순위처럼: 누르면 인사기록카드, 이름 옆 기수 약장 · 호봉
  const hb = r.xp && r.xp > 0 ? `<span class="hbt">${hobongOf(r.xp).level}호봉</span>` : '';
  const name = r.nickname ? esc(nameOf(r.user_id, cleanNick(r.nickname))) : '익명 사수';
  const inner = `<span class="no">${r.rank}</span><span class="g"><b>${name}${hb}${r.nickname ? teamTag(r.user_id) : ''}${r.exam ? ' <span class="chip">명사수</span>' : ''}${r.is_me ? ' <span class="chip on">나</span>' : ''}</b><span>${sub}</span></span><span class="rv">${v}</span>`;
  return r.nickname ? `<button class="rrow ${r.is_me ? 'me' : ''}" data-act="open-person" data-v="${r.user_id}">${inner}</button>` : `<div class="rrow ${r.is_me ? 'me' : ''}">${inner}</div>`;
}
function top3(board: 'daily' | 'streak' | 'weekly'): { html: string; total: number | null } {
  const st = load(`saro:board:${board}:3`, () => saroBoard(board, 3));
  if (st.state === 'loading') return { html: '<p class="sub" style="padding:8px 0">불러오는 중이에요…</p>', total: null };
  if (st.state === 'error') return { html: `<p class="sub" style="padding:8px 0">${missing(st) ? '사격장 서버를 준비하고 있어요' : '순위를 불러오지 못했어요'}</p>`, total: null };
  const rows = st.data;
  if (!rows.length) return { html: '<p class="sub" style="padding:8px 0">아직 쏜 사람이 없어요. 첫 기록을 남겨 보세요</p>', total: 0 };
  const top = rows.filter((r) => r.rank <= 3).slice(0, 3);
  const me = rows.find((r) => r.is_me && r.rank > 3);
  return { html: [...top, ...(me ? [me] : [])].map((r) => boardRow(r, board === 'streak')).join(''), total: rows[0].total };
}

export function rangeLobby(): string {
  const l = local();
  const signed = !!myId();
  const td = signed ? load(`saro:today:${kstDay()}`, saroToday) : null;
  const t = td?.state === 'ok' ? td.data : null;
  const used = t?.daily_used ?? 0;
  const left = Math.max(0, DAILY_LIMIT - used);
  const tile = (k: 'd' | 'n' | 's', kind: string, name: string, sub: string) => `<button class="tile ${rg.tab === k ? 'on' : ''}" data-act="rg-tab" data-v="${k}"><span class="ic">${kind}</span><b>${name}</b><span class="s">${sub}</span></button>`;
  const tiles = `<div class="tiles">
    ${tile('d', '매일', '오늘의 사격', left ? `<span class="todo">${left}번 남음</span>` : '오늘 끝 · 내일 다시')}
    ${tile('n', '언제나', '일반 사격', l.zero ? '저장된 영점' : '영점부터')}
    ${tile('s', '매주', '연속사격', t?.week_streak ? `이번 주 ${t.week_streak}연속` : l.bestStreak ? `최고 ${l.bestStreak}연속` : '빗나가면 끝')}
  </div>`;
  let doc = '';
  if (rg.tab === 'd') {
    const b = top3('daily');
    const dots = Array.from({ length: DAILY_LIMIT }, (_, i) => (i < used ? '●' : '○')).join(' ');
    doc = `<section class="doc lcard"><div class="hd">
      <div class="dn">사격 명령 · 제${kstDay().replace(/-/g, '').slice(0, 4)}-${kstDay().replace(/-/g, '').slice(4)}호 · 오늘 24시 마감</div>
      <div class="tt">오늘의 사격<em>같은 영점 · 같은 표적</em></div>
      <p class="ds">하루 3번 · 그날 최고 기록으로 순위</p>
    </div><div class="bd">
      <div class="kv"><span>오늘 쏜 횟수</span><b>${dots}&nbsp; ${used}번 / ${DAILY_LIMIT}번</b></div>
      ${t?.daily_best != null ? `<div class="kv"><span>오늘 내 최고</span><b>${t.daily_best} / 20 · ${saroGrade(t.daily_best)}</b></div>` : ''}
      <div class="lk"><span>오늘 순위${b.total ? ` · ${b.total}명 사격` : ''}</span><a data-act="rg-board" data-v="daily">전체 ›</a></div>
      ${b.html}
      <button class="btn" data-act="rg-play" data-v="daily" ${left ? '' : 'disabled'}>${left ? (used ? `오늘의 사격 · ${used + 1}번째` : '오늘의 사격 시작하기') : '내일 0시에 다시 열려요'}</button>
    </div></section>`;
  } else if (rg.tab === 'n') {
    const b = top3('weekly');
    doc = `<section class="doc lcard"><div class="hd">
      <div class="dn">연습 사격 · 횟수 제한 없음</div>
      <div class="tt">일반 사격<em>이번 주 순위</em></div>
      <p class="ds">영점은 이 기기에 저장돼요. 하루가 지나면 조금 틀어져요</p>
    </div><div class="bd">
      <div class="kv"><span>내 최고 기록</span><b>${l.bestRange >= 0 ? `${l.bestRange} / 20 · ${saroGrade(l.bestRange)}` : '아직 없음'}</b></div>
      <div class="lk"><span>이번 주 순위${b.total ? ` · ${b.total}명` : ''}</span><a data-act="rg-board" data-v="weekly">전체 ›</a></div>
      ${b.html}
      <button class="btn" data-act="rg-play" data-v="normal">${l.zero ? '저장된 영점으로 바로 쏘기' : '영점부터 잡고 시작'}</button>
      ${l.zero ? '<button class="link" data-act="rg-play" data-v="rezero" style="width:100%;margin-top:6px">영점 다시 잡고 쏘기</button>' : ''}
    </div></section>`;
  } else {
    const b = top3('streak');
    doc = `<section class="doc lcard"><div class="hd">
      <div class="dn">주간 사격 · 매주 월요일 초기화</div>
      <div class="tt">연속사격<em>빗나가면 끝</em></div>
      <p class="ds">이번 주는 모두 같은 표적 순서 · 갈수록 빨라져요</p>
    </div><div class="bd">
      <div class="kv"><span>내 최고 기록</span><b>${l.bestStreak ? `${l.bestStreak}연속` : '아직 없음'}</b></div>
      <div class="lk"><span>이번 주 순위${b.total ? ` · ${b.total}명` : ''}</span><a data-act="rg-board" data-v="streak">전체 ›</a></div>
      ${b.html}
      <button class="btn" data-act="rg-play" data-v="streak">연속사격 시작</button>
    </div></section>`;
  }
  const exam = `<section class="doc"><div class="hd"><span>특등사수 시험</span><em>하루 3번</em></div><div class="bd">
    <div class="kv"><span>합격 기준</span><b>18발 이상 · 평균 4초 이내</b></div>
    <div class="kv"><span>보상</span><b class="olive">명사수 휘장</b></div>
    <div class="kv"><span>응시</span><b>3호봉부터${t ? ` · 오늘 ${t.exam_used}번 봤어요` : ''}</b></div>
    <button class="btn line" data-act="rg-play" data-v="exam" style="margin-top:12px">시험 보기</button>
  </div></section>`;
  return tiles + doc + exam;
}

// ── 사격 화면 (엔진은 #sGame 안에서 혼자 돌아요) ──
const GAME_HTML = `<canvas id="gc"></canvas>
  <div id="hud">
    <div class="h-top">
      <button class="iconbtn glass" id="quitBtn" aria-label="그만두기"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4 L14 14 M14 4 L4 14" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      <div class="h-title"><span id="hudSub"></span><b id="hudTitle"></b></div>
      <div class="h-count num" id="hudCount"></div>
    </div>
    <div class="h-row range-only"><div class="dots" id="hudDots"></div><span class="h-info" id="hudInfo"></span></div>
    <div class="h-streak streak-only">
      <div class="sn"><b class="num" id="streakN">0</b><span>연속</span></div>
      <div class="sstage"><span id="streakStage">1단계</span><span class="seg" id="streakSeg"></span></div>
    </div>
    <div class="chips" id="hudChips"></div>
    <div id="breathLbl"></div><div id="hudMsg"></div>
    <div id="desktopTip">마우스로 조준 · 클릭이나 스페이스를 누르고 있으면 숨 참기 · 떼면 발사</div>
  </div>
  <div id="fireWrap"><button id="fire" aria-label="누르고 있으면 숨 참기, 떼면 발사"><span><i class="sym" aria-hidden="true"></i></span></button><small>누르면 숨 참기 · 떼면 발사</small></div>
  <div id="zeroPanel">
    <span class="zp-k" id="zeroRound">1조 결과</span><b class="zp-t" id="zeroTitle"></b><span class="zp-c" id="clickInfo">아직 조정 안 함</span>
    <div class="pad"><span></span><button data-d="u" aria-label="위로 1클릭">▲</button><span></span><button data-d="l" aria-label="왼쪽으로 1클릭">◀</button><button data-d="d" aria-label="아래로 1클릭">▼</button><button data-d="r" aria-label="오른쪽으로 1클릭">▶</button></div>
    <span class="zp-h">가늠자를 옮긴 쪽으로 탄착점이 따라와요. 빨간 표시를 가운데로 옮기세요.</span>
    <div class="two"><button class="btn ghost" id="reBtn">다시 3발</button><button class="btn primary" id="rangeBtn">측정사격 시작</button></div>
  </div>`;

function closeGame() {
  engine?.destroy(); engine = null;
  document.getElementById('sGame')?.remove();
  document.body.style.overflow = '';
}

/** 판 시작: 서버에 1번을 세고(오늘의 사격 · 시험) 엔진을 띄워요. 끝나면 onDone('result') */
export async function playRange(kind: SaroMode | 'rezero', onDone: () => void, toast: (m: string) => void) {
  const mode: SaroMode = kind === 'rezero' ? 'normal' : kind;
  let runId: string | null = null, seed: number | null = null, attempt = 1;
  try {
    const s = await saroStart(mode);
    runId = s.run_id; seed = Number(s.seed); attempt = s.attempt;
  } catch (e) {
    const msg = e instanceof SaroMissing ? '사격장 서버를 준비하고 있어요' : e instanceof Error ? e.message : '서버에 연결하지 못했어요';
    // 오늘의 사격 · 시험은 서버가 있어야 해요. 일반 · 연속은 기록 없이 연습으로
    if (mode === 'daily' || mode === 'exam') { toast(msg); return; }
    toast(`${msg} · 기록 없이 연습해요`);
  }
  invalidate('saro:today');
  const l = local();
  if (seed === null) seed = mode === 'streak' ? Number(kstDay().replace(/-/g, '')) + 77 : Math.floor(Math.random() * 1e9);
  let cfg: Omit<EngineConfig, 'onEnd' | 'onQuit'>;
  if (mode === 'daily') cfg = { mode, title: '측정사격', sub: `오늘의 사격 · ${attempt}/${DAILY_LIMIT}번째`, seed, zeroErr: seededZero(seed * 3 + 1), needZero: true };
  else if (mode === 'exam') cfg = { mode, title: '특등사수 시험', sub: '18발 이상 · 평균 4초 이내', seed, zeroErr: seededZero(seed * 5 + 2), needZero: true };
  else if (mode === 'streak') cfg = { mode, title: '연속사격', sub: '이번 주 표적 · 빗나가면 끝', seed, zeroErr: l.zero ?? seededZero(seed), needZero: !l.zero };
  else {
    const need = !l.zero || kind === 'rezero';
    let z = need ? seededZero(Math.floor(Math.random() * 1e9)) : l.zero!;
    if (!need && l.zeroDay !== kstDay()) { const j = () => (Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? -1 : 1); z = { x: z.x + j(), y: z.y + j() }; }
    cfg = { mode, title: '측정사격', sub: '일반 사격', seed, zeroErr: z, needZero: need };
  }
  track('saro_start', { mode });
  closeGame();
  const root = document.createElement('section');
  root.id = 'sGame'; root.className = 'dark';
  root.innerHTML = GAME_HTML;
  document.body.appendChild(root);
  document.body.style.overflow = 'hidden';
  engine = createEngine(root);
  engine.ensureAudio();
  engine.start({
    ...cfg,
    onEnd: (res) => { void finish(mode, runId, attempt, res, onDone); },
    onQuit: () => {
      if ((mode === 'daily' || mode === 'exam') && !confirm('지금 그만두면 오늘 기회 1번이 사라져요. 그만둘까요?')) return false;
      closeGame(); invalidate('saro:'); refresh();
    },
  });
}

async function finish(mode: SaroMode, runId: string | null, attempt: number, res: EngineResult, onDone: () => void) {
  let srv: SaroResult | null = null, err: string | null = null;
  if (runId) {
    try { srv = await saroSubmit(runId, res.log); } catch (e) { err = e instanceof Error ? e.message : '저장하지 못했어요'; }
  }
  saveLocal((l) => {
    if (mode !== 'daily' && mode !== 'exam') { l.zero = res.zero; l.zeroDay = kstDay(); }
    if (!l.zero) { l.zero = res.zero; l.zeroDay = kstDay(); }
    if (mode === 'streak') l.bestStreak = Math.max(l.bestStreak, res.streak);
    else l.bestRange = Math.max(l.bestRange, res.hits);
  });
  track('saro_end', { mode, hits: mode === 'streak' ? res.streak : res.hits, saved: !!srv });
  rg.result = { mode, res, srv, err, attempt };
  closeGame();
  invalidate('saro:'); invalidate('person:stats'); invalidate('profile');
  onDone();
}

// ── 결과 통지서 ──
export function viewRangeResult(): string {
  const r = rg.result;
  if (!r) return '';
  const { mode, res, srv } = r;
  const streak = mode === 'streak';
  const hits = srv?.hits ?? (streak ? res.streak : res.hits);
  const grade = streak ? null : saroGrade(hits);
  const passStamp = mode === 'exam' ? (srv?.passed ? '합격' : '불합격') : null;
  const stampTxt = streak ? `${hits}연속` : passStamp ?? grade!;
  const good = streak ? hits >= 10 : mode === 'exam' ? !!srv?.passed : hits >= 15;
  const avg = srv?.avg ?? (res.avg || null);
  const dists = [100, 150, 200, 250].map((d) => ({ d, s: res.stats[d] ?? { shown: 0, hit: 0 } }));
  const left = srv?.attempts_left ?? null;
  const misses = dists.filter((x) => x.s.shown > x.s.hit);
  const worst = misses.sort((a, b) => (b.s.shown - b.s.hit) - (a.s.shown - a.s.hit))[0];
  const next = streak ? null : hits >= 18 ? null : hits >= 15 ? 18 - hits : hits >= 12 ? 15 - hits : hits >= 10 ? 12 - hits : 10 - hits;
  const nextName = hits >= 15 ? '특등' : hits >= 12 ? '1급' : hits >= 10 ? '2급' : '3급';
  const opinion = streak
    ? (res.reason === 'timeout' ? '표적이 내려가기 전에 쏘지 못했어요. 숨을 참은 뒤 1~3초 안에 쏘는 게 가장 안정적이에요' : `${hits}발 연속으로 맞혔어요. 숨을 오래 참으면 흔들림이 다시 커져요`)
    : mode === 'exam' && srv?.passed ? '특등사수 시험에 합격했어요. 명사수 휘장이 나왔어요'
    : `${worst ? `${worst.d === 100 ? '가까운' : worst.d === 150 ? '중간' : worst.d === 200 ? '먼' : '가장 먼'} 표적에서 ${worst.s.shown - worst.s.hit}발을 놓쳤어요` : '모든 표적을 맞혔어요'}${next ? ` · ${nextName}까지 ${next}발` : ''}`;
  const place = srv?.place && srv.total ? `${srv.total}명 중 ${srv.place}위` : null;
  return `<div class="page"><div class="pad tight">
    <div class="paper">
      <div class="phead"><div><p class="title">사격 측정 결과</p><p class="no">${MODE_NAME[mode]} · ${kstDay().replace(/-/g, '. ')}.${mode === 'daily' || mode === 'exam' ? ` · ${r.attempt}번째` : ''}</p></div>
        <div class="stamp pop ${good ? 'olive' : ''}"><b style="font-size:${stampTxt.length > 3 ? 16 : 20}px">${stampTxt}</b><i>${streak ? '연속 명중' : `${hits} / 20`}</i></div></div>
      <div class="meta">
        <div class="kv"><span>명중</span><b>${streak ? `${hits}발 연속` : `20발 중 ${hits}발`}</b></div>
        <div class="kv"><span>평균 사격 시간</span><b>${avg ? `${avg.toFixed(1)}초` : '-'}</b></div>
        ${place ? `<div class="kv"><span>오늘 순위</span><b class="olive">${place}</b></div>` : ''}
        ${srv?.is_best ? '<div class="kv"><span>개인 기록</span><b class="olive">최고 기록 경신</b></div>' : ''}
      </div>
      ${streak ? '' : dists.map(({ d, s }) => `<div class="stat"><div class="kv"><span>${DIST_NAME[d]}</span><b>${s.hit} / ${s.shown}</b></div><div class="track"><div style="width:${s.shown ? (s.hit / s.shown) * 100 : 0}%"></div></div></div>`).join('')}
      <div class="opinion"><p class="faint">사격 통제관 의견</p><p>${opinion}</p></div>
    </div>
    <section class="doc" style="margin:12px 0 0"><div class="hd"><span>호봉 경험치</span><em>${srv ? `+${srv.xp_gained}` : '저장 안 됨'}</em></div><div class="bd">
      ${srv ? `<p class="sub">${srv.xp_gained ? '말뚝 호봉에 더해졌어요' : '일반 · 연속사격은 하루 5판까지만 경험치가 쌓여요'}</p>` : `<p class="sub">${esc(r.err ?? '연습 사격은 기록과 경험치가 남지 않아요')}</p>`}
    </div></section>
  </div>
  <div class="bar"><div class="two"><button class="btn quiet" data-act="rg-home">사격장으로</button>${mode === 'daily' ? (left ? `<button class="btn" data-act="rg-play" data-v="daily">한 번 더 (${left}번 남음)</button>` : '<button class="btn" data-act="rg-board" data-v="daily">오늘 순위 보기</button>') : `<button class="btn" data-act="rg-play" data-v="${mode}">한 번 더</button>`}</div></div></div>`;
}

// ── 전체 순위 ──
export function viewRangeBoard(): string {
  const st = load(`saro:board:${rg.board}:50`, () => saroBoard(rg.board, 50));
  const streak = rg.board === 'streak';
  const seg = `<div class="seg">${([['daily', '오늘의 사격'], ['weekly', '일반 · 이번 주'], ['streak', '연속 · 이번 주']] as const).map(([k, l]) => `<button class="${rg.board === k ? 'on' : ''}" data-act="rg-board" data-v="${k}">${l}</button>`).join('')}</div>`;
  const body = st.state === 'loading' ? '<p class="sub">불러오는 중이에요…</p>'
    : st.state === 'error' ? `<p class="sub">${missing(st) ? '사격장 서버를 준비하고 있어요' : '순위를 불러오지 못했어요'}</p>`
    : st.data.length ? st.data.map((r) => boardRow(r, streak)).join('') : '<p class="sub">아직 쏜 사람이 없어요</p>';
  return `<div class="page"><header class="top"><button class="iconbtn" data-act="rg-home" aria-label="뒤로">‹</button><span class="t">사격 순위</span><span class="sp"></span></header>
    <main class="pad tight">${seg}<section class="doc" style="margin:0"><div class="bd list">${body}</div></section>
    <p class="faint" style="margin-top:10px">한 사람은 기간 안 최고 기록 하나로 올라가요. 같은 명중이면 점수(빨리 · 가운데) 순이에요</p></main></div>`;
}

/** data-act 처리. 처리했으면 true */
export function handleRange(act: string, v: string, h: { render: () => void; go: (s: 'range-result' | 'range-board' | 'lobby') => void; toast: (m: string) => void }): boolean {
  switch (act) {
    case 'rg-tab': rg.tab = v as typeof rg.tab; h.render(); return true;
    case 'rg-play': void playRange(v as SaroMode | 'rezero', () => h.go('range-result'), h.toast); return true;
    case 'rg-board': rg.board = v as typeof rg.board; invalidate(`saro:board:${v}:50`); h.go('range-board'); return true;
    case 'rg-home': rg.result = null; h.go('lobby'); return true;
  }
  return false;
}
