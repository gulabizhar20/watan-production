-- WATAN PRODUCTION: Add support for upcoming films/series.
-- Non-destructive: keeps all existing rows and defaults them to released.
-- Run once in Supabase Dashboard > SQL Editor.

alter table public.films
  add column if not exists release_status text not null default 'released';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'films_release_status_check'
      and conrelid = 'public.films'::regclass
  ) then
    alter table public.films
      add constraint films_release_status_check
      check (release_status in ('released', 'coming_soon'));
  end if;
end $$;

-- No table, user, storage object, or RLS policy is dropped or replaced.
