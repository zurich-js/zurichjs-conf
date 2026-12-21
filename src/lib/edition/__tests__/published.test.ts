import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/supabase/client', () => ({
  createServiceRoleClient: () => {
    throw new Error('The archive must not read the database');
  },
}));

import {
  getPublishedCommunityPartners,
  getPublishedProgram,
  getPublishedSpeakers,
  getPublishedSponsors,
} from '@/lib/edition/published';

describe('the 2026 archive', () => {
  it('is served without the database, with every image in the repository', async () => {
    const published = JSON.stringify([
      await getPublishedSpeakers(),
      await getPublishedProgram(),
      await getPublishedSponsors(),
      await getPublishedCommunityPartners(),
    ]);
    const images = new Set(published.match(/\/images\/editions\/2026\/[^"]+/g));
    expect(images.size).toBeGreaterThan(100);
    expect([...images].filter((image) => !existsSync(path.join('public', image)))).toEqual([]);
    expect(published).not.toContain('supabase.co');
  });

  it('has a social card for every speaker', async () => {
    const { speakers } = await getPublishedSpeakers();
    const missing = speakers.filter(({ slug }) => !existsSync(`public/og/speakers/${slug}.png`));
    expect(missing).toEqual([]);
  });
});
