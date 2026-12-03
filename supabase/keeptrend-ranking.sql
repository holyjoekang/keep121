-- KeepTrend weekly leaderboard v2.0. Apply to a dedicated Supabase project.
-- Enable anonymous sign-ins in Auth settings; configure CAPTCHA/rate limits before public launch.
begin;
create table if not exists public.kt_questions(id integer primary key,category text not null,correct integer not null);
create table if not exists public.kt_categories(category text primary key,position integer not null unique);
create table if not exists public.kt_entries(week integer not null,player uuid not null references auth.users(id) on delete cascade,nickname text not null,score integer not null check(score between 0 and 100),submitted_at timestamptz not null default now(),primary key(week,player));
alter table public.kt_questions enable row level security;
alter table public.kt_categories enable row level security;
alter table public.kt_entries enable row level security;
revoke all on public.kt_questions,public.kt_categories,public.kt_entries from anon,authenticated;
insert into public.kt_categories values ('ai',0),('digital',1),('culture',2),('money',3),('world',4),('life',5),('slang',6),('travel',7),('food',8),('science',9) on conflict(category) do update set position=excluded.position;
insert into public.kt_questions values (1,'ai',0),
(2,'ai',1),
(3,'ai',2),
(4,'ai',3),
(5,'ai',0),
(6,'ai',1),
(7,'digital',2),
(8,'digital',3),
(9,'digital',0),
(10,'digital',1),
(11,'digital',2),
(12,'digital',3),
(13,'culture',0),
(14,'culture',1),
(15,'culture',2),
(16,'culture',3),
(17,'culture',0),
(18,'culture',1),
(19,'money',2),
(20,'money',3),
(21,'money',0),
(22,'money',1),
(23,'money',2),
(24,'money',3),
(25,'world',0),
(26,'world',1),
(27,'world',2),
(28,'world',3),
(29,'world',0),
(30,'world',1),
(31,'life',2),
(32,'life',3),
(33,'life',0),
(34,'life',1),
(35,'life',2),
(36,'life',3),
(37,'ai',0),
(38,'ai',1),
(39,'ai',2),
(40,'ai',0),
(41,'digital',1),
(42,'digital',2),
(43,'digital',3),
(44,'digital',0),
(45,'culture',0),
(46,'culture',1),
(47,'culture',2),
(48,'culture',3),
(49,'money',0),
(50,'money',1),
(51,'money',2),
(52,'money',0),
(53,'world',0),
(54,'world',1),
(55,'world',2),
(56,'world',0),
(57,'life',0),
(58,'life',1),
(59,'life',2),
(60,'life',1),
(61,'slang',0),
(62,'slang',1),
(63,'slang',2),
(64,'slang',3),
(65,'slang',0),
(66,'slang',1),
(67,'slang',2),
(68,'slang',3),
(69,'slang',0),
(70,'slang',0),
(71,'travel',0),
(72,'travel',1),
(73,'travel',2),
(74,'travel',3),
(75,'travel',0),
(76,'travel',1),
(77,'travel',2),
(78,'travel',3),
(79,'travel',0),
(80,'travel',0),
(81,'food',0),
(82,'food',1),
(83,'food',2),
(84,'food',3),
(85,'food',0),
(86,'food',1),
(87,'food',2),
(88,'food',3),
(89,'food',0),
(90,'food',0),
(91,'science',0),
(92,'science',1),
(93,'science',2),
(94,'science',3),
(95,'science',0),
(96,'science',1),
(97,'science',2),
(98,'science',3),
(99,'science',0),
(100,'science',0) on conflict(id) do update set category=excluded.category,correct=excluded.correct;
create or replace function public.kt_submit_weekly(p_week integer,p_nickname text,p_answers jsonb) returns integer language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); current_week integer:=floor(((now() at time zone 'Asia/Seoul')::date-date '2026-11-30')/7.0); correct_count integer; valid_count integer;
begin
if uid is null or p_week is distinct from current_week then raise exception 'invalid session or week'; end if;
if p_nickname is null or char_length(trim(p_nickname)) not between 2 and 20 or p_nickname ~ '[[:cntrl:]@<>]' then raise exception 'invalid nickname'; end if;
if jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers)<>10 then raise exception 'invalid answers'; end if;
with bank as (select q.*,row_number() over(partition by q.category order by q.id)-1 as pos,count(*) over(partition by q.category) as cnt from public.kt_questions q),
expected as (select b.* from bank b join public.kt_categories c using(category) where b.pos=mod(mod(p_week+c.position,b.cnt)+b.cnt,b.cnt)),
submitted as (select (a->>'id')::int id,(a->>'choice')::int choice from jsonb_array_elements(p_answers) a)
select count(distinct e.id),count(distinct e.id) filter(where e.correct=s.choice) into valid_count,correct_count from expected e join submitted s using(id) where s.choice between 0 and 3;
if valid_count<>10 then raise exception 'invalid question set'; end if;
insert into public.kt_entries(week,player,nickname,score) values(p_week,uid,trim(p_nickname),correct_count*10);
return correct_count*10;
end;$$;
create or replace function public.kt_weekly_board(p_week integer) returns table(place bigint,nickname text,score integer) language sql stable security definer set search_path='' as $$ select rank() over(order by e.score desc), e.nickname,e.score from public.kt_entries e where e.week=p_week order by e.score desc,e.submitted_at asc limit 50 $$;
create or replace function public.kt_my_rank(p_week integer) returns table(place bigint,score integer) language sql stable security definer set search_path='' as $$ select x.place,x.score from (select e.player,e.score,rank() over(order by e.score desc) as place from public.kt_entries e where e.week=p_week) x where x.player=auth.uid() $$;
revoke all on function public.kt_submit_weekly(integer,text,jsonb),public.kt_weekly_board(integer),public.kt_my_rank(integer) from public;
grant execute on function public.kt_submit_weekly(integer,text,jsonb),public.kt_my_rank(integer) to authenticated;
grant execute on function public.kt_weekly_board(integer) to anon,authenticated;
commit;
