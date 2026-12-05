// Values shared across the app. Change them here, not in components.

export const BRAND_NAME = 'Kadak Chai Co.';
export const CAMPAIGN_TAG = '#MyChaiBreak';

// Limits shared with the backend.
export { STORY_MAX_LENGTH, STORY_MIN_LENGTH } from '../../../shared/validation/entrySchema.js';

// Entry statuses (same values as the backend).
// pending:        saved, AI moderation not finished (or saved before AI moderation existed)
// pending_review: the AI could not decide; an admin must approve or reject
export const SUBMISSION_STATUS = {
  PENDING: 'pending',
  PENDING_REVIEW: 'pending_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export const STATUS_LABELS = {
  pending: 'Pending',
  pending_review: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
};

// Statuses an admin can still approve or reject.
export const REVIEWABLE_STATUSES = [SUBMISSION_STATUS.PENDING_REVIEW, SUBMISSION_STATUS.PENDING];

// Used by the status filter tabs.
export const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: SUBMISSION_STATUS.PENDING_REVIEW, label: STATUS_LABELS.pending_review },
  { value: SUBMISSION_STATUS.APPROVED, label: STATUS_LABELS.approved },
  { value: SUBMISSION_STATUS.REJECTED, label: STATUS_LABELS.rejected },
];

export const AI_CATEGORY_LABELS = {
  funny: 'Funny',
  nostalgic: 'Nostalgic',
  wholesome: 'Wholesome',
  other: 'Other',
};

// Submissions per page on the admin dashboard.
export const ADMIN_PAGE_SIZE = 25;
