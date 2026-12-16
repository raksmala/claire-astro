-- RSVP replies and shared wishes for the invitation.
--
-- The page calls Supabase from the browser with the public anon key. Row level security and
-- column grants below are what keep that safe:
--   * anon may INSERT a reply, only into the listed columns, and never mark it approved;
--   * anon may not SELECT, UPDATE or DELETE replies at all;
--   * shared wishes are read through public_wishes(), which returns only name and message
--     of replies that the guest chose to share AND the couple approved.
-- The couple reads replies and approves wishes in the Supabase dashboard (Table editor).

create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  guest_name  text not null check (char_length(guest_name) between 1 and 100),
  attendance  text not null check (attendance in ('attending', 'not_attending')),
  events      text[] not null default '{}' check (cardinality(events) <= 10),
  party_size  smallint not null default 0 check (party_size between 0 and 10),
  message     text not null default '' check (char_length(message) <= 500),
  share_wish  boolean not null default false,
  approved    boolean not null default false,
  -- A declining guest attends nothing; an attending guest picks an event and counts themself.
  constraint rsvps_consistent check (
    (attendance = 'not_attending' and party_size = 0 and cardinality(events) = 0)
    or (attendance = 'attending' and party_size >= 1 and cardinality(events) >= 1)
  ),
  constraint rsvps_share_needs_message check (not share_wish or message <> '')
);

comment on table public.rsvps is 'Invitation replies. Insert-only for guests; set approved = true to show a shared wish.';

create index if not exists rsvps_public_wishes_idx
  on public.rsvps (created_at desc)
  where share_wish and approved;

alter table public.rsvps enable row level security;

-- Start from nothing, then grant exactly what guests need.
revoke all on table public.rsvps from anon, authenticated;
grant insert (guest_name, attendance, events, party_size, message, share_wish)
  on table public.rsvps to anon, authenticated;

drop policy if exists "guests can send a reply" on public.rsvps;
create policy "guests can send a reply"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (approved = false);

-- Approved, shared wishes only: no ids, no attendance, no party size.
create or replace function public.public_wishes(max_rows integer default 200)
returns table (name text, message text)
language sql
stable
security definer
set search_path = ''
as $$
  select r.guest_name, r.message
  from public.rsvps r
  where r.share_wish and r.approved and r.message <> ''
  order by r.created_at desc
  limit least(greatest(coalesce(max_rows, 200), 1), 500);
$$;

revoke all on function public.public_wishes(integer) from public;
grant execute on function public.public_wishes(integer) to anon, authenticated;
