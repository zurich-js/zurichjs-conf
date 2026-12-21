/**
 * Checks that every public 2026 URL still works on a deployment.
 *
 *   node scripts/check-public-urls.mjs https://deploy-preview-1--example.netlify.app
 *   node scripts/check-public-urls.mjs https://conf.zurichjs.com --record
 *
 * Each URL must answer 200 with the recorded canonical, title and no new noindex, or
 * redirect permanently, in one hop, to a page that answers 200.
 * --record replaces the baseline's expected values with what the deployment serves now.
 */
import { readFile, writeFile } from 'node:fs/promises';

const BASELINE = new URL('./public-urls.json', import.meta.url);
const [base, flag] = process.argv.slice(2);
if (!base) {
  console.error('Usage: node scripts/check-public-urls.mjs <base-url> [--record]');
  process.exit(2);
}

const get = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(45_000) });

async function inspect(path) {
  const res = await get(new URL(path, base));
  const body = await res.text();
  const canonical = body.match(/rel="canonical"[^>]*href="([^"]+)"/)?.[1] ?? null;
  const title = body.match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? null;
  const robots = body.match(/name="robots"[^>]*content="([^"]+)"/)?.[1] ?? '';
  return {
    status: res.status,
    location: res.headers.get('location'),
    expected: { canonical, title, noindex: robots.includes('noindex') },
  };
}

async function problemsWith({ path, ...want }) {
  const got = await inspect(path);
  if (got.status === 301 || got.status === 308) {
    const target = new URL(got.location, new URL(path, base));
    const { status } = await get(target);
    return status === 200 ? [] : [`redirects to ${target.href}, which answers ${status}`];
  }
  if (got.status !== 200) return [`answers ${got.status}`];
  return Object.keys(got.expected)
    .filter((key) => got.expected[key] !== want[key])
    .map((key) => `${key} is ${JSON.stringify(got.expected[key])}, was ${JSON.stringify(want[key])}`);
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
  const recorded = await mapInBatches(urls, async ({ path }) => {
    const { status, expected } = await inspect(path);
    if (status !== 200) throw new Error(`${path} answers ${status}; the baseline was not changed`);
    return { path, ...expected };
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
