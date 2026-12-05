// Zod schemas for /api/admin requests.
import { z } from 'zod';
import { SLUG_PATTERN } from '../utils/slug.js';

export const ENTRY_STATUSES = ['pending', 'approved', 'rejected', 'pending_review'];
/** Statuses an admin may decide manually (pending = saved before AI moderation existed). */
export const REVIEWABLE_STATUSES = ['pending_review', 'pending'];

export const loginSchema = z.object({
  username: z.string({ error: 'Username is required.' }).trim().min(1, 'Username is required.').max(60),
  password: z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200),
});

export const listQuerySchema = z.object({
  status: z.enum(['all', ...ENTRY_STATUSES]).default('all'),
  q: z.string().trim().max(100).default(''),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export const adminSlugParamSchema = z.object({
  slug: z.string().max(80).regex(SLUG_PATTERN, 'Invalid reference.'),
});

export const decisionSchema = z.object({
  status: z.enum(['approved', 'rejected'], { error: 'Status must be "approved" or "rejected".' }),
});
