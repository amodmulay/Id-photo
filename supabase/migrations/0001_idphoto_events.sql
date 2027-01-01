-- ID Photo: anonymous usage counts.
--
-- Runs in the shared "tanken" Supabase project (like Instant), next to but separate from Tanken's own tables.
-- Reuses its admin login: public._require_admin() and public.admins come from Fuelblick migrations 0001 and 0002.
--
-- A row says that something happened, never who did it: no visitor or session id, no IP address, and a time
-- rounded down to the hour. The app may only add rows. Only an admin can read them, and only as totals.

create table public.idphoto_events (
  id      uuid primary key default gen_random_uuid(), -- random, so it does not reveal the order of events
  at      timestamptz not null default date_trunc('hour', now()),
  name    text not null check (name in ('visit', 'photo', 'finish', 'sheet', 'single', 'print')),
  size    text check (size ~ '^[a-z]{2,12}$'),       -- chosen ID size, e.g. 'schengen'
  paper   text check (paper ~ '^[a-z0-9]{2,10}$'),   -- chosen paper, e.g. 'a4'
  country text check (country ~ '^[A-Z]{2}$'),
  lang    text check (lang ~ '^[a-z]{2,3}$'),
  device  text check (device in ('mobile', 'tablet', 'desktop'))
);
create index idphoto_events_at on public.idphoto_events (at);

alter table public.idphoto_events enable row level security;

-- Insert only, and not even the time can be chosen: `id` and `at` are not in the column list.
-- There is no select, update or delete grant or policy for anyone.
revoke all on public.idphoto_events from public, anon, authenticated;
grant insert (name, size, paper, country, lang, device) on public.idphoto_events to anon;
create policy "app adds events" on public.idphoto_events
  for insert to anon with check (at = date_trunc('hour', now()));

-- The publishable key is public, so cap what anyone can write: this database is shared with other apps.
create function public._idphoto_cap() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.idphoto_events where at = new.at) >= 20000 then
    raise exception 'hourly limit reached';
  end if;
  return new;
end $$;
revoke all on function public._idphoto_cap() from public, anon, authenticated;
create trigger idphoto_cap before insert on public.idphoto_events
  for each row execute function public._idphoto_cap();

-- Everything the dashboard shows, in one call. Totals only.
create function public.idphoto_stats(p_from timestamptz, p_to timestamptz, p_tz text default 'UTC') returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  r json;
  tz text := case when exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then p_tz else 'UTC' end;
begin
  perform public._require_admin();
  with e as materialized (
    select *, at at time zone tz as t from public.idphoto_events where at >= p_from and at < p_to
  )
  select json_build_object(
    'overview', (select json_build_object(
        'visits',   count(*) filter (where name = 'visit'),
        'photos',   count(*) filter (where name = 'photo'),
        'finishes', count(*) filter (where name = 'finish'),
        'sheets',   count(*) filter (where name = 'sheet'),
        'singles',  count(*) filter (where name = 'single'),
        'prints',   count(*) filter (where name = 'print'),
        'last7',    (select count(*) from public.idphoto_events where name = 'visit' and at >= now() - interval '7 days'),
        'last30',   (select count(*) from public.idphoto_events where name = 'visit' and at >= now() - interval '30 days')
      ) from e),
    'daily', (select coalesce(json_agg(json_build_object('day', to_char(d.day, 'YYYY-MM-DD'),
        'visits', coalesce(x.visits, 0), 'photos', coalesce(x.photos, 0), 'finishes', coalesce(x.finishes, 0)) order by d.day), '[]')
      from generate_series(date_trunc('day', p_from at time zone tz),
                           (p_to - interval '1 second') at time zone tz, interval '1 day') d(day)
      left join (select date_trunc('day', t) as day,
          count(*) filter (where name = 'visit') as visits,
          count(*) filter (where name = 'photo') as photos,
          count(*) filter (where name = 'finish') as finishes
        from e group by 1) x on x.day = d.day),
    'sizes', (select coalesce(json_agg(x order by x.photos desc, x.k), '[]') from (
        select size as k, count(*) filter (where name = 'photo') as photos, count(*) filter (where name = 'finish') as finishes
        from e where size is not null group by 1) x),
    'hours', (select coalesce(json_agg(x), '[]') from (
        select extract(isodow from t)::int - 1 as dow, extract(hour from t)::int as hour, count(*) as visits
        from e where name = 'visit' group by 1, 2) x),
    'countries', (select coalesce(json_agg(x order by x.n desc, x.k), '[]') from (
        select coalesce(country, '?') as k, count(*) as n from e where name = 'visit' group by 1) x),
    'languages', (select coalesce(json_agg(x order by x.n desc, x.k), '[]') from (
        select coalesce(lang, '?') as k, count(*) as n from e where name = 'visit' group by 1) x),
    'devices', (select coalesce(json_agg(x order by x.n desc, x.k), '[]') from (
        select coalesce(device, '?') as k, count(*) as n from e where name = 'visit' group by 1) x),
    'papers', (select coalesce(json_agg(x order by x.n desc, x.k), '[]') from (
        select paper as k, count(*) as n from e where name in ('sheet', 'print') and paper is not null group by 1) x)
  ) into r;
  return r;
end $$;
revoke all on function public.idphoto_stats(timestamptz, timestamptz, text) from public, anon;
grant execute on function public.idphoto_stats(timestamptz, timestamptz, text) to authenticated;

-- Retention: 13 months, as stated in the privacy notice.
select cron.schedule('idphoto-purge-events', '25 3 * * *',
  $$delete from public.idphoto_events where at < now() - interval '13 months'$$);
