/**
 * A small fetch-based client for the two calls the page makes, so no SDK ships to guests.
 * Both talk to Supabase's REST API (PostgREST) with the public anon key.
 */
import { PublicWishSchema, ReplySchema, type PublicWish, type ReplyInput } from './schema';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  fetch?: typeof fetch;
}

export type SendResult = { ok: true } | { ok: false; reason: 'invalid' | 'network' | 'rejected' };

export function createSupabaseDelivery({
  url,
  anonKey,
  fetch: f = globalThis.fetch,
}: SupabaseConfig) {
  // A publishable key (sb_publishable_…) is not a JWT and goes in `apikey` only; Supabase
  // rejects it as a Bearer token. A legacy anon key is a JWT and is sent in both.
  const headers: Record<string, string> = {
    apikey: anonKey,
    'Content-Type': 'application/json',
    ...(isJwt(anonKey) ? { Authorization: `Bearer ${anonKey}` } : {}),
  };

  async function sendReply(input: ReplyInput): Promise<SendResult> {
    const parsed = ReplySchema.safeParse(input);
    if (!parsed.success) return { ok: false, reason: 'invalid' };
    const r = parsed.data;
    let res: Response;
    try {
      res = await f(`${url}/rest/v1/rsvps`, {
        method: 'POST',
        // return=minimal: the anon role may insert but never read replies back.
        headers: { ...headers, Prefer: 'return=minimal' },
        body: JSON.stringify({
          guest_name: r.name,
          attendance: r.status,
          events: r.events,
          party_size: r.party,
          message: r.message,
          share_wish: r.shareWish,
        }),
      });
    } catch {
      return { ok: false, reason: 'network' };
    }
    return res.ok ? { ok: true } : { ok: false, reason: 'rejected' };
  }

  /** Approved, shared wishes, newest first. Throws when they cannot be loaded. */
  async function listWishes(limit = 200): Promise<PublicWish[]> {
    const res = await f(`${url}/rest/v1/rpc/public_wishes`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ max_rows: limit }),
    });
    if (!res.ok) throw new Error(`wishes: HTTP ${res.status}`);
    const data: unknown = await res.json();
    return PublicWishSchema.array().parse(data);
  }

  return { sendReply, listWishes };
}

function isJwt(key: string): boolean {
  return /^eyJ[\w-]*\.[\w-]+\.[\w-]+$/.test(key);
}

export type SupabaseDelivery = ReturnType<typeof createSupabaseDelivery>;
