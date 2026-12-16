import { describe, expect, it } from 'vitest';
import raw from '@/content/invitation.json';
import { parseInvitation } from '@/lib/data/validate';

const clone = () => structuredClone(raw) as Record<string, unknown> & typeof raw;

describe('invitation.json', () => {
  it('is valid', () => {
    expect(() => parseInvitation(raw)).not.toThrow();
  });

  it('keeps unconfirmed facts unconfirmed', () => {
    const inv = parseInvitation(raw);
    expect(inv.events.every((e) => !e.confirmed && e.start === null && e.end === null)).toBe(true);
    expect(inv.gift.approved).toBe(false);
    expect(inv.gift.accounts.every((a) => a.number === null)).toBe(true);
  });

  it('rejects a confirmed event without times', () => {
    const bad = clone();
    bad.events[0]!.confirmed = true;
    expect(() => parseInvitation(bad)).toThrow(/confirmed event needs start and end/);
  });

  it('rejects times on an unconfirmed event', () => {
    const bad = clone();
    (bad.events[0] as { start: string | null }).start = '2027-08-21T08:00:00+07:00';
    expect(() => parseInvitation(bad)).toThrow(/unconfirmed event/);
  });

  it('rejects an end before the start', () => {
    const bad = clone();
    const e = bad.events[0] as { confirmed: boolean; start: string | null; end: string | null };
    Object.assign(e, {
      confirmed: true,
      start: '2027-08-21T10:00:00+07:00',
      end: '2027-08-21T08:00:00+07:00',
    });
    expect(() => parseInvitation(bad)).toThrow(/end must be after start/);
  });

  it('will not approve gift details with a missing number', () => {
    const bad = clone();
    bad.gift.approved = true;
    expect(() => parseInvitation(bad)).toThrow(/approved gift details need every account number/);
  });
});
