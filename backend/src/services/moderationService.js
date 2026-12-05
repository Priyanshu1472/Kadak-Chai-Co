// AI moderation: MOCK MODE.
// The Groq integration comes in a later phase. For now every new entry is
// marked "pending" for AI review, and a person moderates it manually.

export function moderateEntry() {
  return {
    aiStatus: 'pending',
    aiDecision: null,
    aiScore: null,
    aiReason: null,
    aiModel: null,
    aiReviewedAt: null,
  };
}
