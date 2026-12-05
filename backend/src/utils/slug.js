// Builds public, URL-safe slugs such as "ananya-pune-k3x9q2".
// Only the FIRST name and city are used, so the public URL never reveals
// a full name or any contact details. The random suffix makes guessing hard.
import { randomBytes } from 'node:crypto';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
// The pattern is shared with the frontend (shared/validation/entrySchema.js).
export { SLUG_PATTERN } from '../../../shared/validation/entrySchema.js';

export function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // remove accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30)
    .replace(/-+$/g, '');
}

export function randomSuffix(length = 6) {
  const bytes = randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function createEntrySlug(fullName, city) {
  const firstName = slugify(fullName.trim().split(/\s+/)[0] ?? '');
  const parts = [firstName, slugify(city)].filter(Boolean);
  return [...parts, randomSuffix()].join('-');
}
