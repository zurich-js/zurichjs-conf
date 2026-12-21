import type { NextApiResponse } from 'next';
import { edition } from '@/config/edition';

export const SALES_CLOSED_MESSAGE = `ZurichJS Conf ${edition.year} has ended. Tickets and workshops are no longer on sale.`;

/** Answers 410 and returns true once the edition has ended, whatever stock remains. */
export function rejectIfSalesClosed(res: NextApiResponse): boolean {
  if (!edition.hasEnded) return false;
  res.status(410).json({ success: false, error: SALES_CLOSED_MESSAGE });
  return true;
}
