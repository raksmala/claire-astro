import { describe, expect, it } from 'vitest';
import { buildLinks, cleanMax, cleanName, guestLink, parseCsv } from '../../scripts/guest-links.mjs';

const base = 'https://claire.example.workers.dev/';

describe('guest links', () => {
  it('encodes names the way the page decodes them', () => {
    const link = guestLink(base, 'Bapak Budi & Keluarga', 4);
    expect(link).toBe('https://claire.example.workers.dev/?to=Bapak+Budi+%26+Keluarga&max=4');
    const back = new URL(link).searchParams;
    expect(back.get('to')).toBe('Bapak Budi & Keluarga');
    expect(back.get('max')).toBe('4');
  });

  it('leaves max out when empty, so the page uses jumlahDefault', () => {
    expect(guestLink(base, 'Ana', null)).toBe(`${base}?to=Ana`);
  });

  it('applies the same name rules as guest.js', () => {
    expect(cleanName('  Ana   Putri ')).toEqual({ ok: true, name: 'Ana Putri' });
    expect(cleanName('---').ok).toBe(false);
    expect(cleanName('x'.repeat(101)).ok).toBe(false);
  });

  it('refuses a max above the ceiling', () => {
    expect(cleanMax('11', 10).ok).toBe(false);
    expect(cleanMax('0', 10).ok).toBe(false);
    expect(cleanMax(' 3 ', 10)).toEqual({ ok: true, max: 3 });
  });

  it('reads quoted CSV and flags duplicates', () => {
    const rows = parseCsv('name,max\r\n"Siti, S.Pd.",1\nAna,2\nana,3\n');
    const { out, problems } = buildLinks(base, rows, 10);
    expect(out.map((g: { name: string }) => g.name)).toEqual(['Siti, S.Pd.', 'Ana', 'ana']);
    expect(problems).toHaveLength(1);
  });
});
