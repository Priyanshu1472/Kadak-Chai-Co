// Zod schemas for frontend form validation.
// The backend will validate again; frontend checks are only for a good user experience.
import { z } from 'zod';
import { STORY_MAX_LENGTH, STORY_MIN_LENGTH } from './constants.js';

const emailSchema = z.email();
// Indian mobile number: optional +91 / 0 prefix, then 10 digits starting with 6-9.
const phoneRegex = /^(?:\+91[\s-]?|0)?[6-9]\d{9}$/;

export function isEmailOrPhone(value) {
  const trimmed = value.trim();
  return emailSchema.safeParse(trimmed).success || phoneRegex.test(trimmed.replace(/\s/g, ''));
}

export const storySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(60, 'Name must be 60 characters or fewer.'),
  city: z
    .string()
    .trim()
    .min(2, 'Please enter your city.')
    .max(50, 'City must be 50 characters or fewer.'),
  contact: z
    .string()
    .trim()
    .min(1, 'Please enter an email or phone number.')
    .refine(isEmailOrPhone, 'Enter a valid email or 10-digit mobile number.'),
  story: z
    .string()
    .trim()
    .min(STORY_MIN_LENGTH, `Tell us a little more (at least ${STORY_MIN_LENGTH} characters).`)
    .max(STORY_MAX_LENGTH, `Stories can be at most ${STORY_MAX_LENGTH} characters.`),
  consent: z.literal(true, { error: 'Please accept the terms to continue.' }),
});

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
