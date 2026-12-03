-- 말뚝 v3.5 사격장 (사로 측정사격을 말뚝 계정으로)
-- Supabase > SQL Editor에 통째로 붙여넣고 Run. 여러 번 Run해도 괜찮아요.
-- 원칙: 브라우저는 탄 하나하나의 기록만 보내고, 명중 수 · 점수 · 호봉 경험치 · 횟수는 서버가 계산하고 막아요.
-- 날짜는 한국 시간. 오늘의 사격은 하루 3번(모두 같은 시드), 연속사격은 주간.

create extension if not exists pgcrypto;

-- ───────── 프로필에 사격 기록 칸 ─────────
alter table profiles add column if not exists saro_best_range smallint not null default -1;  -- 측정사격 최고 명중
alter table profiles add column if not exists saro_best_streak int not null default 0;       -- 연속사격 최고
alter table profiles add column if not exists saro_exam boolean not null default false;      -- 특등사수 시험 합격 (명사수 휘장)

-- ───────── 사격 기록 ─────────
create table if not exists saro_runs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  mode         text not null check (mode in ('daily', 'normal', 'streak', 'exam')),
  period       date not null,              -- daily · exam: 한국 날짜 / normal · streak: 그 주 월요일
  attempt      smallint not null default 1,
  seed         bigint not null,
  started_at   timestamptz not null default now(),
  submitted_at timestamptz,
  status       text not null default 'started' check (status in ('started', 'done')),
  hits         smallint,
  score        integer,
  avg_time     real,
  streak       integer,
  shots        jsonb,
  xp_gained    integer,
  passed       boolean
);
create index if not exists saro_runs_board on saro_runs (mode, period, status);
create index if not exists saro_runs_user  on saro_runs (user_id, mode, period);

-- 테이블에 직접 쓰기는 막고 아래 함수로만 기록해요. 내 기록만 읽을 수 있어요
alter table saro_runs enable row level security;
drop policy if exists "saro own runs" on saro_runs;
create policy "saro own runs" on saro_runs for select using (auth.uid() = user_id);

-- ───────── 판 시작 ─────────
-- 시작하는 순간 1번으로 세요 (좋은 판이 나올 때까지 다시 시작하는 것을 막아요)
create or replace function saro_start(p_mode text) returns json
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  d date := (now() at time zone 'Asia/Seoul')::date;
  w date := date_trunc('week', now() at time zone 'Asia/Seoul')::date;
  per date; n int; s bigint; r saro_runs; pxp int; passed boolean;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if p_mode not in ('daily', 'normal', 'streak', 'exam') then raise exception 'bad_mode'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text || 'saro' || p_mode));   -- 동시에 눌러도 3번을 넘지 않게

  per := case when p_mode in ('daily', 'exam') then d else w end;
  select count(*) into n from saro_runs where user_id = uid and mode = p_mode and period = per;

  if p_mode = 'daily' and n >= 3 then raise exception 'daily_limit'; end if;
  if p_mode = 'exam' then
    select xp, saro_exam into pxp, passed from profiles where id = uid;
    if coalesce(pxp, 0) < 415 then raise exception 'hobong_too_low'; end if;   -- 3호봉부터
    if coalesce(passed, false) then raise exception 'already_passed'; end if;
    if n >= 3 then raise exception 'exam_limit'; end if;
  end if;

  s := case p_mode
         when 'daily'  then to_char(d, 'YYYYMMDD')::bigint                -- 오늘은 모두 같은 영점 오차 · 표적 순서
         when 'streak' then to_char(w, 'YYYYMMDD')::bigint + 77           -- 이번 주는 모두 같은 표적 순서
         when 'exam'   then to_char(d, 'YYYYMMDD')::bigint * 7 + 11 + n
         else floor(random() * 1e9)::bigint
       end;

  insert into saro_runs (user_id, mode, period, attempt, seed)
  values (uid, p_mode, per, n + 1, s) returning * into r;

  return json_build_object('run_id', r.id, 'seed', r.seed, 'attempt', r.attempt, 'period', r.period,
                           'limit', case when p_mode in ('daily', 'exam') then 3 end);
end $$;

-- ───────── 판 제출 ─────────
-- p_shots: [{ "h":1|0, "d":100|150|200|250|0, "t":표적이 뜬 뒤 쏜 시각(초), "T":노출 시간(초), "r":가운데에서 거리(0~1) }]
-- 호봉 경험치 (커리어 한 판 20~65의 절반쯤): 측정사격 10 + 명중 수 + 등급(특등 10 · 1급 5 · 2급 2), 오늘의 사격 그날 첫 판 +10
--   연속사격 5 + 연속 수 (최대 30). 일반 · 연속사격은 하루 5판까지만 경험치
create or replace function saro_submit(p_run uuid, p_shots jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  d date := (now() at time zone 'Asia/Seoul')::date;
  r saro_runs;
  v_n int; v_hits int; v_first_miss int; v_score numeric; v_avg real; v_min_t real; v_bad int;
  elapsed real; v_xp int := 0; ok boolean := null; best int; prev_best int; n_today int; place int; total int;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  select * into r from saro_runs where id = p_run and user_id = uid for update;
  if not found then raise exception 'run_not_found'; end if;
  if r.status <> 'started' then raise exception 'run_already_submitted'; end if;
  if jsonb_typeof(p_shots) <> 'array' then raise exception 'bad_shots'; end if;

  elapsed := extract(epoch from now() - r.started_at);
  if elapsed > 1800 then raise exception 'run_expired'; end if;

  select count(*),
         count(*) filter (where (e->>'h')::int = 1),
         coalesce(sum(case when (e->>'h')::int = 1 then
           1000 + 300 * greatest(0, 1 - (e->>'t')::real / nullif((e->>'T')::real, 0))
                + 100 * greatest(0, 1 - least((e->>'r')::real, 1)) end), 0),
         avg((e->>'t')::real) filter (where (e->>'h')::int = 1),
         min((e->>'t')::real) filter (where (e->>'h')::int = 1),
         count(*) filter (where (e->>'h')::int = 1 and (
              (e->>'d')::int not in (100, 150, 200, 250)
           or (e->>'T')::real not between 3.4 and 8.6
           or (e->>'t')::real > (e->>'T')::real + 0.6
           or (e->>'r')::real < 0))
    into v_n, v_hits, v_score, v_avg, v_min_t, v_bad
    from jsonb_array_elements(p_shots) e;

  -- 말이 안 되는 기록은 받지 않아요
  if v_bad > 0 then raise exception 'implausible_shot'; end if;
  if v_hits > 0 and v_min_t < 0.11 then raise exception 'implausible_reaction'; end if;
  if r.mode in ('daily', 'normal', 'exam') then
    if v_n > 20 then raise exception 'too_many_shots'; end if;
    if elapsed < 12 then raise exception 'too_fast'; end if;             -- v3.5.3: 25초 → 12초 (20발을 빨리 다 쏘면 일찍 끝남)
  else
    select min(o) into v_first_miss from jsonb_array_elements(p_shots) with ordinality as x(e, o) where (e->>'h')::int = 0;
    if v_first_miss is not null and v_first_miss < v_n then raise exception 'streak_continues_after_miss'; end if;
    if elapsed < v_hits * 1.0 + 2 then raise exception 'too_fast'; end if;
  end if;

  -- 호봉 경험치
  select count(*) into n_today from saro_runs
   where user_id = uid and mode in ('normal', 'streak') and status = 'done'
     and (submitted_at at time zone 'Asia/Seoul')::date = d;
  if r.mode = 'streak' then
    v_xp := least(30, 5 + v_hits);
  else
    v_xp := 10 + v_hits + case when v_hits >= 18 then 10 when v_hits >= 15 then 5 when v_hits >= 12 then 2 else 0 end;
    if r.mode = 'daily' and not exists (select 1 from saro_runs x where x.user_id = uid and x.mode = 'daily' and x.period = r.period and x.status = 'done') then
      v_xp := v_xp + 10;
    end if;
  end if;
  if r.mode in ('normal', 'streak') and n_today >= 5 then v_xp := 0; end if;
  if r.mode = 'exam' then ok := v_hits >= 18 and coalesce(v_avg, 99) <= 4; end if;

  select saro_best_range into prev_best from profiles where id = uid;
  -- 프로필(닉네임)이 아직 없으면 기록만 남고 호봉에는 안 더해져요
  update profiles set
    xp = xp + v_xp,
    saro_best_range  = case when r.mode = 'streak' then saro_best_range else greatest(saro_best_range, v_hits) end,
    saro_best_streak = case when r.mode = 'streak' then greatest(saro_best_streak, v_hits) else saro_best_streak end,
    saro_exam = saro_exam or coalesce(ok, false)
  where id = uid;

  update saro_runs set status = 'done', submitted_at = now(), hits = v_hits, score = round(v_score),
                       avg_time = v_avg, streak = case when r.mode = 'streak' then v_hits end,
                       shots = p_shots, xp_gained = v_xp, passed = ok
   where id = r.id;

  -- 오늘의 사격이면 지금 내 순위 (사람마다 그날 최고 기록 하나)
  if r.mode = 'daily' then
    with b as (
      select distinct on (x.user_id) x.user_id, x.hits, x.score, x.avg_time
        from saro_runs x where x.mode = 'daily' and x.period = r.period and x.status = 'done'
       order by x.user_id, x.hits desc, x.score desc, x.avg_time asc nulls last
    ), me as (select * from b where user_id = uid)
    select (select count(*) from b, me where (b.hits, b.score) > (me.hits, me.score)) + 1, (select count(*) from b)
      into place, total;
  end if;

  return json_build_object(
    'hits', v_hits, 'score', round(v_score), 'avg', v_avg, 'xp_gained', v_xp,
    'is_best', r.mode <> 'streak' and prev_best is not null and prev_best >= 0 and v_hits > prev_best,
    'passed', ok, 'attempt', r.attempt, 'place', place, 'total', total,
    'attempts_left', case when r.mode in ('daily', 'exam') then greatest(0, 3 - r.attempt) end);
end $$;

-- ───────── 랭킹 ─────────
-- p_board: 'daily'(오늘의 사격, 오늘) · 'streak'(연속사격, 이번 주) · 'weekly'(일반 사격, 이번 주)
-- 한 사람은 기간 안의 최고 기록 하나로만 올라가요. 상위 p_limit명 + 내 줄
create or replace function saro_board(p_board text, p_limit int default 50)
returns table (rank bigint, total bigint, user_id uuid, nickname text, xp int, exam boolean,
               hits int, score int, avg_time real, streak int, attempts int, is_me boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare uid uuid := auth.uid(); per date; m text;
begin
  if p_board = 'daily' then m := 'daily'; per := (now() at time zone 'Asia/Seoul')::date;
  elsif p_board = 'streak' then m := 'streak'; per := date_trunc('week', now() at time zone 'Asia/Seoul')::date;
  elsif p_board = 'weekly' then m := 'normal'; per := date_trunc('week', now() at time zone 'Asia/Seoul')::date;
  else raise exception 'bad_board'; end if;

  return query
  with best as (
    select distinct on (r.user_id) r.user_id, r.hits, r.score, r.avg_time, r.streak, r.submitted_at,
           count(*) over (partition by r.user_id) att
      from saro_runs r
     where r.mode = m and r.period = per and r.status = 'done'
     order by r.user_id,
              case when m = 'streak' then r.streak else r.hits end desc nulls last,
              r.score desc, r.avg_time asc nulls last, r.submitted_at asc
  ), ranked as (
    select b.*, rank() over (order by case when m = 'streak' then b.streak else b.hits end desc nulls last,
                                      b.score desc, b.avg_time asc nulls last) rk,
           count(*) over () tot
      from best b
  )
  select rk, tot, ranked.user_id, p.nickname, p.xp, coalesce(p.saro_exam, false), ranked.hits::int, ranked.score, ranked.avg_time, ranked.streak, ranked.att::int,
         uid is not null and ranked.user_id = uid
    from ranked left join profiles p on p.id = ranked.user_id
   where rk <= p_limit or ranked.user_id = uid
   order by rk;
end $$;

-- 오늘 내 사격 현황 (남은 횟수 · 오늘 최고 · 이번 주 연속 최고)
create or replace function saro_today() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'day', (now() at time zone 'Asia/Seoul')::date,
    'daily_used', (select count(*) from saro_runs where user_id = auth.uid() and mode = 'daily' and period = (now() at time zone 'Asia/Seoul')::date),
    'daily_best', (select max(hits) from saro_runs where user_id = auth.uid() and mode = 'daily' and period = (now() at time zone 'Asia/Seoul')::date and status = 'done'),
    'exam_used',  (select count(*) from saro_runs where user_id = auth.uid() and mode = 'exam' and period = (now() at time zone 'Asia/Seoul')::date),
    'week_streak',(select max(streak) from saro_runs where user_id = auth.uid() and mode = 'streak' and period = date_trunc('week', now() at time zone 'Asia/Seoul')::date and status = 'done'));
$$;

-- 권한: 시작 · 제출 · 내 현황은 로그인(익명 포함)한 사람만, 랭킹은 누구나
revoke all on function saro_start(text)          from public, anon;
revoke all on function saro_submit(uuid, jsonb)  from public, anon;
revoke all on function saro_today()              from public, anon;
grant execute on function saro_start(text)         to authenticated;
grant execute on function saro_submit(uuid, jsonb) to authenticated;
grant execute on function saro_today()             to authenticated;
grant execute on function saro_board(text, int)    to anon, authenticated;
