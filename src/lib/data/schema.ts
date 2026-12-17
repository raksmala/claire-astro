/**
 * Shape of the invitation content (src/content/undangan.json) and of a reply as it is
 * stored. The build fails if undangan.json does not match, so a typo never reaches guests.
 */
import { z } from 'zod';

/** ISO 8601 with an explicit offset, e.g. 2027-08-21T08:00:00+07:00 */
const isoDateTime = z.iso.datetime({ offset: true });
const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9-]+$/);
/** A file under public/, written the way the page uses it: "assets/img/…" */
const asset = z.string().regex(/^assets\/[\w./-]+$/, 'a path under public/, e.g. assets/img/x.jpg');

const PhotoSchema = z.object({
  foto: asset,
  fotoPotret: asset.optional(),
  alt: z.string().optional(),
});

export const PersonSchema = z.object({
  panggilan: text,
  nama: text,
  keluarga: z.string(),
  kutipan: z.string(),
  instagram: z
    .string()
    .regex(/^@?[A-Za-z0-9._]{1,30}$/)
    .optional(),
  foto: asset,
  alt: z.string(),
});

export const EventSchema = z
  .object({
    id: slug,
    nama: text,
    mulai: isoDateTime,
    selesai: isoDateTime,
    tempat: z.string(),
    lokasi: text,
  })
  .refine((e) => Date.parse(e.selesai) > Date.parse(e.mulai), {
    message: 'selesai harus setelah mulai',
    path: ['selesai'],
  });

export const GiftAccountSchema = z.object({
  id: slug,
  pemilik: z.string().min(1),
  bank: text,
  /** Digits only once verified; until then a masked hint such as "•••• •••• 21". */
  nomor: z.string(),
});

export const WishSampleSchema = z.object({ name: text, message: text });

export const InvitationSchema = z
  .object({
    mempelai: z.object({ pria: PersonSchema, wanita: PersonSchema }),
    tamu: z.object({
      namaContoh: z.string(),
      sapaan: text,
      namaUmum: text,
      jumlahDefault: z.number().int().min(1),
      jumlahMaksimal: z.number().int().min(1).max(100),
    }),
    pembuka: z.object({
      durasiMs: z.number().int().min(2000),
      fotoIntro: z.array(asset).min(1),
      judul: text,
      sampul: asset,
      sampulPotret: asset.optional(),
      fotoUtama: asset,
      fotoUtamaPotret: asset.optional(),
      alt: z.string(),
      durasiTeksDetik: z.number().positive(),
      basmalah: z.string(),
      pengantar: z.string(),
    }),
    ayat: z
      .object({
        arti: z.string(),
        sumber: z.string(),
        potret: z.array(PhotoSchema),
      })
      .optional(),
    cerita: z.object({
      judul: text,
      foto: asset,
      fotoPotret: asset.optional(),
      alt: z.string(),
      pembuka: text.optional(),
      penutup: text.optional(),
      bagian: z.array(z.object({ tahun: text, judul: text, isi: text })),
    }),
    zonaWaktu: z.literal('Asia/Jakarta'),
    lokasi: z.record(z.string(), z.object({ alamat: text, peta: z.string() })),
    acara: z.array(EventSchema).min(1),
    rsvp: z.object({
      batas: z.iso.date().optional(),
      ucapanPerHalaman: z.number().int().min(1),
      /** Shown in the guestbook only when replies are not sent to Supabase. */
      ucapan: z.array(WishSampleSchema),
    }),
    hadiah: z
      .object({
        pengantar: z.string(),
        /** false keeps every number masked, whatever `nomor` says */
        terverifikasi: z.boolean(),
        rekening: z.array(GiftAccountSchema),
      })
      .optional(),
    musik: asset.optional(),
    film: z.object({ video: asset, poster: asset.optional(), durasi: z.string() }).optional(),
    galeri: z.array(
      z.object({
        src: asset,
        alt: z.string(),
        urutan: z.number().int().positive().optional(),
        pratinjau: asset.optional(),
      }),
    ),
    penutup: z.object({ foto: asset.optional(), alt: z.string(), pesan: z.string() }),
  })
  .superRefine((inv, ctx) => {
    const ids = inv.acara.map((e) => e.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['acara'], message: 'id acara harus unik' });
    }
    inv.acara.forEach((e, i) => {
      if (!inv.lokasi[e.lokasi]) {
        ctx.addIssue({
          code: 'custom',
          path: ['acara', i, 'lokasi'],
          message: `lokasi "${e.lokasi}" tidak ada di "lokasi"`,
        });
      }
    });
    const owners = new Set(['pria', 'wanita', 'bersama']);
    inv.hadiah?.rekening.forEach((a, i) => {
      if (!owners.has(a.pemilik)) {
        ctx.addIssue({
          code: 'custom',
          path: ['hadiah', 'rekening', i, 'pemilik'],
          message: 'pemilik harus pria, wanita atau bersama',
        });
      }
      if (inv.hadiah?.terverifikasi && !/^\d{6,30}$/.test(a.nomor)) {
        ctx.addIssue({
          code: 'custom',
          path: ['hadiah', 'rekening', i, 'nomor'],
          message: 'rekening terverifikasi harus berisi angka saja',
        });
      }
    });
    const order = inv.galeri.flatMap((g) => (g.urutan ? [g.urutan] : []));
    if (new Set(order).size !== order.length) {
      ctx.addIssue({ code: 'custom', path: ['galeri'], message: 'urutan galeri harus unik' });
    }
  });

// ---------------------------------------------------------------------------
// A reply as it is stored (the `rsvps` table in supabase/migrations).

export const ATTENDANCE = ['attending', 'not_attending'] as const;

export const ReplySchema = z
  .object({
    name: z
      .string()
      .transform((s) => s.replace(/\s+/g, ' ').trim())
      .pipe(z.string().min(1).max(100)),
    status: z.enum(ATTENDANCE),
    events: z.array(slug).max(10).default([]),
    party: z.number().int().min(0).max(10).default(0),
    message: z.string().trim().max(500).default(''),
    shareWish: z.boolean().default(false),
  })
  .superRefine((r, ctx) => {
    if (r.status === 'attending') {
      if (r.events.length === 0) {
        ctx.addIssue({ code: 'custom', path: ['events'], message: 'choose at least one event' });
      }
      if (r.party < 1) {
        ctx.addIssue({ code: 'custom', path: ['party'], message: 'party must be at least 1' });
      }
    }
  })
  // A declining guest attends nothing; never store a contradiction.
  .transform((r) => (r.status === 'not_attending' ? { ...r, events: [], party: 0 } : r))
  // A wish is only shared when there is one.
  .transform((r) => ({ ...r, shareWish: r.shareWish && r.message !== '' }));

export const PublicWishSchema = z.object({
  name: z.string(),
  message: z.string(),
});

export type Person = z.infer<typeof PersonSchema>;
export type InvitationEvent = z.infer<typeof EventSchema>;
export type Invitation = z.infer<typeof InvitationSchema>;
export type ReplyInput = z.input<typeof ReplySchema>;
export type Reply = z.output<typeof ReplySchema>;
export type PublicWish = z.infer<typeof PublicWishSchema>;
