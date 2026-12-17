#!/usr/bin/env node
/* Makes one personal link per guest.
 *
 *   npm run links -- https://your-site.example            reads guests.csv, writes guest-links.csv
 *   npm run links -- https://your-site.example in.csv out.csv
 *
 * guests.csv has a header row and two columns: name,max
 *   name  shown on the cover and filled into the RSVP form (?to=)
 *   max   how many people this invitation covers, including the guest (?max=); empty = default
 *
 * The rules match src/scripts/guest.js, so a name that this script accepts is the name the page
 * shows. guests.csv and guest-links.csv hold real names: they are git-ignored.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NAME_MAX = 100;

export function cleanName(raw) {
  const name = String(raw ?? '').replace(/\s+/g, ' ').trim();
  if (!name) return { ok: false, reason: 'empty name' };
  if (name.length > NAME_MAX) return { ok: false, reason: `name longer than ${NAME_MAX}` };
  // eslint-disable-next-line no-control-regex
  if (/[\uFFFD\u0000-\u001F\u007F]/.test(name)) return { ok: false, reason: 'odd characters' };
  if (!/[\p{L}\p{N}]/u.test(name)) return { ok: false, reason: 'no letters or digits' };
  return { ok: true, name };
}

export function cleanMax(raw, ceiling) {
  const s = String(raw ?? '').trim();
  if (s === '') return { ok: true, max: null };
  if (!/^\d+$/.test(s) || Number(s) < 1) return { ok: false, reason: `max "${s}" is not 1 or more` };
  const n = Number(s);
  if (n > ceiling) return { ok: false, reason: `max ${n} is above jumlahMaksimal (${ceiling})` };
  return { ok: true, max: n };
}

/** URLSearchParams writes a space as "+", which the page reads back as a space. */
export function guestLink(base, name, max) {
  const url = new URL(base);
  url.search = '';
  url.hash = '';
  url.searchParams.set('to', name);
  if (max != null) url.searchParams.set('max', String(max));
  return url.toString();
}

/** Small CSV reader: commas, quoted fields with "" escapes, CRLF or LF. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i += 1;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim() !== ''));
}

const csvCell = (v) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function buildLinks(base, rows, ceiling) {
  const [header, ...body] = rows;
  const cols = header.map((h) => h.trim().toLowerCase());
  const iName = cols.indexOf('name');
  const iMax = cols.indexOf('max');
  if (iName < 0) throw new Error('guests.csv needs a "name" column');
  const out = [];
  const problems = [];
  const seen = new Set();
  body.forEach((r, i) => {
    const line = i + 2;
    const n = cleanName(r[iName]);
    const m = cleanMax(iMax >= 0 ? r[iMax] : '', ceiling);
    if (!n.ok) return problems.push(`line ${line}: ${n.reason}`);
    if (!m.ok) return problems.push(`line ${line}: ${m.reason}`);
    const key = n.name.toLowerCase();
    if (seen.has(key)) problems.push(`line ${line}: "${n.name}" is listed twice (replies are counted per name)`);
    seen.add(key);
    out.push({ name: n.name, max: m.max, link: guestLink(base, n.name, m.max) });
  });
  return { out, problems };
}

function main() {
  const [base, input = 'guests.csv', output = 'guest-links.csv'] = process.argv.slice(2);
  if (!base || !/^https?:\/\//.test(base)) {
    console.error('Usage: npm run links -- https://your-site.example [guests.csv] [guest-links.csv]');
    process.exit(1);
  }
  const content = JSON.parse(readFileSync(new URL('../src/content/undangan.json', import.meta.url), 'utf8'));
  const ceiling = content.tamu.jumlahMaksimal;
  const { out, problems } = buildLinks(base, parseCsv(readFileSync(input, 'utf8')), ceiling);
  const csv = ['name,max,link', ...out.map((g) => [g.name, g.max ?? '', g.link].map(String).map(csvCell).join(','))];
  writeFileSync(output, csv.join('\n') + '\n');
  console.log(`Wrote ${out.length} links to ${output}.`);
  if (problems.length) {
    console.warn(`\n${problems.length} line(s) need a look:\n  ` + problems.join('\n  '));
    process.exitCode = 2;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
