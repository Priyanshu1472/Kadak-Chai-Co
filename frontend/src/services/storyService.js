// Public story API: submit a story, list approved stories, read one story.
import { ApiError, apiRequest } from './apiClient.js';
import { isValidSlug } from '../../../shared/validation/entrySchema.js';

// Statuses the success screen knows how to explain. Anything else is "unknown".
const KNOWN_STATUSES = ['approved', 'rejected', 'pending_review', 'pending'];

export const STORIES_PAGE_SIZE = 6;

/**
 * Submits the form and returns { id, status } from the server's answer.
 * - `id` is the public reference (slug), or null if the answer had none.
 * - `status` is approved / rejected / pending_review / pending, or "unknown"
 *   for a missing or unexpected value: the UI never assumes a story is approved.
 */
export async function submitStory({ fullName, city, contact, story, consent }) {
  const data = await apiRequest('/entries', {
    method: 'POST',
    body: { fullName, city, contact, story, consent },
  });
  const entry = data?.entry;
  const id = isValidSlug(entry?.slug) ? entry.slug : null;
  const status = KNOWN_STATUSES.includes(entry?.status) ? entry.status : 'unknown';
  return { id, status };
}

/** One page of APPROVED stories for the wall: { stories, hasMore, total }. */
export async function getStories({ page = 1, pageSize = STORIES_PAGE_SIZE } = {}) {
  const data = await apiRequest(`/entries?page=${page}&pageSize=${pageSize}`);
  if (!Array.isArray(data?.entries)) {
    throw new ApiError('We could not load the stories right now. Please try again.', { code: 'BAD_RESPONSE' });
  }
  return {
    // Ignore malformed items instead of breaking the whole wall.
    stories: data.entries.filter((item) => isValidSlug(item?.slug) && typeof item.story === 'string'),
    hasMore: data.hasMore === true,
    total: Number.isInteger(data.total) ? data.total : data.entries.length,
  };
}

/** One approved story by its reference. Throws an ApiError with status 404 if it is not public. */
export async function getStory(slug) {
  if (!isValidSlug(slug)) throw new ApiError('Story not found.', { status: 404, code: 'NOT_FOUND' });
  const data = await apiRequest(`/entries/${slug}`);
  if (!data?.entry || typeof data.entry.story !== 'string') {
    throw new ApiError('We could not load this story right now. Please try again.', { code: 'BAD_RESPONSE' });
  }
  return data.entry;
}
