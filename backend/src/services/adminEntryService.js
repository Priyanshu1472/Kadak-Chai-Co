// Admin view of entries: list, details, manual decisions and statistics.
// Admins identify entries by their slug (the reference shown to participants).
import { prisma } from '../lib/prisma.js';
import { REVIEWABLE_STATUSES } from '../validators/adminValidator.js';
import { AppError } from '../utils/AppError.js';

// Fields for the list: no contact details (not needed there).
const LIST_FIELDS = {
  slug: true,
  fullName: true,
  city: true,
  story: true,
  status: true,
  aiStatus: true,
  aiDecision: true,
  aiCategory: true,
  createdAt: true,
};

const DETAIL_FIELDS = {
  ...LIST_FIELDS,
  contact: true,
  contactType: true,
  consent: true,
  consentAt: true,
  aiReason: true,
  aiCaption: true,
  aiModel: true,
  aiReviewedAt: true,
  reviewedBy: true,
  reviewedAt: true,
  updatedAt: true,
};

/** API shape used by the admin frontend (`id` = slug, `submittedAt` = createdAt). */
function toAdminEntry({ slug, createdAt, ...rest }) {
  return { id: slug, ...rest, submittedAt: createdAt };
}

export async function listEntries({ status, q, page, pageSize }) {
  const where = {};
  if (status !== 'all') where.status = status;
  if (q) {
    where.OR = ['fullName', 'city', 'story', 'slug'].map((field) => ({
      [field]: { contains: q, mode: 'insensitive' },
    }));
  }

  const [rows, total] = await prisma.$transaction([
    prisma.entry.findMany({
      where,
      select: LIST_FIELDS,
      orderBy: [{ createdAt: 'desc' }, { slug: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.entry.count({ where }),
  ]);
  return { submissions: rows.map(toAdminEntry), total, page, pageSize };
}

export async function getEntry(slug) {
  const row = await prisma.entry.findUnique({ where: { slug }, select: DETAIL_FIELDS });
  if (!row) throw new AppError(404, 'Submission not found.', { code: 'NOT_FOUND' });
  return toAdminEntry(row);
}

/**
 * Manual approve/reject. Only entries that still need a person
 * (pending_review, or pending from before AI moderation) can be changed.
 * The status check and the update happen in ONE query, so two admins
 * cannot both decide the same entry.
 */
export async function decideEntry(slug, status, adminUsername) {
  const { count } = await prisma.entry.updateMany({
    where: { slug, status: { in: REVIEWABLE_STATUSES } },
    data: { status, reviewedBy: adminUsername, reviewedAt: new Date() },
  });

  if (count === 0) {
    const existing = await prisma.entry.findUnique({ where: { slug }, select: { status: true } });
    if (!existing) throw new AppError(404, 'Submission not found.', { code: 'NOT_FOUND' });
    throw new AppError(409, `This story is already ${existing.status}. Only stories awaiting review can be decided manually.`, {
      code: 'ALREADY_DECIDED',
    });
  }
  return getEntry(slug);
}

/** Counts per status for the dashboard. */
export async function getStats() {
  const groups = await prisma.entry.groupBy({ by: ['status'], _count: { _all: true } });
  const stats = { total: 0, approved: 0, rejected: 0, pending_review: 0, pending: 0 };
  for (const group of groups) {
    stats[group.status] = group._count._all;
    stats.total += group._count._all;
  }
  return stats;
}
