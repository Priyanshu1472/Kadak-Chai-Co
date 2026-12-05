import { beforeEach, describe, it, expect } from 'vitest';
import {
  filterSubmissions,
  getStats,
  getSubmissionById,
  getSubmissions,
  resetMockSubmissions,
  updateSubmissionStatus,
} from '../src/services/adminService.js';

beforeEach(() => {
  resetMockSubmissions();
});

describe('adminService (mock)', () => {
  it('counts submissions per status', async () => {
    const stats = getStats(await getSubmissions());
    expect(stats.total).toBe(stats.pending + stats.approved + stats.rejected);
    expect(stats.total).toBe(12);
  });

  it('filters by status and search term', async () => {
    const list = await getSubmissions();
    expect(filterSubmissions(list, { status: 'rejected' }).every((s) => s.status === 'rejected')).toBe(true);
    expect(filterSubmissions(list, { search: 'mumbai' }).map((s) => s.id)).toEqual(['SUB-1010']);
    expect(filterSubmissions(list, { status: 'approved', search: 'mumbai' })).toEqual([]);
  });

  it('updates a submission status', async () => {
    const updated = await updateSubmissionStatus('SUB-1012', 'approved');
    expect(updated.status).toBe('approved');
    expect((await getSubmissionById('SUB-1012')).status).toBe('approved');
  });

  it('rejects unknown statuses and ids', async () => {
    await expect(updateSubmissionStatus('SUB-1012', 'deleted')).rejects.toThrow('Invalid status');
    await expect(getSubmissionById('NOPE')).rejects.toThrow('not found');
  });
});
