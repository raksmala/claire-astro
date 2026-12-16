/**
 * Browser side: reads the delivery settings the page was built with (a JSON script tag)
 * and returns what the RSVP script needs. Falls back to "static" if anything is off,
 * so a broken setting can never make a reply look sent.
 */
import { createSupabaseDelivery, type SupabaseDelivery } from './supabase';

export type BrowserDelivery = { mode: 'static' } | ({ mode: 'supabase' } & SupabaseDelivery);

export function getBrowserDelivery(doc: Document = document): BrowserDelivery {
  try {
    const cfg = JSON.parse(doc.getElementById('delivery-config')?.textContent ?? '{}') as {
      mode?: string;
      url?: string;
      anonKey?: string;
    };
    if (cfg.mode === 'supabase' && cfg.url && cfg.anonKey) {
      return {
        mode: 'supabase',
        ...createSupabaseDelivery({ url: cfg.url, anonKey: cfg.anonKey }),
      };
    }
  } catch {
    /* fall through */
  }
  return { mode: 'static' };
}
