/**
 * Where replies and wishes go, chosen at build time from PUBLIC_* environment variables.
 *
 *  static   — no backend. A reply is kept in the guest's browser only and is never described
 *             as sent. This is the default and what the private preview uses.
 *  supabase — replies are inserted into the `rsvps` table and shared wishes are read through
 *             the `public_wishes` function (supabase/migrations). Uses the public anon key only;
 *             row level security decides what that key may do.
 */
export type Delivery = { mode: 'static' } | { mode: 'supabase'; url: string; anonKey: string };

export type DataSource = Delivery['mode'];

type Env = Record<string, string | boolean | undefined>;

const str = (v: Env[string]): string => (typeof v === 'string' ? v.trim() : '');

export function readDelivery(env: Env): Delivery {
  const source = str(env['PUBLIC_DATA_SOURCE']) || 'static';
  if (source === 'static') return { mode: 'static' };
  if (source !== 'supabase') {
    throw new Error(`PUBLIC_DATA_SOURCE must be "static" or "supabase", not "${source}"`);
  }
  const url = str(env['PUBLIC_SUPABASE_URL']).replace(/\/+$/, '');
  // New projects have a publishable key (sb_publishable_…); older ones a legacy anon JWT.
  // Both map to the anon role, so row level security treats them the same.
  const anonKey = str(env['PUBLIC_SUPABASE_PUBLISHABLE_KEY']) || str(env['PUBLIC_SUPABASE_ANON_KEY']);
  if (!/^https:\/\/[^/\s]+$/.test(url)) {
    throw new Error('PUBLIC_SUPABASE_URL must be the project URL, e.g. https://abcd.supabase.co');
  }
  if (!anonKey) {
    throw new Error(
      'PUBLIC_SUPABASE_PUBLISHABLE_KEY (or the legacy PUBLIC_SUPABASE_ANON_KEY) is required when PUBLIC_DATA_SOURCE=supabase',
    );
  }
  if (anonKey.startsWith('sb_secret_')) {
    throw new Error('That is a secret key. Use the publishable key (sb_publishable_…) in the site.');
  }
  return { mode: 'supabase', url, anonKey };
}
