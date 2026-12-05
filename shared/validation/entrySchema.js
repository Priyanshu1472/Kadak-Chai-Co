// Shared validation rules for a #MyChaiBreak story submission.
//
// Used by BOTH apps:
// - frontend/src/utils/validation.js  (instant feedback in the form)
// - backend/src/validators/entryValidator.js  (authoritative check on every request)
//
// This file has no imports, so it works in Vite and Node without its own
// node_modules: each app passes in Zod (both use Zod 4). Only these builders
// are used: { object, string, email, literal, NEVER }.
// The frontend passes ONLY these (named imports) so Vite can tree-shake the
// rest of Zod; passing the whole `z` namespace added ~300 kB of Zod locales
// to the browser bundle.

export const STORY_MIN_LENGTH = 20;
export const STORY_MAX_LENGTH = 300;
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 60;
export const CITY_MIN_LENGTH = 2;
export const CITY_MAX_LENGTH = 50;
export const CONTACT_MAX_LENGTH = 254;

// Public story references, e.g. "ananya-pune-k3x9q2".
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX_LENGTH = 80;

// Indian mobile number after removing spaces and hyphens:
// optional +91 or 0 prefix, then 10 digits starting with 6-9.
export const PHONE_PATTERN = /^(?:\+91|0)?([6-9]\d{9})$/;

export const MESSAGES = {
  fullNameMin: 'Please enter your full name.',
  fullNameMax: `Name must be ${NAME_MAX_LENGTH} characters or fewer.`,
  cityMin: 'Please enter your city.',
  cityMax: `City must be ${CITY_MAX_LENGTH} characters or fewer.`,
  contactRequired: 'Please enter an email or phone number.',
  contactMax: 'Contact is too long.',
  contactInvalid: 'Enter a valid email or 10-digit mobile number.',
  storyMin: `Tell us a little more (at least ${STORY_MIN_LENGTH} characters).`,
  storyMax: `Stories can be at most ${STORY_MAX_LENGTH} characters.`,
  consent: 'Please accept the terms to continue.',
};

/** Removes control characters (keeps normal line breaks) and trims. */
export function cleanText(value) {
  return value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim();
}

/**
 * Normalises an email or Indian mobile number.
 * @returns {{ contact: string, contactType: 'email' | 'phone' } | null}
 */
export function normaliseContact(z, value) {
  const trimmed = String(value ?? '').trim();
  if (z.email().safeParse(trimmed).success) return { contact: trimmed.toLowerCase(), contactType: 'email' };

  const phone = trimmed.replace(/[\s-]/g, '').match(PHONE_PATTERN);
  if (phone) return { contact: `+91${phone[1]}`, contactType: 'phone' };
  return null;
}

/**
 * Builds the story submission schema with the caller's Zod instance.
 * Output: { fullName, city, story, consent, contact, contactType }, with text
 * cleaned and the contact normalised. Unknown keys (e.g. "status") are dropped.
 */
export function createEntrySchema(z) {
  const text = (min, max, minMessage, maxMessage) =>
    z.string({ error: minMessage }).transform(cleanText).pipe(z.string().min(min, minMessage).max(max, maxMessage));

  const contact = z
    .string({ error: MESSAGES.contactRequired })
    .trim()
    .min(1, MESSAGES.contactRequired)
    .max(CONTACT_MAX_LENGTH, MESSAGES.contactMax)
    .transform((value, ctx) => {
      const normalised = normaliseContact(z, value);
      if (normalised) return normalised;
      ctx.addIssue({ code: 'custom', message: MESSAGES.contactInvalid });
      return z.NEVER;
    });

  return z
    .object({
      fullName: text(NAME_MIN_LENGTH, NAME_MAX_LENGTH, MESSAGES.fullNameMin, MESSAGES.fullNameMax),
      city: text(CITY_MIN_LENGTH, CITY_MAX_LENGTH, MESSAGES.cityMin, MESSAGES.cityMax),
      contact,
      story: text(STORY_MIN_LENGTH, STORY_MAX_LENGTH, MESSAGES.storyMin, MESSAGES.storyMax),
      consent: z.literal(true, { error: MESSAGES.consent }),
    })
    .transform(({ contact: parsedContact, ...rest }) => ({ ...rest, ...parsedContact }));
}

/** True for a well-formed public story reference. */
export function isValidSlug(value) {
  return typeof value === 'string' && value.length <= SLUG_MAX_LENGTH && SLUG_PATTERN.test(value);
}
