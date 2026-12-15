import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  callGardenerRpc,
  detectDeviceProfile,
  extractReferrerHost,
  formatDuration,
  isLocalOrPrivateHost,
  isTrackingAllowed,
  normalizeRoutePath,
  parseUtmParams,
} from '../gardener';

describe('gardener telemetry utilities', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('normalizes route paths consistently with trailingSlash', () => {
    expect(normalizeRoutePath('/')).toBe('/');
    expect(normalizeRoutePath('/about')).toBe('/about/');
    expect(normalizeRoutePath('/apps/gardener/?utm_source=x#top')).toBe(
      '/apps/gardener/',
    );
    expect(normalizeRoutePath('/feed.xml')).toBe('/feed.xml');
  });

  it('extracts external referrer host and ignores self-referrals', () => {
    expect(extractReferrerHost('')).toBeNull();
    expect(
      extractReferrerHost('https://www.gardenofadam.com/about/'),
    ).toBeNull();
    expect(extractReferrerHost('http://localhost:3000/')).toBeNull();
    expect(extractReferrerHost('https://www.google.com/search?q=adam')).toBe(
      'google.com',
    );
    expect(extractReferrerHost('https://news.ycombinator.com/item?id=1')).toBe(
      'news.ycombinator.com',
    );
  });

  it('parses UTM query parameters', () => {
    expect(parseUtmParams('')).toEqual({
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
    });
    expect(
      parseUtmParams(
        '?utm_source=linkedin&utm_medium=social&utm_campaign=launch',
      ),
    ).toEqual({
      utm_source: 'linkedin',
      utm_medium: 'social',
      utm_campaign: 'launch',
    });
  });

  it('detects coarse device, browser, and OS families', () => {
    expect(
      detectDeviceProfile(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        1440,
      ),
    ).toEqual({ device_type: 'Desktop', browser: 'Chrome', os: 'macOS' });

    expect(
      detectDeviceProfile(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1',
        390,
      ),
    ).toEqual({ device_type: 'Mobile', browser: 'Safari', os: 'iOS' });
  });

  it('identifies local and private hostnames', () => {
    expect(isLocalOrPrivateHost('localhost')).toBe(true);
    expect(isLocalOrPrivateHost('127.0.0.1')).toBe(true);
    expect(isLocalOrPrivateHost('192.168.1.24')).toBe(true);
    expect(isLocalOrPrivateHost('www.gardenofadam.com')).toBe(false);
  });

  it('allows standard browser traffic on localhost and blocks DNT, opt-out, and bots', () => {
    const origUa = navigator.userAgent;
    const origDnt = navigator.doNotTrack;

    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36',
    });
    expect(isTrackingAllowed()).toBe(true);

    Object.defineProperty(navigator, 'doNotTrack', {
      configurable: true,
      value: '1',
    });
    expect(isTrackingAllowed()).toBe(false);
    Object.defineProperty(navigator, 'doNotTrack', {
      configurable: true,
      value: origDnt,
    });

    window.localStorage.setItem('gardener:opt-out', 'true');
    expect(isTrackingAllowed()).toBe(false);

    window.localStorage.clear();
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: origUa,
    });
    expect(isTrackingAllowed()).toBe(false);
  });

  it('formats durations cleanly', () => {
    expect(formatDuration(0)).toBe('0s');
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(90)).toBe('1m 30s');
    expect(formatDuration(125)).toBe('2m 05s');
  });

  it('calls Supabase RPC endpoint with publishable key headers', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const res = await callGardenerRpc<{ ok: boolean }>(
      'get_gardener_dashboard',
      {
        p_days: 30,
      },
    );

    expect(res).toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).toContain('/rest/v1/rpc/get_gardener_dashboard');
    expect(init?.method).toBe('POST');
  });
});
