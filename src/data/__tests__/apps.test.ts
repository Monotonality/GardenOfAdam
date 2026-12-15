import { describe, expect, it } from 'vitest';

import apps, { getAppBySlug, getApps, getInternalAppSlugs } from '../apps';

describe('apps data', () => {
  it('registers Gardener as a live internal web app', () => {
    expect(apps.length).toBeGreaterThanOrEqual(1);
    const published = getApps();
    const gardener = getAppBySlug('gardener');

    expect(gardener).toBeDefined();
    expect(gardener?.title).toBe('Gardener');
    expect(gardener?.url).toBe('/apps/gardener/');
    expect(gardener?.isExternal).toBe(false);
    expect(published.some((app) => app.slug === 'gardener')).toBe(true);
    expect(getInternalAppSlugs()).toContain('gardener');
    expect(getAppBySlug('nonexistent')).toBeUndefined();
  });
});
