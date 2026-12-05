import { describe, it, expect } from 'vitest';
import { isEmailOrPhone, loginSchema, storySchema, validate } from '../src/utils/validation.js';

const validStory = {
  fullName: 'Ananya Rao',
  city: 'Pune',
  contact: 'ananya@example.com',
  story: 'A cutting chai at the tapri fixed my whole Monday.',
  consent: true,
};

describe('isEmailOrPhone', () => {
  it.each(['user@example.com', '9876543210', '+91 9876543210', '09876543210'])('accepts %s', (value) => {
    expect(isEmailOrPhone(value)).toBe(true);
  });

  it.each(['hello', '12345', '5876543210', 'user@'])('rejects %s', (value) => {
    expect(isEmailOrPhone(value)).toBe(false);
  });
});

describe('storySchema', () => {
  it('accepts a valid story', () => {
    expect(validate(storySchema, validStory).success).toBe(true);
  });

  it('returns one message per invalid field', () => {
    const result = validate(storySchema, { fullName: '', city: '', contact: 'nope', story: 'short', consent: false });
    expect(result.success).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual(['city', 'consent', 'contact', 'fullName', 'story']);
    expect(result.errors.consent).toBe('Please accept the terms to continue.');
  });

  it('rejects stories longer than 300 characters', () => {
    const result = validate(storySchema, { ...validStory, story: 'a'.repeat(301) });
    expect(result.errors.story).toMatch(/at most 300/);
  });

  it('accepts exactly 300 characters', () => {
    expect(validate(storySchema, { ...validStory, story: 'a'.repeat(300) }).success).toBe(true);
  });
});

describe('loginSchema', () => {
  it('requires a username and a password (the server checks them)', () => {
    const result = validate(loginSchema, { username: '   ', password: '' });
    expect(result.errors.username).toBe('Username is required.');
    expect(result.errors.password).toBe('Password is required.');
    expect(validate(loginSchema, { username: ' admin ', password: 'x' }).data).toEqual({ username: 'admin', password: 'x' });
  });
});
