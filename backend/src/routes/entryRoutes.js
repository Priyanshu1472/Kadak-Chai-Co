import { Router } from 'express';
import { listPublicStories, submitEntry, showPublicEntry } from '../controllers/entryController.js';
import { validate } from '../middlewares/validate.js';
import { createEntrySchema, publicListQuerySchema, slugParamSchema } from '../validators/entryValidator.js';

// Express 5 forwards errors from async handlers to the error handler automatically.
export function createEntryRoutes({ submissionLimiter }) {
  const router = Router();
  router.get('/', validate(publicListQuerySchema, 'query'), listPublicStories);
  router.post('/', submissionLimiter, validate(createEntrySchema), submitEntry);
  router.get('/:slug', validate(slugParamSchema, 'params'), showPublicEntry);
  return router;
}
