import { Router } from 'express';

const router = Router();

// Health check: confirms the API is running. Used by tests and local setup checks.
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'kadak-chai-backend' });
});

export default router;
