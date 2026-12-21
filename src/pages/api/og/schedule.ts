import type { NextApiRequest, NextApiResponse } from 'next';
import { renderScheduleOg } from '@/lib/og/program-images';
import { sendOgImage } from '@/lib/og/runtime-node';
import { getPublishedProgram } from '@/lib/edition/published';

export default async function handler(req: NextApiRequest, res: NextApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const items = await getPublishedProgram();

    await sendOgImage(res, renderScheduleOg({
      counts: {
        community: items.filter((item) => item.date === '2026-09-09').length,
        workshops: items.filter((item) => item.date === '2026-09-10').length,
        talks: items.filter((item) => item.date === '2026-09-11').length,
      },
    }));
  } catch (error) {
    console.error('[OG] Failed to render schedule image:', error);
    res.status(500).json({ error: 'Failed to render OG image' });
  }
}
