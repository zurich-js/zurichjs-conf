import type { GetStaticPropsContext } from 'next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getVisibleSpeakersWithSessions } = vi.hoisted(() => ({
  getVisibleSpeakersWithSessions: vi.fn(),
}));

vi.mock('@/config/edition', () => ({
  edition: { year: 2026, hasEnded: false, archivedOn: '2026-12-21' },
}));
vi.mock('@/lib/sponsorship/sponsors', () => ({ getPublicSponsors: vi.fn() }));
vi.mock('@/lib/partnerships/public', () => ({ getPublicCommunityPartners: vi.fn() }));
vi.mock('@/lib/program/schedule', () => ({ buildPublicProgramScheduleItems: vi.fn(), getPublicScheduleRows: vi.fn() }));
vi.mock('@/lib/cfp/speakers', () => ({
  getVisibleSpeakersWithSessions,
  getProgramSpeakerCount: async () => 1,
}));
vi.mock('@/lib/analytics/server', () => ({ serverAnalytics: { captureException: vi.fn() } }));

import { getStaticProps } from '@/pages/speakers';

const render = async () => {
  const pending = getStaticProps({} as GetStaticPropsContext);
  await vi.advanceTimersByTimeAsync(60_000);
  const result = await pending;
  return { html: JSON.stringify(result), revalidate: 'revalidate' in result ? result.revalidate : undefined };
};

describe('/speakers static data', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('includes the speakers when the database takes a few seconds', async () => {
    getVisibleSpeakersWithSessions.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve([{ first_name: 'Ada' }]), 3_000)),
    );
    const { html, revalidate } = await render();
    expect(html).toContain('Ada');
    expect(revalidate).toBe(86_400);
  });

  it('retries within minutes when the speakers could not be loaded', async () => {
    getVisibleSpeakersWithSessions.mockRejectedValue(new Error('database down'));
    const { revalidate } = await render();
    expect(revalidate).toBe(300);
  });
});
