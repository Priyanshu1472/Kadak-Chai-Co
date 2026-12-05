// Story submission service.
// MOCK: no backend yet. Replace the body of submitStory with a real
// POST /api/stories call when the API is ready. Keep the same return shape.
import { delay } from '../utils/delay.js';
import { MOCK_DELAY_MS } from '../utils/constants.js';

/**
 * Submits a chai-break story.
 * @param {{ fullName: string, city: string, contact: string, story: string, consent: boolean }} data
 * @returns {Promise<{ id: string, status: string }>}
 */
export async function submitStory(data) {
  await delay(MOCK_DELAY_MS);
  if (!data?.consent) {
    throw new Error('Consent is required.');
  }
  return { id: `SUB-${Date.now()}`, status: 'pending' };
}
