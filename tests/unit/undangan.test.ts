import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import raw from '@/content/undangan.json';
import { parseInvitation } from '@/lib/data/validate';

const clone = () => structuredClone(raw);

/** Every "assets/…" string anywhere in the content. */
function assetPaths(value: unknown): string[] {
  if (typeof value === 'string') return value.startsWith('assets/') ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(assetPaths);
  if (value && typeof value === 'object') return Object.values(value).flatMap(assetPaths);
  return [];
}

describe('undangan.json', () => {
  it('is valid', () => {
    expect(() => parseInvitation(raw)).not.toThrow();
  });

  it('points only at files that exist in public/', () => {
    const missing = assetPaths(raw).filter((p) => !existsSync(`public/${p}`));
    expect(missing).toEqual([]);
  });

  it('rejects an event that ends before it starts', () => {
    const bad = clone();
    const acara = bad.acara[0]!;
    acara.selesai = new Date(Date.parse(acara.mulai) - 60 * 60 * 1000).toISOString();
    expect(() => parseInvitation(bad)).toThrow(/selesai harus setelah mulai/);
  });

  it('rejects an event at an unknown location', () => {
    const bad = clone();
    bad.acara[0]!.lokasi = 'bandung';
    expect(() => parseInvitation(bad)).toThrow(/lokasi "bandung"/);
  });

  it('rejects verified gift accounts that are not plain digits', () => {
    const bad = clone();
    bad.hadiah.terverifikasi = true;
    bad.hadiah.rekening[0]!.nomor = '•••• •••• 21';
    expect(() => parseInvitation(bad)).toThrow(/angka saja/);
  });

  it('rejects a path outside public/assets', () => {
    const bad = clone();
    bad.musik = 'https://example.com/song.mp3';
    expect(() => parseInvitation(bad)).toThrow(/a path under public/);
  });
});
