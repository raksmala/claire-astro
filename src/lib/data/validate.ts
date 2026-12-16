import { z } from 'zod';
import { InvitationSchema, type Invitation } from './schema';

export function parseInvitation(data: unknown): Invitation {
  const result = InvitationSchema.safeParse(data);
  if (!result.success) {
    throw new Error(`undangan.json tidak valid:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
