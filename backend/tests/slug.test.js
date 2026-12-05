import { describe, it, expect } from 'vitest';
import { createEntrySlug, slugify, SLUG_PATTERN } from '../src/utils/slug.js';

describe('slug utils', () => {
  it('slugifies names with accents and symbols', () => {
    expect(slugify('Thiruvananthapuram!!')).toBe('thiruvananthapuram');
    expect(slugify('José  Ñandú')).toBe('jose-nandu');
  });

  it('uses only the first name and city plus a random suffix', () => {
    const slug = createEntrySlug('Ananya Rao', 'Navi Mumbai');
    expect(slug).toMatch(/^ananya-navi-mumbai-[a-z0-9]{6}$/);
    expect(slug).not.toContain('rao');
    expect(SLUG_PATTERN.test(slug)).toBe(true);
  });

  it('still works when name/city have no latin letters', () => {
    const slug = createEntrySlug('अनन्या', 'पुणे');
    expect(slug).toMatch(/^[a-z0-9]{6}$/);
  });

  it('generates different slugs for the same person', () => {
    const slugs = new Set(Array.from({ length: 50 }, () => createEntrySlug('Ananya Rao', 'Pune')));
    expect(slugs.size).toBe(50);
  });
});
