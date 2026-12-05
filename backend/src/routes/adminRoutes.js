import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { noStore, requireAdmin, requireSameOrigin } from '../middlewares/adminAuth.js';
import { validate } from '../middlewares/validate.js';
import { adminSlugParamSchema, decisionSchema, listQuerySchema, loginSchema } from '../validators/adminValidator.js';

// Everything under /api/admin. Only /login works without a session.
export function createAdminRoutes({ loginLimiter }) {
  const router = Router();
  router.use(noStore, requireSameOrigin);

  router.post('/login', loginLimiter, validate(loginSchema), admin.login);
  router.post('/logout', admin.logout); // works even with an expired session

  router.use(requireAdmin);
  router.get('/session', admin.currentSession);
  router.get('/stats', admin.showStats);
  router.get('/submissions', validate(listQuerySchema, 'query'), admin.listSubmissions);
  router.get('/submissions/:slug', validate(adminSlugParamSchema, 'params'), admin.showSubmission);
  router.patch(
    '/submissions/:slug/status',
    validate(adminSlugParamSchema, 'params'),
    validate(decisionSchema),
    admin.updateSubmissionStatus
  );
  return router;
}
