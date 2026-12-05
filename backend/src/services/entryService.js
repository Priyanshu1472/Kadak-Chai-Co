// Business logic for campaign entries. Talks to the database through Prisma.
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { createEntrySlug } from '../utils/slug.js';
import { moderateEntry } from './moderationService.js';

const MAX_SLUG_ATTEMPTS = 3;

// Is this a unique-constraint error on the slug column?
export function isSlugConflict(error) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') return false;
  // The shape of `meta` differs between Prisma engines/adapters, so search it as text.
  return JSON.stringify(error.meta ?? {}).includes('slug');
}

/**
 * Saves a new entry with status "pending".
 * Retries with a fresh slug if the random slug already exists.
 */
export async function createEntry(data) {
  const aiFields = moderateEntry(data);

  for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.entry.create({
        data: {
          ...data,
          ...aiFields,
          slug: createEntrySlug(data.fullName, data.city),
          consentAt: new Date(),
        },
        select: { slug: true, status: true, createdAt: true },
      });
    } catch (error) {
      if (isSlugConflict(error) && attempt < MAX_SLUG_ATTEMPTS) continue;
      throw error;
    }
  }
  // Unreachable: the loop either returns or throws.
  throw new Error('Could not create entry');
}

/** Shortens "Ananya Rao" to "Ananya R." for public display. */
export function toDisplayName(fullName) {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
}

/**
 * Returns a public view of an APPROVED entry, or null.
 * Pending/rejected entries are treated exactly like missing ones.
 */
export async function getPublicEntry(slug) {
  const entry = await prisma.entry.findFirst({
    where: { slug, status: 'approved' },
    select: { slug: true, fullName: true, city: true, story: true, createdAt: true },
  });
  if (!entry) return null;

  const { fullName, ...publicFields } = entry;
  return { ...publicFields, displayName: toDisplayName(fullName) };
}
