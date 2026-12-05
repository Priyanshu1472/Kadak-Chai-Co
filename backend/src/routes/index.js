import { Router } from 'express';
import { createEntryRoutes } from './entryRoutes.js';

export function createRoutes(options) {
  const router = Router();

  // Health check: confirms the API is running.
  router.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'kadak-chai-backend' });
  });

  router.use('/entries', createEntryRoutes(options));
  return router;
}
