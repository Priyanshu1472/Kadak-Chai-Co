// Story submission service: sends the form to POST /api/entries.
// The return shape { id, status } is unchanged from the earlier mock,
// so the form and success screen did not need to change.
import { apiRequest } from './apiClient.js';

/**
 * Submits a chai-break story.
 * @param {{ fullName: string, city: string, contact: string, story: string, consent: boolean }} data
 * @returns {Promise<{ id: string, status: string }>} id is the entry's public slug (shown as the reference)
 */
export async function submitStory({ fullName, city, contact, story, consent }) {
  const { entry } = await apiRequest('/entries', {
    method: 'POST',
    body: { fullName, city, contact, story, consent },
  });
  return { id: entry.slug, status: entry.status };
}
