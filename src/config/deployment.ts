/**
 * What this deployment is, independent of the host it runs on.
 *
 * Netlify only exposes CONTEXT, URL and DEPLOY_PRIME_URL while building: its
 * functions see none of them. So `next.config.ts` calls `resolveDeployment()`
 * at build time and inlines the result as NEXT_PUBLIC_DEPLOY_*. Everything else
 * reads those, never the host's own variables.
 */

export type DeployEnv = 'production' | 'preview';

export interface Deployment {
  /** Null outside a hosted build (local dev, tests, CI). */
  env: DeployEnv | null;
  /** Origin that serves this deployment, with scheme and no trailing slash. */
  url: string | null;
  gitBranch: string | null;
  gitCommitSha: string | null;
}

type Env = Record<string, string | undefined>;

export function resolveDeployment(env: Env): Deployment {
  if (env.NETLIFY === 'true') {
    const isProduction = env.CONTEXT === 'production';
    return {
      env: isProduction ? 'production' : 'preview',
      url: (isProduction ? env.URL : env.DEPLOY_PRIME_URL) || null,
      gitBranch: env.BRANCH || null,
      gitCommitSha: env.COMMIT_REF || null,
    };
  }

  if (env.VERCEL_ENV === 'production' || env.VERCEL_ENV === 'preview') {
    return {
      env: env.VERCEL_ENV,
      // VERCEL_URL is a bare host with no scheme.
      url: env.VERCEL_URL ? `https://${env.VERCEL_URL}` : null,
      gitBranch: env.VERCEL_GIT_COMMIT_REF || null,
      gitCommitSha: env.VERCEL_GIT_COMMIT_SHA || null,
    };
  }

  return { env: null, url: null, gitBranch: null, gitCommitSha: null };
}

/** Next.js inlines these, so each must stay a static `process.env.X` reference. */
export function getDeployment(): Deployment {
  const env = process.env.NEXT_PUBLIC_DEPLOY_ENV;
  return {
    env: env === 'production' || env === 'preview' ? env : null,
    url: process.env.NEXT_PUBLIC_DEPLOY_URL || null,
    gitBranch: process.env.NEXT_PUBLIC_DEPLOY_GIT_BRANCH || null,
    gitCommitSha: process.env.NEXT_PUBLIC_DEPLOY_GIT_SHA || null,
  };
}

/** This deployment's own URL when it is a preview, otherwise null. */
export function getPreviewUrl(): string | null {
  const { env, url } = getDeployment();
  return env === 'preview' ? url : null;
}
