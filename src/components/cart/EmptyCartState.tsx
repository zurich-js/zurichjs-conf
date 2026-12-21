/**
 * Empty Cart State Component
 */

import Head from 'next/head';
import Link from 'next/link';
import { TicketXIcon } from 'lucide-react';
import { Button } from '@/components/atoms';
import { edition } from '@/config/edition';
import { SALES_CLOSED_MESSAGE } from '@/lib/edition/sales';

export function EmptyCartState() {
  return (
    <>
      <Head>
        <title>No Tickets Selected | ZurichJS Conference 2026</title>
      </Head>


      <div className="min-h-screen bg-brand-gray-darkest flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-full flex justify-center">
            <TicketXIcon size={48} className="stroke-brand-red" />
          </div>
          <h1 className="text-3xl font-bold text-brand-white mb-3">{edition.hasEnded ? 'Ticket sales are closed' : 'Your cart is empty'}</h1>
          <p className="text-brand-gray-light mb-8">
            {edition.hasEnded
              ? SALES_CLOSED_MESSAGE
              : 'Add a conference ticket, a workshop seat, or both — they all check out together.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href={edition.hasEnded ? '/talks' : '/#tickets'}>
              <Button variant="primary" asChild>
                {edition.hasEnded ? 'Browse the talks' : 'View Tickets'}
              </Button>
            </Link>
            <Link href="/workshops">
              <Button variant="ghost" asChild>
                Browse Workshops
              </Button>
            </Link>
          </div>
          <p className="mt-8 text-sm text-brand-gray-light">
            Questions?{' '}
            <a
              href="mailto:hello@zurichjs.com"
              className="font-medium text-brand-yellow-main hover:underline"
            >
              hello@zurichjs.com
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
