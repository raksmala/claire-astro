import { describe, expect, it, vi } from 'vitest';
import { ReplySchema } from '@/lib/data/schema';
import { createSupabaseDelivery } from '@/lib/data/supabase';

const url = 'https://abcd.supabase.co';
const anonKey = 'sb_publishable_test_abc123';
const legacyJwt = 'eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiJ9.c2lnbmF0dXJl';

function mockFetch(response: Response | Error) {
  return vi.fn<typeof fetch>(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
}

describe('ReplySchema', () => {
  it('normalises a declining guest', () => {
    const r = ReplySchema.parse({
      name: '  Ana   Putri ',
      status: 'not_attending',
      events: ['reception'],
      party: 2,
      message: '',
      shareWish: true,
    });
    expect(r).toEqual({
      name: 'Ana Putri',
      status: 'not_attending',
      events: [],
      party: 0,
      message: '',
      shareWish: false,
    });
  });

  it('requires an event and a party when attending', () => {
    const r = ReplySchema.safeParse({ name: 'Ana', status: 'attending', events: [], party: 0 });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(['events', 'party']);
  });

  it('caps the name and message', () => {
    expect(ReplySchema.safeParse({ name: 'x'.repeat(101), status: 'not_attending' }).success).toBe(
      false,
    );
    expect(
      ReplySchema.safeParse({ name: 'Ana', status: 'not_attending', message: 'x'.repeat(501) })
        .success,
    ).toBe(false);
  });
});

describe('Supabase delivery', () => {
  it('inserts a reply with the anon key and no read-back', async () => {
    const f = mockFetch(new Response(null, { status: 201 }));
    const d = createSupabaseDelivery({ url, anonKey, fetch: f });
    const res = await d.sendReply({
      name: 'Ana',
      status: 'attending',
      events: ['reception'],
      party: 2,
      message: 'Congratulations',
      shareWish: true,
    });
    expect(res).toEqual({ ok: true });
    const [target, init] = f.mock.calls[0]!;
    expect(target).toBe(`${url}/rest/v1/rsvps`);
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({ apikey: anonKey, Prefer: 'return=minimal' });
    // A publishable key is not a JWT: Supabase rejects it as a Bearer token.
    expect(init?.headers).not.toHaveProperty('Authorization');
    expect(JSON.parse(String(init?.body))).toEqual({
      guest_name: 'Ana',
      attendance: 'attending',
      events: ['reception'],
      party_size: 2,
      message: 'Congratulations',
      share_wish: true,
    });
  });

  it('sends a legacy anon JWT as the Bearer token too', async () => {
    const f = mockFetch(new Response(null, { status: 201 }));
    const d = createSupabaseDelivery({ url, anonKey: legacyJwt, fetch: f });
    await d.sendReply({ name: 'Ana', status: 'not_attending' });
    expect(f.mock.calls[0]![1]?.headers).toMatchObject({
      apikey: legacyJwt,
      Authorization: `Bearer ${legacyJwt}`,
    });
  });

  it('never sends an invalid reply', async () => {
    const f = mockFetch(new Response(null, { status: 201 }));
    const d = createSupabaseDelivery({ url, anonKey, fetch: f });
    expect(await d.sendReply({ name: '', status: 'attending' })).toEqual({
      ok: false,
      reason: 'invalid',
    });
    expect(f).not.toHaveBeenCalled();
  });

  it('reports a rejected insert and a network failure as not sent', async () => {
    const reply = { name: 'Ana', status: 'not_attending' as const };
    const rejected = createSupabaseDelivery({
      url,
      anonKey,
      fetch: mockFetch(new Response('{}', { status: 401 })),
    });
    expect(await rejected.sendReply(reply)).toEqual({ ok: false, reason: 'rejected' });
    const offline = createSupabaseDelivery({
      url,
      anonKey,
      fetch: mockFetch(new TypeError('Failed to fetch')),
    });
    expect(await offline.sendReply(reply)).toEqual({ ok: false, reason: 'network' });
  });

  it('lists approved wishes through the RPC', async () => {
    const f = mockFetch(Response.json([{ name: 'Ana', message: 'Selamat!' }]));
    const d = createSupabaseDelivery({ url, anonKey, fetch: f });
    expect(await d.listWishes(50)).toEqual([{ name: 'Ana', message: 'Selamat!' }]);
    const [target, init] = f.mock.calls[0]!;
    expect(target).toBe(`${url}/rest/v1/rpc/public_wishes`);
    expect(JSON.parse(String(init?.body))).toEqual({ max_rows: 50 });
  });

  it('throws when wishes cannot be loaded or have the wrong shape', async () => {
    const failing = createSupabaseDelivery({
      url,
      anonKey,
      fetch: mockFetch(new Response('', { status: 500 })),
    });
    await expect(failing.listWishes()).rejects.toThrow(/HTTP 500/);
    const odd = createSupabaseDelivery({
      url,
      anonKey,
      fetch: mockFetch(Response.json({ nope: true })),
    });
    await expect(odd.listWishes()).rejects.toThrow();
  });
});
