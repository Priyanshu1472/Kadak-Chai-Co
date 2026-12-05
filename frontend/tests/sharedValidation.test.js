// The story form uses the SAME rules as the backend (shared/validation/entrySchema.js).
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import * as shared from '../../shared/validation/entrySchema.js';
import { isEmailOrPhone, storySchema, validate } from '../src/utils/validation.js';
import { STORY_MAX_LENGTH, STORY_MIN_LENGTH } from '../src/utils/constants.js';

const valid = { fullName: 'Ananya Rao', city: 'Pune', contact: 'a@example.com', story: 'A cutting chai fixed my whole Monday.', consent: true };

describe('shared entry schema (frontend side)', () => {
  it('the form schema behaves exactly like the shared (backend) schema', () => {
    const backendLike = shared.createEntrySchema(z);
    const samples = [
      valid,
      { ...valid, contact: '98765-43210' },
      { ...valid, contact: 'nope' },
      { ...valid, story: 'too short' },
      { ...valid, story: 'a'.repeat(301) },
      { ...valid, fullName: ' ' },
      { ...valid, consent: false },
    ];
    for (const sample of samples) {
      const a = storySchema.safeParse(sample);
      const b = backendLike.safeParse(sample);
      expect(a.success).toBe(b.success);
      if (a.success) expect(a.data).toEqual(b.data);
      else expect(a.error.issues.map((i) => i.message)).toEqual(b.error.issues.map((i) => i.message));
    }
  });

  it('uses the shared limits', () => {
    expect([STORY_MIN_LENGTH, STORY_MAX_LENGTH]).toEqual([shared.STORY_MIN_LENGTH, shared.STORY_MAX_LENGTH]);
  });

  it('now accepts the hyphenated phone numbers the backend always accepted', () => {
    expect(isEmailOrPhone('98765-43210')).toBe(true);
    expect(validate(storySchema, { ...valid, contact: '98765-43210' }).data.contact).toBe('+919876543210');
  });

  it('gives the same message for an invalid contact as before', () => {
    expect(validate(storySchema, { ...valid, contact: '12345' }).errors.contact).toBe('Enter a valid email or 10-digit mobile number.');
  });
});
