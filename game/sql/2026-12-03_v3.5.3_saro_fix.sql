-- 말뚝 v3.5.3 사격 기록 기준 완화 (Supabase > SQL Editor에 통째로 붙여넣고 Run, 여러 번 Run해도 괜찮아요)
-- 정상 플레이인데 "기록이 이상해서 저장하지 않았어요"가 뜨던 기준 세 개를 넓혀요.
--   ① 표적이 내려가기 시작한 직후 맞힌 탄(엔진은 약 0.09초까지 명중 인정): 노출 시간 + 0.05초 → + 0.6초까지 인정
--   ② 표적 위치를 미리 겨눈 빠른 명중: 반응 0.25초 미만 거절 → 0.11초 미만만 거절 (엔진은 표적이 60% 올라온 0.12초부터 명중 인정)
--   ③ 20발을 빨리 다 쏴서 일찍 끝난 판: 시작 25초 안 거절 → 12초 안만 거절
-- 나머지(21발 이상, 두 번 제출, 연속사격에서 빗나간 뒤 계속 쏜 기록, 30분 지난 판)는 그대로예요.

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
    if elapsed < 12 then raise exception 'too_fast'; end if;             -- 20발을 빨리 다 쏘면 일찍 끝날 수 있어요 (v3.5.3: 25초 → 12초)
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

