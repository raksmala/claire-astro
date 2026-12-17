import { describe, expect, it } from 'vitest';
import { readDelivery } from '@/lib/data/config';

describe('readDelivery', () => {
  it('defaults to static', () => {
    expect(readDelivery({})).toEqual({ mode: 'static' });
    expect(readDelivery({ PUBLIC_DATA_SOURCE: '' })).toEqual({ mode: 'static' });
  });

  it('reads a Supabase project', () => {
    expect(
      readDelivery({
        PUBLIC_DATA_SOURCE: 'supabase',
        PUBLIC_SUPABASE_URL: 'https://abcd.supabase.co/',
        PUBLIC_SUPABASE_ANON_KEY: ' key ',
      }),
    ).toEqual({ mode: 'supabase', url: 'https://abcd.supabase.co', anonKey: 'key' });
  });

  it('prefers the publishable key and refuses a secret key', () => {
    expect(
      readDelivery({
        PUBLIC_DATA_SOURCE: 'supabase',
        PUBLIC_SUPABASE_URL: 'https://abcd.supabase.co',
        PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_x',
        PUBLIC_SUPABASE_ANON_KEY: 'legacy',
      }),
    ).toEqual({ mode: 'supabase', url: 'https://abcd.supabase.co', anonKey: 'sb_publishable_x' });
    expect(() =>
      readDelivery({
        PUBLIC_DATA_SOURCE: 'supabase',
        PUBLIC_SUPABASE_URL: 'https://abcd.supabase.co',
        PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_x',
      }),
    ).toThrow(/secret key/);
  });

  it('fails the build when Supabase is chosen but not configured', () => {
    expect(() => readDelivery({ PUBLIC_DATA_SOURCE: 'supabase' })).toThrow(/PUBLIC_SUPABASE_URL/);
    expect(() =>
      readDelivery({
        PUBLIC_DATA_SOURCE: 'supabase',
        PUBLIC_SUPABASE_URL: 'https://a.supabase.co',
      }),
    ).toThrow(/PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
    expect(() =>
      readDelivery({
        PUBLIC_DATA_SOURCE: 'supabase',
        PUBLIC_SUPABASE_URL: 'http://a.supabase.co',
        PUBLIC_SUPABASE_ANON_KEY: 'k',
      }),
    ).toThrow(/PUBLIC_SUPABASE_URL/);
  });

  it('rejects an unknown source', () => {
    expect(() => readDelivery({ PUBLIC_DATA_SOURCE: 'firebase' })).toThrow(/static" or "supabase/);
  });
});
