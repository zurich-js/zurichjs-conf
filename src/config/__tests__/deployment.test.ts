import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPreviewUrl, resolveDeployment } from '../deployment';

afterEach(() => vi.unstubAllEnvs());

const NETLIFY = {
  NETLIFY: 'true',
  URL: 'https://conf.zurichjs.com',
  DEPLOY_PRIME_URL: 'https://deploy-preview-7--zurichjs-conf.netlify.app',
  BRANCH: 'main',
  COMMIT_REF: 'abc1234567',
};

describe('resolveDeployment', () => {
  it('uses the primary URL for a Netlify production build', () => {
    expect(resolveDeployment({ ...NETLIFY, CONTEXT: 'production' })).toEqual({
      env: 'production',
      url: 'https://conf.zurichjs.com',
      gitBranch: 'main',
      gitCommitSha: 'abc1234567',
    });
  });

  it.each(['deploy-preview', 'branch-deploy', 'some-custom-context', undefined])(
    'treats Netlify context %s as a preview with its own URL, never production',
    (CONTEXT) => {
      const deployment = resolveDeployment({ ...NETLIFY, CONTEXT });
      expect(deployment.env).toBe('preview');
      expect(deployment.url).toBe('https://deploy-preview-7--zurichjs-conf.netlify.app');
    }
  );

  it('adds the scheme to the bare host Vercel provides', () => {
    expect(resolveDeployment({ VERCEL_ENV: 'preview', VERCEL_URL: 'conf-abc.vercel.app' })).toMatchObject({
      env: 'preview',
      url: 'https://conf-abc.vercel.app',
    });
  });

  it('claims no environment outside a hosted build', () => {
    expect(resolveDeployment({})).toMatchObject({ env: null, url: null });
    expect(resolveDeployment({ VERCEL_ENV: 'development', VERCEL_URL: 'localhost' })).toMatchObject({
      env: null,
      url: null,
    });
  });
});

describe('getPreviewUrl', () => {
  it('is null on production so canonical URLs keep using NEXT_PUBLIC_BASE_URL', () => {
    vi.stubEnv('NEXT_PUBLIC_DEPLOY_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_DEPLOY_URL', 'https://conf.zurichjs.com');
    expect(getPreviewUrl()).toBeNull();
  });
});
