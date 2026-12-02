-- 말뚝 주요 지표 (Supabase > SQL Editor). 읽기만 하고 아무것도 바꾸지 않아요.
-- 필요한 블록 하나만 골라서 붙여넣고 Run. 날짜는 모두 한국 시간.
-- "활동"은 판을 끝내고 랭킹에 올린 기록 기준이에요 (구경만 한 방문자는 GA에서 봐요)
-- 서버 부담을 줄이려고 대부분 최근 14일만 봐요.


-- ① 날짜별 활동: 올린 판 수 · 사람 수 · 모드별
select (created_at at time zone 'Asia/Seoul')::date as 날짜,
       count(*) as 판,
       count(distinct user_id) as 사람,
       count(*) filter (where mode = 'free') as 자유,
       count(*) filter (where mode = 'daily') as 오늘의기수,
       count(*) filter (where mode = 'contest') as 대항전,
       count(*) filter (where mode = 'cohort') as 친선기수
from runs
where created_at > now() - interval '14 days'
group by 1 order by 1 desc;


-- ② 신규 vs 다시 온 사람 (그날 처음 판을 올린 사람 = 신규)
with first as (select user_id, min(created_at at time zone 'Asia/Seoul')::date as d0 from runs group by user_id),
     act as (select distinct user_id, (created_at at time zone 'Asia/Seoul')::date as d from runs where created_at > now() - interval '14 days')
select a.d as 날짜,
       count(*) filter (where f.d0 = a.d) as 신규,
       count(*) filter (where f.d0 < a.d) as 다시온사람,
       count(*) as 합계
from act a join first f using (user_id)
group by 1 order by 1 desc;


-- ③ 다음 날 다시 온 비율 (D1): 그날 처음 온 사람 중 다음 날에도 판을 올린 사람
with first as (select user_id, min(created_at at time zone 'Asia/Seoul')::date as d0 from runs group by user_id),
     days as (select distinct user_id, (created_at at time zone 'Asia/Seoul')::date as d from runs)
select f.d0 as 첫날,
       count(*) as 신규,
       count(*) filter (where exists (select 1 from days x where x.user_id = f.user_id and x.d = f.d0 + 1)) as 다음날옴,
       round(100.0 * count(*) filter (where exists (select 1 from days x where x.user_id = f.user_id and x.d = f.d0 + 1)) / count(*), 1) as "D1(%)"
from first f
where f.d0 > (now() at time zone 'Asia/Seoul')::date - 14 and f.d0 < (now() at time zone 'Asia/Seoul')::date
group by 1 order by 1 desc;


-- ④ 계급 분포 (최근 7일, 모드별) · 밸런스 목표(v3.4): 준장+ 약 15%, 중장+ 약 1%, 대장 약 0.5%
select mode as 모드, count(*) as 판,
       round(100.0 * count(*) filter (where rank_index >= 5) / count(*), 1) as "대령+(%)",
       round(100.0 * count(*) filter (where rank_index >= 6) / count(*), 1) as "준장+(%)",
       round(100.0 * count(*) filter (where rank_index >= 8) / count(*), 2) as "중장+(%)",
       round(100.0 * count(*) filter (where rank_index = 9) / count(*), 2) as "대장(%)"
from runs
where created_at > now() - interval '7 days'
group by 1 order by 2 desc;


-- ⑤ 오늘의 기수: 날짜별 참가 · 장군 수 · 1위 점수
select day as 날짜, count(*) as 참가,
       count(*) filter (where rank_index >= 6) as 장군,
       max(rank_index * 100 + coalesce(honor, 0)) as 최고점
from runs
where mode = 'daily' and day > (now() at time zone 'Asia/Seoul')::date - 14
group by 1 order by 1 desc;


-- ⑥ 로그인: 연결한 사람 수와 비율
select
  (select count(*) from auth.identities where provider = 'kakao') as 카카오,
  (select count(*) from auth.identities where provider = 'google') as 구글,
  (select count(*) from auth.users where not is_anonymous) as 로그인계정,
  (select count(*) from auth.users) as 전체계정,
  round(100.0 * (select count(*) from auth.users where not is_anonymous) / nullif((select count(*) from auth.users), 0), 1) as "로그인비율(%)";


-- ⑦ 대항전: 기수 수 · 기수원 수 · 이번 주 출전
select
  (select count(*) from cohorts where kind = 'contest') as 대항전기수,
  (select count(*) from members) as 기수원,
  (select count(distinct user_id) from members) as 기수에든사람,
  (select count(*) from runs where mode = 'contest' and week = date_trunc('week', now() at time zone 'Asia/Seoul')::date) as 이번주출전;

-- ⑦-2 기수별 인원 · 이번 주 순위 (많은 순)
select c.no as 기수번호, c.name as 이름, c.public as 공개,
       (select count(*) from members m where m.cohort_id = c.id) as 동기,
       b.n as 이번주전역, b.score as 팀점수, b.place as 순위
from cohorts c
left join contest_results b on b.cohort_id = c.id and b.week = date_trunc('week', now() at time zone 'Asia/Seoul')::date
where c.kind = 'contest'
order by 4 desc limit 30;


-- ⑧ 호봉 분포 (저장된 경험치 기준, 200 + 15×(n−1)씩 필요)
select case when xp < 200 then '1호봉'
            when xp < 1000 then '2~5호봉'
            when xp < 3000 then '6~12호봉'
            when xp < 6000 then '13~20호봉'
            else '21호봉+' end as 호봉,
       count(*) as 사람
from profiles where runs_n > 0
group by 1 order by min(xp);


-- ⑨ 한마디: 답글 안 달린 글 · 신고 쌓인 글
select id, (created_at at time zone 'Asia/Seoul')::timestamp(0) as 시간, nickname as 닉네임, body as 내용, reports as 신고, hidden as 가려짐
from guestbook
where reply is null
order by created_at desc limit 30;



-- ═══════════ 장기 흐름 (2026-12 추가) · 출시 이후 전체를 주 단위로 봐요 ═══════════
-- 주는 월요일 시작(한국 시간). 이번 주는 아직 진행 중이라 숫자가 작게 나와요.


-- ⑩ 주별 흐름: 판 · 사람 · 신규 · 다시 온 사람 · 1인당 판
with r as (select user_id, created_at at time zone 'Asia/Seoul' as t from runs),
     first as (select user_id, min(t) as t0 from r group by user_id)
select date_trunc('week', r.t)::date as 주,
       count(*) as 판,
       count(distinct r.user_id) as 사람,
       count(distinct r.user_id) filter (where date_trunc('week', f.t0) = date_trunc('week', r.t)) as 신규,
       count(distinct r.user_id) filter (where date_trunc('week', f.t0) < date_trunc('week', r.t)) as 다시온사람,
       round(count(*)::numeric / nullif(count(distinct r.user_id), 0), 1) as "1인당판"
from r join first f using (user_id)
group by 1 order by 1 desc;


-- ⑪ 날짜별 사람 수 (최근 30일) + 7일 평균: 줄었는지 늘었는지 한눈에
with d as (
  select (created_at at time zone 'Asia/Seoul')::date as 날짜, count(distinct user_id) as 사람, count(*) as 판
  from runs where created_at > now() - interval '37 days' group by 1)
select 날짜, 사람, 판,
       round(avg(사람) over (order by 날짜 rows 6 preceding), 0) as "사람_7일평균"
from d where 날짜 > (now() at time zone 'Asia/Seoul')::date - 30
order by 날짜 desc;


-- ⑫ 주별 잔존: 그 주에 처음 온 사람이 1 · 2 · 3주 뒤에도 판을 올렸나 (%)
with r as (select distinct user_id, date_trunc('week', created_at at time zone 'Asia/Seoul')::date as w from runs),
     first as (select user_id, min(w) as w0 from r group by user_id)
select f.w0 as 첫주, count(*) as 신규,
       round(100.0 * count(*) filter (where exists (select 1 from r where r.user_id = f.user_id and r.w = f.w0 + 7))  / count(*), 1) as "1주뒤(%)",
       round(100.0 * count(*) filter (where exists (select 1 from r where r.user_id = f.user_id and r.w = f.w0 + 14)) / count(*), 1) as "2주뒤(%)",
       round(100.0 * count(*) filter (where exists (select 1 from r where r.user_id = f.user_id and r.w = f.w0 + 21)) / count(*), 1) as "3주뒤(%)"
from first f
group by 1 order by 1 desc;


-- ⑬ D1 · D7 (첫날 기준, 7일이 지난 날만): 다음 날 · 일주일 뒤에 다시 왔나
with days as (select distinct user_id, (created_at at time zone 'Asia/Seoul')::date as d from runs),
     first as (select user_id, min(d) as d0 from days group by user_id)
select f.d0 as 첫날, count(*) as 신규,
       round(100.0 * count(*) filter (where exists (select 1 from days x where x.user_id = f.user_id and x.d = f.d0 + 1)) / count(*), 1) as "D1(%)",
       round(100.0 * count(*) filter (where exists (select 1 from days x where x.user_id = f.user_id and x.d between f.d0 + 6 and f.d0 + 8)) / count(*), 1) as "D7(%)"
from first f
where f.d0 <= (now() at time zone 'Asia/Seoul')::date - 8
  and f.d0 >  (now() at time zone 'Asia/Seoul')::date - 40
group by 1 order by 1 desc;


-- ⑭ 남아 있는 사람: 지금까지 한 번이라도 판을 올린 사람을 마지막으로 온 날로 나눠요
with last as (select user_id, max(created_at at time zone 'Asia/Seoul')::date as d1, count(*) as n from runs group by user_id)
select case when d1 >= (now() at time zone 'Asia/Seoul')::date - 1  then '① 어제·오늘'
            when d1 >= (now() at time zone 'Asia/Seoul')::date - 7  then '② 일주일 안'
            when d1 >= (now() at time zone 'Asia/Seoul')::date - 14 then '③ 2주 안'
            else '④ 2주 넘게 안 옴' end as 마지막활동,
       count(*) as 사람,
       round(100.0 * count(*) / sum(count(*)) over (), 1) as "비율(%)",
       round(avg(n), 1) as 평균판수
from last group by 1 order by 1;


-- ⑮ 얼마나 깊게 하나 (최근 7일): 사람마다 그 기간 판 수
with p as (select user_id, count(*) as n from runs where created_at > now() - interval '7 days' group by user_id)
select case when n = 1 then '1판' when n <= 3 then '2~3판' when n <= 9 then '4~9판' when n <= 29 then '10~29판' else '30판+' end as 판수,
       count(*) as 사람
from p group by 1 order by min(n);


-- ⑯ 업데이트 전후 3일 비교 (하루 평균). 버전 날짜는 공지 기준, 필요하면 아래 목록을 고쳐요
with v(버전, 날짜) as (values
  ('3.0 오늘의 기수', date '2026-11-13'), ('3.3 대항전·로그인', date '2026-11-14'),
  ('3.3.6 홈 화면 앱', date '2026-11-15'), ('3.4 병과·진급·보직 사건', date '2026-11-16')),
 d as (select (created_at at time zone 'Asia/Seoul')::date as 날짜, count(distinct user_id) as 사람, count(*) as 판 from runs group by 1)
select v.버전, v.날짜,
       round(avg(d.사람) filter (where d.날짜 between v.날짜 - 3 and v.날짜 - 1), 0) as "전_사람",
       round(avg(d.사람) filter (where d.날짜 between v.날짜 + 1 and v.날짜 + 3), 0) as "후_사람",
       round(avg(d.판::numeric / d.사람) filter (where d.날짜 between v.날짜 - 3 and v.날짜 - 1), 1) as "전_1인당판",
       round(avg(d.판::numeric / d.사람) filter (where d.날짜 between v.날짜 + 1 and v.날짜 + 3), 1) as "후_1인당판"
from v cross join d
group by 1, 2 order by 2;


-- ⑰ 주별 모드 비중 · 계급 분포 (사람 판 기준 밸런스 확인: 준장+ 15 · 중장+ 1 · 대장 0.5)
select date_trunc('week', created_at at time zone 'Asia/Seoul')::date as 주,
       count(*) as 판,
       round(100.0 * count(*) filter (where mode = 'daily')   / count(*), 0) as "오늘의기수(%)",
       round(100.0 * count(*) filter (where mode = 'contest') / count(*), 0) as "대항전(%)",
       round(100.0 * count(*) filter (where mode = 'free')    / count(*), 0) as "자유(%)",
       round(100.0 * count(*) filter (where rank_index >= 6) / count(*), 1) as "준장+(%)",
       round(100.0 * count(*) filter (where rank_index >= 8) / count(*), 2) as "중장+(%)",
       round(100.0 * count(*) filter (where rank_index = 9)  / count(*), 2) as "대장(%)"
from runs group by 1 order by 1 desc;


-- ⑱ 대항전 주별: 출전 기수 · 출전 사람 · 판
select week as 주, count(distinct cohort_id) as 출전기수, count(distinct user_id) as 출전사람, count(*) as 판
from runs where mode = 'contest' and week is not null
group by 1 order by 1 desc;


-- ⑲ 로그인 계정 증가 (주별 가입 · 그중 카카오/구글 연결)
select date_trunc('week', u.created_at at time zone 'Asia/Seoul')::date as 주,
       count(*) as 새계정,
       count(*) filter (where not u.is_anonymous) as 로그인연결,
       round(100.0 * count(*) filter (where not u.is_anonymous) / count(*), 1) as "연결비율(%)"
from auth.users u group by 1 order by 1 desc;
