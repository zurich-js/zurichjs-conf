/**
 * Create Stripe Checkout Session
 * Handles creating a new checkout session for ticket purchases
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import Stripe from 'stripe';
import { getStripeRedirectUrls } from '@/lib/url';
import { logger } from '@/lib/logger';
import { validateCheckoutPrices } from '@/lib/stripe/validate-checkout';
import { rejectIfSalesClosed } from '@/lib/edition/sales';

const log = logger.scope('Checkout Create Session');

/**
 * Response structure for checkout session creation
 */
interface CheckoutSessionResponse {
  sessionId?: string;
  url?: string;
  error?: string;
}

/**
 * Initialize Stripe with secret key
 */
const getStripeClient = (): Stripe => {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured in environment variables');
  }

  return new Stripe(secretKey, {
    apiVersion: '2025-10-29.clover',
  });
};

/**
 * API Handler for creating Stripe Checkout Sessions
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<CheckoutSessionResponse>
): Promise<void> {
  // Only allow POST requests
  if (req.method !== 'POST') {
    res.status(405).json({
      error: 'Method not allowed',
    });
    return;
  }

  if (rejectIfSalesClosed(res)) return;

  try {
    const { priceId } = req.body;

    if (!priceId || typeof priceId !== 'string') {
      res.status(400).json({
        error: 'Invalid price ID',
      });
      return;
    }

    const stripe = getStripeClient();

    // Validate price corresponds to the current pricing stage
    const validation = await validateCheckoutPrices(stripe, [priceId]);
    if (!validation.valid) {
      log.warn('Checkout blocked: price stage mismatch', { priceId, currentStage: validation.currentStage });
      res.status(400).json({ error: validation.error });
      return;
    }

    // Get Stripe redirect URLs using centralized utility
    const { successUrl, cancelUrl } = getStripeRedirectUrls(req);

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      billing_address_collection: 'required',
      shipping_address_collection: {
        allowed_countries: ['CH', 'DE', 'AT', 'FR', 'IT', 'LI'],
      },
      automatic_tax: {
        enabled: true,
      },
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: 'ZurichJS Conference 2026 Ticket',
          footer: 'Thank you for your purchase! We look forward to seeing you at the conference.',
        },
      },
    });

    // Return both session ID and URL
    res.status(200).json({
      sessionId: session.id,
      url: session.url || undefined,
    });
  } catch (error) {
    log.error('Error creating checkout session', error);

    const errorMessage = error instanceof Error ? error.message : 'Failed to create checkout session';

    res.status(500).json({
      error: errorMessage,
    });
  }
}
