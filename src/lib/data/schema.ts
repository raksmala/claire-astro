/**
 * Single source of truth for invitation content (src/content/invitation.json) and for a
 * reply as it is stored. The build fails if the content file does not match.
 *
 * Unconfirmed facts stay unconfirmed: an event with `confirmed: false` has no start or end,
 * and the countdown and calendar files stay off until one date is confirmed.
 */
import { z } from 'zod';

/** ISO 8601 with an explicit offset, e.g. 2027-08-21T08:00:00+07:00 */
const isoDateTime = z.iso.datetime({ offset: true });
const text = z.string().trim().min(1);
/** A review note shown only in the preview edition. */
const note = z.string().trim().min(1).optional();
const slug = z.string().regex(/^[a-z0-9-]+$/);

export const PersonSchema = z.object({
  role: z.enum(['bride', 'groom']),
  first: text,
  rest: text,
  label: text,
  instagram: z
    .string()
    .regex(/^[A-Za-z0-9._]{1,30}$/)
    .optional(),
  photoAlt: text,
  note,
});

export const EventSchema = z
  .object({
    id: slug,
    name: text,
    confirmed: z.boolean(),
    start: isoDateTime.nullable(),
    end: isoDateTime.nullable(),
    address: text,
    mapsUrl: z.url(),
    note,
  })
  .superRefine((e, ctx) => {
    if (e.confirmed && (!e.start || !e.end)) {
      ctx.addIssue({
        code: 'custom',
        path: ['start'],
        message: 'a confirmed event needs start and end',
      });
    }
    if (!e.confirmed && (e.start || e.end)) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmed'],
        message: 'an unconfirmed event must leave start and end empty',
      });
    }
    if (e.start && e.end && Date.parse(e.end) <= Date.parse(e.start)) {
      ctx.addIssue({ code: 'custom', path: ['end'], message: 'end must be after start' });
    }
  });

export const GiftAccountSchema = z.object({
  id: slug,
  holder: text,
  bank: text,
  /** null until the couple has verified the number */
  number: z
    .string()
    .regex(/^[0-9 -]{6,30}$/, 'digits, spaces or dashes only')
    .nullable(),
});

export const AlbumPhotoSchema = z.object({
  src: z.string().startsWith('/assets/'),
  alt: text,
});

export const InvitationSchema = z
  .object({
    /** "preview" shows the preview strip and review notes; "guest" hides them. */
    edition: z.enum(['preview', 'guest']),
    lang: z.literal('en'),
    timezone: z.literal('Asia/Jakarta'),
    meta: z.object({
      title: text,
      description: text,
      themeColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      noindex: z.boolean(),
    }),
    names: z.object({ first: text, second: text }),
    dateLabel: text,
    dateBlock: z.object({ weekday: text, dayMonth: text, year: text, note }),
    music: z.object({ src: z.string().startsWith('/assets/') }),
    reading: z.object({ text: text, cite: text, note }),
    passage: z.object({ text: text, cite: text }),
    couple: z.tuple([PersonSchema, PersonSchema]),
    story: z.object({
      title: text,
      placeAlt: text,
      note,
      years: z.array(z.object({ date: text, title: text, text: text })),
    }),
    events: z.array(EventSchema).min(1),
    dress: z.object({
      text: text,
      swatches: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)),
    }),
    virtual: z.object({ time: text, text: text }),
    rsvp: z.object({ wishesNote: note }),
    gift: z.object({
      intro: text,
      note,
      dialogNote: note,
      /** false keeps every number withheld, whatever the accounts say */
      approved: z.boolean(),
      accounts: z.array(GiftAccountSchema).min(1),
    }),
    film: z.object({
      src: z.string().startsWith('/assets/'),
      poster: z.string().startsWith('/assets/'),
      label: text,
      duration: text,
      note,
    }),
    gallery: z.object({
      title: text,
      note,
      album: z.array(AlbumPhotoSchema).min(1),
    }),
    closing: z.object({
      text: text,
      note,
      printAlt: text,
    }),
  })
  .superRefine((inv, ctx) => {
    const ids = inv.events.map((e) => e.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['events'], message: 'event ids must be unique' });
    }
    if (inv.gift.approved && inv.gift.accounts.some((a) => a.number === null)) {
      ctx.addIssue({
        code: 'custom',
        path: ['gift', 'approved'],
        message: 'approved gift details need every account number',
      });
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
export type GiftAccount = z.infer<typeof GiftAccountSchema>;
export type Invitation = z.infer<typeof InvitationSchema>;
export type ReplyInput = z.input<typeof ReplySchema>;
export type Reply = z.output<typeof ReplySchema>;
export type PublicWish = z.infer<typeof PublicWishSchema>;
