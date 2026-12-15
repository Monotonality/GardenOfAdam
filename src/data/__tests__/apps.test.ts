import { describe, expect, it } from 'vitest';

import apps, { getAppBySlug, getApps, getInternalAppSlugs } from '../apps';

describe('apps data', () => {
  it('starts empty until web apps are connected', () => {
    expect(apps).toEqual([]);
    expect(getApps()).toEqual([]);
    expect(getInternalAppSlugs()).toEqual([]);
    expect(getAppBySlug('nonexistent')).toBeUndefined();
  });
});
