-- Class leaderboard database.
--
-- How to run it: Supabase dashboard > SQL Editor > New query > paste all of this > Run.
-- It is safe to run again: it never deletes data.
--
-- The security idea: the website may not read or write any table directly.
-- It can only call the four functions at the bottom, and each one checks its
-- input. So even someone who copies the public key out of the website can do
-- nothing except what those functions allow.

-- ---------- tables ----------

create table if not exists public.classes (
  id bigint generated always as identity primary key,
  code text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

-- A player is a nickname in one class. No real name, no email.
-- token_hash: the student's browser keeps a secret token. We store only a
-- one-way fingerprint (hash) of it, the same way passwords are stored.
create table if not exists public.players (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes (id) on delete cascade,
  nickname text not null check (nickname ~ '^[A-Za-z0-9][A-Za-z0-9 _-]{1,15}$'),
  token_hash text not null unique,
  created_at timestamptz not null default now()
);
-- BlueFox and bluefox count as the same nickname within a class.
create unique index if not exists players_nickname_per_class
  on public.players (class_id, lower(nickname));

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  player_id bigint not null references public.players (id) on delete cascade,
  chapter text not null check (chapter ~ '^[a-z0-9]{1,10}$'),
  questions int not null check (questions in (5, 10, 15, 20)),
  time_limit int not null check (time_limit in (0, 15, 30, 60)),
  correct int not null check (correct between 0 and questions),
  -- 100 points per correct answer, plus up to 50 each for speed when timed.
  score int not null check (
    score between correct * 100
      and correct * (case when time_limit > 0 then 150 else 100 end)
  ),
  created_at timestamptz not null default now()
);
create index if not exists scores_by_player on public.scores (player_id, chapter);

-- ---------- lock the tables ----------

-- Row level security with no policies means: nobody gets any rows.
alter table public.classes enable row level security;
alter table public.players enable row level security;
alter table public.scores enable row level security;
revoke all on public.classes, public.players, public.scores from anon, authenticated;

-- ---------- for the teacher (SQL Editor only) ----------

-- Usage: select public.create_class('Period 3');
create or replace function public.create_class(p_name text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  -- 32 characters, leaving out I, O, 0 and 1 because they look alike.
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  noise bytea := uuid_send(gen_random_uuid());
  new_code text := '';
  i int;
begin
  -- Bytes 6 and 8 of a UUID are not fully random, so skip them.
  foreach i in array array[0, 1, 2, 3, 4, 5, 10, 11] loop
    new_code := new_code || substr(alphabet, get_byte(noise, i) % 32 + 1, 1);
  end loop;
  insert into public.classes (code, name) values (new_code, p_name);
  return substr(new_code, 1, 4) || '-' || substr(new_code, 5);
end;
$$;

-- ---------- for the website ----------
-- "security definer" means the function runs with its owner's rights, so it can
-- use the locked tables on the visitor's behalf.

create or replace function public.join_class(p_code text, p_nickname text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  the_class public.classes;
  nick text := btrim(regexp_replace(coalesce(p_nickname, ''), '\s+', ' ', 'g'));
  token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if nick !~ '^[A-Za-z0-9][A-Za-z0-9 _-]{1,15}$' then
    raise exception 'bad_nickname';
  end if;

  -- "for update" makes simultaneous joins take turns, so the size limit holds.
  select * into the_class from public.classes
  where code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'))
  for update;
  if not found then
    raise exception 'class_not_found';
  end if;
  if (select count(*) from public.players where class_id = the_class.id) >= 100 then
    raise exception 'class_full';
  end if;

  begin
    insert into public.players (class_id, nickname, token_hash)
    values (the_class.id, nick, encode(sha256(convert_to(token, 'UTF8')), 'hex'));
  exception when unique_violation then
    raise exception 'nickname_taken';
  end;
  return jsonb_build_object('token', token, 'nickname', nick, 'className', the_class.name);
end;
$$;

-- Internal helper: which player owns this token?
create or replace function public.player_for_token(p_token text)
returns public.players
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.players;
begin
  select * into me from public.players
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  if not found then
    raise exception 'not_joined';
  end if;
  return me;
end;
$$;

create or replace function public.submit_score(
  p_token text, p_chapter text, p_questions int, p_time_limit int, p_correct int, p_score int
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.players := public.player_for_token(p_token);
begin
  -- Take turns per player, so the daily limit cannot be raced past.
  perform 1 from public.players where id = me.id for update;
  if (select count(*) from public.scores
      where player_id = me.id and created_at > now() - interval '1 day') >= 200 then
    raise exception 'too_many_rounds';
  end if;
  begin
    -- The table's own check rules reject impossible scores.
    insert into public.scores (player_id, chapter, questions, time_limit, correct, score)
    values (me.id, p_chapter, p_questions, p_time_limit, p_correct, p_score);
  exception when check_violation or not_null_violation then
    raise exception 'bad_score';
  end;
end;
$$;

-- One row per classmate who has played this chapter, best single round first.
-- Accuracy covers all of that player's rounds in the chapter.
create or replace function public.get_leaderboard(p_token text, p_chapter text)
returns table (place bigint, nickname text, best int, accuracy int, rounds bigint, is_me boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.players := public.player_for_token(p_token);
begin
  return query
    select
      rank() over (order by max(s.score) desc),
      p.nickname,
      max(s.score),
      round(100.0 * sum(s.correct) / sum(s.questions))::int,
      count(*),
      p.id = me.id
    from public.players p
    join public.scores s on s.player_id = p.id
    where p.class_id = me.class_id and s.chapter = p_chapter
    group by p.id, p.nickname
    order by 1, 2;
end;
$$;

-- Deletes the player and, through "on delete cascade", all of their scores.
create or replace function public.leave_class(p_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me public.players := public.player_for_token(p_token);
begin
  delete from public.players where id = me.id;
end;
$$;

-- ---------- who may call what ----------

-- Postgres lets everyone call new functions by default. Take that away, then
-- give the website ("anon") exactly the four it needs.
revoke execute on function
  public.create_class(text),
  public.player_for_token(text),
  public.join_class(text, text),
  public.submit_score(text, text, int, int, int, int),
  public.get_leaderboard(text, text),
  public.leave_class(text)
from public, anon, authenticated;

grant execute on function
  public.join_class(text, text),
  public.submit_score(text, text, int, int, int, int),
  public.get_leaderboard(text, text),
  public.leave_class(text)
to anon;

-- Tell Supabase's API to notice the new functions right away.
notify pgrst, 'reload schema';
