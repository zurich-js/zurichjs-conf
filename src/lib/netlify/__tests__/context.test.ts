import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NextApiRequest } from 'next';
import { detectCountryFromRequest } from '@/lib/geo/detect-country';
import { getClientIp } from '@/lib/rate-limit';

afterEach(() => vi.unstubAllGlobals());

const request = (headers: Record<string, string>) => ({ headers }) as unknown as NextApiRequest;

function stubNetlify() {
  vi.stubGlobal('Netlify', { context: { ip: '203.0.113.9', geo: { country: { code: 'CH' } } } });
}

describe('visitor IP', () => {
  it('ignores a forged x-forwarded-for on Netlify, so rate limits hold', () => {
    stubNetlify();
    expect(getClientIp(request({ 'x-forwarded-for': '1.2.3.4' }))).toBe('203.0.113.9');
  });

  it('uses x-forwarded-for on other hosts', () => {
    expect(getClientIp(request({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' }))).toBe('1.2.3.4');
  });
});

describe('visitor country', () => {
  it('comes from Netlify when no cookie is set, over a forged Vercel header', () => {
    stubNetlify();
    expect(detectCountryFromRequest(request({ 'x-vercel-ip-country': 'US' }))).toBe('CH');
  });

  it('still honours the detected-country cookie first', () => {
    stubNetlify();
    expect(detectCountryFromRequest(request({ cookie: 'detected-country=DE' }))).toBe('DE');
  });
});
