-- Read-only views for the couple, used in the Supabase dashboard (SQL Editor or Table editor).
--
-- Guests may send more than one reply (a change of plans, a typo). These views keep the newest
-- reply per name, so totals are not double counted. The rsvps table itself keeps every reply.
--
-- security_invoker makes each view run with the caller's own rights, so the anon role (which
-- cannot read rsvps) cannot read these either. Grants are also revoked explicitly, because
-- Supabase gives anon and authenticated access to new objects in public by default.

-- Newest reply per guest name (case and spacing ignored).
create or replace view public.rsvp_latest
with (security_invoker = true) as
select distinct on (lower(regexp_replace(btrim(guest_name), '\s+', ' ', 'g')))
  id, created_at, guest_name, attendance, events, party_size, message, share_wish, approved
from public.rsvps
order by lower(regexp_replace(btrim(guest_name), '\s+', ' ', 'g')), created_at desc;

comment on view public.rsvp_latest is 'Newest reply per guest name. Use this for counting.';

-- Head count per event, plus how many declined. Event ids come from acara[].id in undangan.json.
create or replace view public.rsvp_summary
with (security_invoker = true) as
select ev as event, count(*)::int as replies, sum(party_size)::int as guests
from public.rsvp_latest, unnest(events) as ev
where attendance = 'attending'
group by ev
union all
select 'not_attending', count(*)::int, 0
from public.rsvp_latest
where attendance = 'not_attending';

comment on view public.rsvp_summary is 'Replies and total guests per event, from the newest reply per name.';

-- Wishes the guest asked to share that are not yet shown. Approve them in Table editor → rsvps.
create or replace view public.wishes_to_review
with (security_invoker = true) as
select id, created_at, guest_name, message
from public.rsvps
where share_wish and not approved and message <> ''
order by created_at;

comment on view public.wishes_to_review is 'Shared wishes waiting for approval (set rsvps.approved = true).';

revoke all on public.rsvp_latest, public.rsvp_summary, public.wishes_to_review
  from anon, authenticated, public;
