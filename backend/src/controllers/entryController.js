// Request handlers for /api/entries. Validation runs before these (see routes).
import { createEntry, getPublicEntry, listPublicEntries } from '../services/entryService.js';
import { AppError } from '../utils/AppError.js';

const SUBMIT_MESSAGES = {
  approved: 'Thank you! Your story has been approved and is now part of #MyChaiBreak.',
  rejected: 'Thank you for sharing. Unfortunately, your story does not meet our campaign guidelines.',
  pending_review: 'Thank you! Your story has been received and will be reviewed by our team.',
  pending: 'Thank you! Your story has been received and will be reviewed by our team.',
};

export async function submitEntry(req, res) {
  // AI moderation runs automatically inside createEntry.
  // req.app.locals.moderateStory is set by createApp (tests can replace it).
  const entry = await createEntry(req.validated.body, { moderate: req.app.locals.moderateStory });
  res.status(201).json({
    entry,
    message: SUBMIT_MESSAGES[entry.status] ?? SUBMIT_MESSAGES.pending,
  });
}

export async function listPublicStories(req, res) {
  res.json(await listPublicEntries(req.validated.query));
}

export async function showPublicEntry(req, res) {
  const entry = await getPublicEntry(req.validated.params.slug);
  if (!entry) {
    // Same response for "missing", "pending" and "rejected" so nothing leaks.
    throw new AppError(404, 'Story not found.', { code: 'NOT_FOUND' });
  }
  res.json({ entry });
}
