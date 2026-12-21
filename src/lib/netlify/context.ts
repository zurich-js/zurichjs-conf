/**
 * Netlify's request context, or null on any other host.
 *
 * Preferred over request headers for the visitor's IP and country because a
 * client cannot forge it.
 */

interface NetlifyRequestContext {
  ip?: string;
  geo?: { country?: { code?: string } };
}

export function getNetlifyContext(): NetlifyRequestContext | null {
  const { Netlify } = globalThis as { Netlify?: { context?: NetlifyRequestContext | null } };
  return Netlify?.context ?? null;
}
