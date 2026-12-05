import { describe, it, expect } from 'vitest';
import { createEntrySchema, slugParamSchema } from '../src/validators/entryValidator.js';
import { validEntry } from './helpers.js';

describe('createEntrySchema', () => {
  it('accepts a valid entry and normalises the email', () => {
    const result = createEntrySchema.parse(validEntry);
    expect(result).toEqual({
      fullName: 'Ananya Rao',
      city: 'Pune',
      story: validEntry.story,
      consent: true,
      contact: 'ananya@example.com',
      contactType: 'email',
    });
  });

  it.each([
    ['9876543210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['098765-43210', '+919876543210'],
  ])('normalises phone %s', (input, expected) => {
    const result = createEntrySchema.parse({ ...validEntry, contact: input });
    expect(result).toMatchObject({ contact: expected, contactType: 'phone' });
  });

  it('strips fields clients must not set (status, AI fields, slug)', () => {
    const result = createEntrySchema.parse({ ...validEntry, status: 'approved', aiDecision: 'approve', slug: 'x', id: '1' });
    expect(result).not.toHaveProperty('status');
    expect(result).not.toHaveProperty('aiDecision');
    expect(result).not.toHaveProperty('slug');
    expect(result).not.toHaveProperty('id');
  });

  it('removes control characters and trims text', () => {
    const result = createEntrySchema.parse({ ...validEntry, fullName: '  Ananya\u0000 Rao  ', story: `${validEntry.story}\u0007\nNew line kept` });
    expect(result.fullName).toBe('Ananya Rao');
    expect(result.story).toBe(`${validEntry.story}\nNew line kept`);
  });

  it('enforces story length 20-300 (after trimming)', () => {
    expect(createEntrySchema.safeParse({ ...validEntry, story: 'a'.repeat(300) }).success).toBe(true);
    expect(createEntrySchema.safeParse({ ...validEntry, story: 'a'.repeat(301) }).success).toBe(false);
    expect(createEntrySchema.safeParse({ ...validEntry, story: `   ${'a'.repeat(19)}   ` }).success).toBe(false);
  });

  it.each([
    ['consent false', { consent: false }],
    ['consent as string', { consent: 'true' }],
    ['missing name', { fullName: undefined }],
    ['name not a string', { fullName: 42 }],
    ['invalid contact', { contact: '12345' }],
    ['landline-like number', { contact: '5876543210' }],
  ])('rejects %s', (_label, override) => {
    expect(createEntrySchema.safeParse({ ...validEntry, ...override }).success).toBe(false);
  });
});

describe('slugParamSchema', () => {
  it.each(['ananya-pune-k3x9q2', 'abc'])('accepts %s', (slug) => {
    expect(slugParamSchema.safeParse({ slug }).success).toBe(true);
  });
  it.each(['Ananya', 'a b', '../etc', 'a--b', '-a', 'a'.repeat(81)])('rejects %s', (slug) => {
    expect(slugParamSchema.safeParse({ slug }).success).toBe(false);
  });
});
