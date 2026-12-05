// Zod schemas for entry requests.
// These rules mirror frontend/src/utils/validation.js. The server is the
// source of truth: frontend checks are only for a good user experience.
import { z } from 'zod';
import { SLUG_PATTERN } from '../utils/slug.js';

export const STORY_MIN_LENGTH = 20;
export const STORY_MAX_LENGTH = 300;

// Indian mobile number: optional +91 / 0 prefix, then 10 digits starting with 6-9.
const PHONE_PATTERN = /^(?:\+91|0)?([6-9]\d{9})$/;

// Removes control characters (keeps normal line breaks) and trims.
function cleanText(value) {
  return value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim();
}

const text = (min, max, minMessage, maxMessage) =>
  z.string({ error: minMessage }).transform(cleanText).pipe(z.string().min(min, minMessage).max(max, maxMessage));

// Accepts an email or an Indian mobile number and normalises it.
const contactSchema = z
  .string({ error: 'Please enter an email or phone number.' })
  .trim()
  .min(1, 'Please enter an email or phone number.')
  .max(254, 'Contact is too long.')
  .transform((value, ctx) => {
    const email = z.email().safeParse(value);
    if (email.success) return { contact: value.toLowerCase(), contactType: 'email' };

    const phone = value.replace(/[\s-]/g, '').match(PHONE_PATTERN);
    if (phone) return { contact: `+91${phone[1]}`, contactType: 'phone' };

    ctx.addIssue({ code: 'custom', message: 'Enter a valid email or 10-digit mobile number.' });
    return z.NEVER;
  });

// Unknown keys (e.g. "status" or "aiDecision") are stripped, so clients
// cannot set moderation fields themselves.
export const createEntrySchema = z
  .object({
    fullName: text(2, 60, 'Please enter your full name.', 'Name must be 60 characters or fewer.'),
    city: text(2, 50, 'Please enter your city.', 'City must be 50 characters or fewer.'),
    contact: contactSchema,
    story: text(
      STORY_MIN_LENGTH,
      STORY_MAX_LENGTH,
      `Tell us a little more (at least ${STORY_MIN_LENGTH} characters).`,
      `Stories can be at most ${STORY_MAX_LENGTH} characters.`
    ),
    consent: z.literal(true, { error: 'Please accept the terms to continue.' }),
  })
  .transform(({ contact, ...rest }) => ({ ...rest, ...contact }));

export const slugParamSchema = z.object({
  slug: z.string().max(80).regex(SLUG_PATTERN, 'Invalid entry link.'),
});
