// Values shared across the app. Change them here, not in components.

export const BRAND_NAME = 'Kadak Chai Co.';
export const CAMPAIGN_TAG = '#MyChaiBreak';

export const STORY_MAX_LENGTH = 300;
export const STORY_MIN_LENGTH = 20;

export const SUBMISSION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

// Used by the status filter tabs and badges.
export const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: SUBMISSION_STATUS.PENDING, label: 'Pending' },
  { value: SUBMISSION_STATUS.APPROVED, label: 'Approved' },
  { value: SUBMISSION_STATUS.REJECTED, label: 'Rejected' },
];

// Simulated network delay for mock services (milliseconds).
export const MOCK_DELAY_MS = 700;
