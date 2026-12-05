// Business logic for campaign entries. Talks to the database through Prisma.
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { createEntrySlug } from '../utils/slug.js';
import { moderateStory } from './moderationService.js';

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
async function insertEntry(data) {
  for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.entry.create({
        data: {
          ...data,
          slug: createEntrySlug(data.fullName, data.city),
          consentAt: new Date(),
        },
        select: { id: true, slug: true, status: true, createdAt: true },
      });
    } catch (error) {
      if (isSlugConflict(error) && attempt < MAX_SLUG_ATTEMPTS) continue;
      throw error;
    }
  }
  // Unreachable: the loop either returns or throws.
  throw new Error('Could not create entry');
}

/**
 * Creates an entry and moderates it automatically.
 * 1. The story is saved first (status "pending"), so it is never lost.
 * 2. The AI moderates ONLY the story text. The moderator never throws: if the
 *    AI fails, it returns status "pending_review".
 * 3. The AI result is saved. If that update fails, the entry stays "pending"
 *    and the user still gets a success response (the story is safely stored).
 *
 * @param {object} data - validated request body
 * @param {{ moderate?: (story: string) => Promise<object> }} [options]
 * @returns {Promise<{ slug: string, status: string, createdAt: Date }>}
 */
export async function createEntry(data, { moderate = moderateStory } = {}) {
  const { id, ...entry } = await insertEntry(data);

  const aiFields = await moderate(data.story);
  try {
    return await prisma.entry.update({
      where: { id },
      data: aiFields,
      select: { slug: true, status: true, createdAt: true },
    });
  } catch (error) {
    console.error('[entries] Could not save the AI moderation result:', error.code ?? error.name);
    return entry;
  }
}

/** Shortens "Ananya Rao" to "Ananya R." for public display. */
export function toDisplayName(fullName) {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
}

// The ONLY columns ever read for public responses. Contact details, consent,
// status and private AI fields (decision, reason, model) are never selected.
const PUBLIC_SELECT = {
  slug: true,
  fullName: true,
  city: true,
  story: true,
  aiCategory: true,
  aiCaption: true,
  createdAt: true,
};

// Only approved entries are public. Pending, pending_review and rejected never are.
const PUBLIC_WHERE = { status: 'approved' };

function toPublicEntry({ fullName, aiCategory, aiCaption, ...publicFields }) {
  return {
    ...publicFields,
    displayName: toDisplayName(fullName),
    // Public AI extras (null for entries approved without AI).
    category: aiCategory,
    caption: aiCaption,
  };
}

/**
 * Returns a public view of an APPROVED entry, or null.
 * Pending/rejected entries are treated exactly like missing ones.
 */
export async function getPublicEntry(slug) {
  const entry = await prisma.entry.findFirst({ where: { ...PUBLIC_WHERE, slug }, select: PUBLIC_SELECT });
  return entry ? toPublicEntry(entry) : null;
}

/** Approved entries for the public story wall, newest first. */
export async function listPublicEntries({ page, pageSize }) {
  const [rows, total] = await prisma.$transaction([
    prisma.entry.findMany({
      where: PUBLIC_WHERE,
      select: PUBLIC_SELECT,
      orderBy: [{ createdAt: 'desc' }, { slug: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.entry.count({ where: PUBLIC_WHERE }),
  ]);
  return { entries: rows.map(toPublicEntry), total, page, pageSize, hasMore: page * pageSize < total };
}
