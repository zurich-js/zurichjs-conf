import type { NextApiHandler, NextApiRequest, NextApiResponse } from 'next';
import { describe, expect, it, vi } from 'vitest';

vi.mock('stripe', () => ({
  default: class {
    constructor() {
      throw new Error('Stripe must not be contacted');
    }
  },
}));

vi.mock('@/config/env', () => {
  const env = {
    baseUrl: 'http://localhost:3000',
    supabase: { url: 'https://db.invalid', publishableKey: 'x', secretKey: 'x' },
    stripe: { publishableKey: 'x', secretKey: 'x', webhookSecret: 'x' },
    email: { resendApiKey: 'x', from: 'x', replyTo: 'x' },
  };
  return { env, clientEnv: env, serverEnv: env };
});

vi.mock('resend', () => ({ Resend: class {} }));

const routes: Record<string, () => Promise<{ default: NextApiHandler }>> = {
  'create-checkout-session': () => import('@/pages/api/create-checkout-session'),
  'checkout/create-session': () => import('@/pages/api/checkout/create-session'),
  'tickets/waitlist': () => import('@/pages/api/tickets/waitlist'),
  'workshops/waitlist': () => import('@/pages/api/workshops/waitlist'),
  'verify-student': () => import('@/pages/api/verify-student'),
  'cart/abandoned': () => import('@/pages/api/cart/abandoned'),
  'easter-egg/claim': () => import('@/pages/api/easter-egg/claim'),
  'team-request': () => import('@/pages/api/team-request'),
  'discount/generate': () => import('@/pages/api/discount/generate'),
  'discount/corporate/claim': () => import('@/pages/api/discount/corporate/claim'),
};

describe('public sales routes after the edition has ended', () => {
  it.each(Object.keys(routes))('%s refuses with 410', async (route) => {
    const { default: handler } = await routes[route]();
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    await handler(
      { method: 'POST', headers: {}, body: {}, query: {}, socket: {} } as unknown as NextApiRequest,
      { status, json, setHeader: vi.fn() } as unknown as NextApiResponse,
    );
    expect(status).toHaveBeenCalledExactlyOnceWith(410);
    expect(json).toHaveBeenCalledWith({ success: false, error: expect.stringContaining('has ended') });
  });
});
