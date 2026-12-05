// The story rules in shared/validation/entrySchema.js are used by BOTH apps.
// The frontend has a matching test (frontend/tests/sharedValidation.test.js).
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import * as shared from '../../shared/validation/entrySchema.js';
import { createEntrySchema } from '../src/validators/entryValidator.js';
import { SLUG_PATTERN } from '../src/utils/slug.js';

const valid = { fullName: 'Ananya Rao', city: 'Pune', contact: 'a@example.com', story: 'A cutting chai fixed my whole Monday.', consent: true };

describe('shared entry schema (backend side)', () => {
  it('is the schema the API uses, with the same limits and slug pattern', () => {
    expect(createEntrySchema.parse(valid)).toEqual(shared.createEntrySchema(z).parse(valid));
    expect(SLUG_PATTERN).toBe(shared.SLUG_PATTERN);
    expect([shared.STORY_MIN_LENGTH, shared.STORY_MAX_LENGTH]).toEqual([20, 300]);
  });

  it('accepts phone numbers with spaces or hyphens and normalises them', () => {
    for (const input of ['98765-43210', '+91-98765 43210', '098765 43210', '9876543210']) {
      expect(createEntrySchema.parse({ ...valid, contact: input })).toMatchObject({ contact: '+919876543210', contactType: 'phone' });
    }
  });

  it('keeps the existing messages', () => {
    const result = createEntrySchema.safeParse({ fullName: 'A', city: '', contact: 'nope', story: 'short', consent: false });
    const messages = Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]));
    expect(messages).toEqual({
      fullName: 'Please enter your full name.',
      city: 'Please enter your city.',
      contact: 'Enter a valid email or 10-digit mobile number.',
      story: 'Tell us a little more (at least 20 characters).',
      consent: 'Please accept the terms to continue.',
    });
  });

  it('counts length after removing control characters', () => {
    const padded = `${'a'.repeat(300)}\u0000\u0007`;
    expect(createEntrySchema.safeParse({ ...valid, story: padded }).success).toBe(true);
    expect(shared.cleanText(' a\u0000b\nc ')).toBe('ab\nc');
  });

  it('isValidSlug accepts references and rejects anything else', () => {
    expect(shared.isValidSlug('ananya-pune-k3x9q2')).toBe(true);
    for (const bad of ['', 'Ananya', 'a--b', '-a', 'a/../b', 'a'.repeat(81), null, 42]) {
      expect(shared.isValidSlug(bad)).toBe(false);
    }
  });
});
