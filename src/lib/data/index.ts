/**
 * Data adapter. Content always comes from src/content/invitation.json, validated at build
 * time. Replies and wishes go wherever PUBLIC_DATA_SOURCE says (see ./config).
 */
import raw from '@/content/invitation.json';
import { readDelivery, type Delivery } from './config';
import { parseInvitation } from './validate';
import type { Invitation } from './schema';

export function getInvitation(): Invitation {
  return parseInvitation(raw);
}

export function getDelivery(): Delivery {
  return readDelivery(import.meta.env);
}

export type { Delivery } from './config';
export type * from './schema';
