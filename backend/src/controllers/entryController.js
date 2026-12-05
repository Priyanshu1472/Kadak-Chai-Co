// Request handlers for /api/entries. Validation runs before these (see routes).
import { createEntry, getPublicEntry } from '../services/entryService.js';
import { AppError } from '../utils/AppError.js';

export async function submitEntry(req, res) {
  const entry = await createEntry(req.validated.body);
  res.status(201).json({
    entry,
    message: 'Thank you! Your story has been received and will be reviewed by our team.',
  });
}

export async function showPublicEntry(req, res) {
  const entry = await getPublicEntry(req.validated.params.slug);
  if (!entry) {
    // Same response for "missing", "pending" and "rejected" so nothing leaks.
    throw new AppError(404, 'Story not found.', { code: 'NOT_FOUND' });
  }
  res.json({ entry });
}
