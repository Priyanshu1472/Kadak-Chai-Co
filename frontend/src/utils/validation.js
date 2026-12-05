// Zod schemas for frontend form validation.
// The story rules are SHARED with the backend (shared/validation/entrySchema.js),
// so both apps accept and reject exactly the same input. The backend still
// validates every request: frontend checks are only for a good user experience.
import { z, email, literal, NEVER, object, string } from 'zod';
import { createEntrySchema, normaliseContact } from '../../../shared/validation/entrySchema.js';

// Only the Zod builders the shared schema needs (keeps the bundle small, see the shared file).
const zod = { email, literal, NEVER, object, string };

export function isEmailOrPhone(value) {
  return normaliseContact(zod, value) !== null;
}

// Output also contains the normalised contact and contactType (not sent by storyService).
export const storySchema = createEntrySchema(zod);

// Admin login. The server decides whether the credentials are correct.
export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.').max(60, 'Username is too long.'),
  password: z.string().min(1, 'Password is required.').max(200, 'Password is too long.'),
});

/**
 * Validates data against a schema.
 * Returns { success: true, data } or { success: false, errors: { field: 'first message' } }.
 */
export function validate(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) return { success: true, data: result.data };

  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { success: false, errors };
}
