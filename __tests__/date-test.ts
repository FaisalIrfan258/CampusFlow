import { formatShortDate } from '@/utils/date';

describe('formatShortDate', () => {
  it('formats an ISO date predictably', () => {
    expect(formatShortDate('2026-11-12T00:00:00.000Z')).toBe('Nov 12, 2026');
  });
});
