// Zod schemas for entry requests.
// The story rules live in shared/validation/entrySchema.js (also used by the
// frontend form). The server is the source of truth: this schema runs on
// every request, whatever the frontend checked.
import { z } from 'zod';
import {
  STORY_MAX_LENGTH,
  STORY_MIN_LENGTH,
  SLUG_MAX_LENGTH,
  SLUG_PATTERN,
  createEntrySchema as buildEntrySchema,
} from '../../../shared/validation/entrySchema.js';

export { STORY_MAX_LENGTH, STORY_MIN_LENGTH };

// Unknown keys (e.g. "status" or "aiDecision") are stripped, so clients
// cannot set moderation fields themselves. Text is cleaned, the contact is
// normalised and contactType is added.
export const createEntrySchema = buildEntrySchema(z);

// Public story wall: small pages (the wall shows 6 stories at a time).
export const publicListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(6),
});

export const slugParamSchema = z.object({
  slug: z.string().max(SLUG_MAX_LENGTH).regex(SLUG_PATTERN, 'Invalid entry link.'),
});
