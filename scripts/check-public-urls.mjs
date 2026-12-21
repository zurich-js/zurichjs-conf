/**
 * Checks that every public 2026 URL still works on a deployment.
 *
 *   node scripts/check-public-urls.mjs https://deploy-preview-1--example.netlify.app
 *   node scripts/check-public-urls.mjs https://conf.zurichjs.com --record
 *
 * Each URL must answer 200 with the recorded canonical, title and noindex, or redirect
 * permanently, in one hop, to a page with the same title and content. The HTML, before any JavaScript
 * runs, must include everything under "contains" and must not sell tickets.
 * Blog posts are dated articles, so they may mention the tickets of their day.
 * --record replaces the baseline's expected values with what the deployment serves now.
 */
import { readFile, writeFile } from 'node:fs/promises';

const PRODUCTION = 'https://conf.zurichjs.com';
const BASELINE = new URL('./public-urls.json', import.meta.url);
const [base, flag] = process.argv.slice(2);
if (!base) {
  console.error('Usage: node scripts/check-public-urls.mjs <base-url> [--record]');
  process.exit(2);
}

const SELLS_TICKETS = [
  /href="\/?#tickets"/,
  /schema\.org\/(InStock|LimitedAvailability)/,
  /(get|grab|book) your (vip )?ticket/i,
  /VIP tickets available/,
  /early bird tickets\./,
];

/** Page text and image alt text, without scripts, tags, or React's comment separators. */
const visibleText = (html) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<img[^>]*? alt="([^"]*)"[^>]*>/g, ' $1 ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(45_000) });

async function inspect(path) {
  const res = await get(new URL(path, base));
  const body = await res.text();
  // A preview names itself in its canonicals; production must name production.
  const canonical =
    body.match(/rel="canonical"[^>]*href="([^"]+)"/)?.[1].replace(new URL(base).origin, PRODUCTION) ?? null;
  const title = body.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? null;
  // Previews are noindex by header on every host, so only production is held to it.
  const header = new URL(base).origin === PRODUCTION ? (res.headers.get('x-robots-tag') ?? '') : '';
  const robots = body.match(/name="robots"[^>]*content="([^"]+)"/)?.[1] ?? '';
  return {
    status: res.status,
    location: res.headers.get('location'),
    body,
    expected: { canonical, title, noindex: `${robots} ${header}`.includes('noindex') },
  };
}

async function problemsWith({ path, contains = [], ...want }) {
  let got = await inspect(path);
  const problems = [];
  if (got.status === 301 || got.status === 308) {
    // The new page must be the same page: same content and title, naming itself as canonical.
    const target = new URL(got.location, new URL(path, base));
    got = await inspect(target.href);
    want = { ...want, canonical: `${PRODUCTION}${target.pathname}` };
    problems.push(...(got.status === 200 ? [] : [`redirects to ${target.href}`]));
  }
  if (got.status !== 200) return [...problems, `answers ${got.status}`];
  const text = visibleText(got.body);
  const missing = contains.filter((needle) => !text.includes(needle.replace(/\s+/g, ' ').trim()));
  return [
    ...Object.keys(got.expected)
      .filter((key) => got.expected[key] !== want[key])
      .map((key) => `${key} is ${JSON.stringify(got.expected[key])}, was ${JSON.stringify(want[key])}`),
    ...(missing.length > 0 ? [`missing ${missing.length} of ${contains.length}: ${missing.slice(0, 3).join(' | ')}`] : []),
    ...SELLS_TICKETS.filter((pattern) => !path.startsWith('/blog/') && pattern.test(got.body)).map((pattern) => `sells tickets: ${pattern}`),
  ];
}

async function mapInBatches(items, fn, size = 6) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return out;
}

const urls = JSON.parse(await readFile(BASELINE, 'utf8'));

if (flag === '--record') {
  const recorded = await mapInBatches(urls, async ({ path, contains }) => {
    const { status, expected } = await inspect(path);
    if (status !== 200) throw new Error(`${path} answers ${status}; the baseline was not changed`);
    return { path, ...expected, ...(contains && { contains }) };
  });
  await writeFile(BASELINE, `${JSON.stringify(recorded, null, 2)}\n`);
  console.log(`Recorded ${recorded.length} URLs`);
} else {
  const results = await mapInBatches(urls, async (url) => ({
    path: url.path,
    problems: await problemsWith(url).catch((error) => [String(error)]),
  }));
  const broken = results.filter(({ problems }) => problems.length > 0);
  for (const { path, problems } of broken) console.log(`${path}: ${problems.join('; ')}`);
  console.log(`${results.length - broken.length} of ${results.length} URLs are healthy`);
  process.exitCode = broken.length > 0 ? 1 : 0;
}
