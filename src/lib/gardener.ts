/**
 * Gardener first-party web analytics client, privacy-first telemetry helpers,
 * and Supabase RPC types.
 */

export const GARDENER_SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://vbqmbfixwrwajvuipxnz.supabase.co';

export const GARDENER_SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_W0qRSGOvsRxDYsm6TYugaA_qndpDJGB';

export type TrafficCategory = 'Direct' | 'Search' | 'Social' | 'Referral';
export type DeviceType = 'Desktop' | 'Mobile' | 'Tablet';
export type ThemePreference = 'light' | 'dark';
export type DateWindowOption = 1 | 7 | 30 | 0;

export interface GardenerFilters {
  days: DateWindowOption;
  path: string | null;
  source: TrafficCategory | null;
  focusDate: string | null;
}

export interface GardenerSummary {
  total_views: number;
  unique_sessions: number;
  avg_engaged_seconds: number;
  avg_scroll_pct: number;
  bounce_rate_pct: number;
  prev_views: number | null;
  prev_sessions: number | null;
  prev_engaged_seconds: number | null;
  prev_scroll_pct: number | null;
  prev_bounce_rate_pct: number | null;
}

export interface GardenerTimeseriesPoint {
  bucket: string;
  date: string;
  label: string;
  views: number;
  sessions: number;
  avg_engaged_seconds: number;
}

export interface GardenerSourceCategory {
  category: TrafficCategory;
  sessions: number;
  views: number;
  share_pct: number;
}

export interface GardenerSourceDetail {
  source_name: string;
  category: TrafficCategory;
  sessions: number;
  views: number;
  share_pct: number;
}

export interface GardenerScrollFunnel {
  total_views: number;
  reached_25: number;
  reached_50: number;
  reached_75: number;
  reached_100: number;
}

export interface GardenerTopPage {
  path: string;
  views: number;
  unique_sessions: number;
  avg_engaged_seconds: number;
  avg_scroll_pct: number;
  share_pct: number;
}

export interface GardenerAudienceItem {
  label: string;
  sessions: number;
  share_pct: number;
}

export interface GardenerAudience {
  devices: GardenerAudienceItem[];
  browsers: GardenerAudienceItem[];
  themes: GardenerAudienceItem[];
}

export interface GardenerGeoCountry {
  iso_numeric: string;
  iso_alpha2: string;
  country_name: string;
  region: string;
  weight: number;
  modeled_views: number;
}

export interface GardenerDashboardData {
  granularity: 'hour' | 'day';
  window_start: string;
  window_end: string;
  summary: GardenerSummary;
  timeseries: GardenerTimeseriesPoint[];
  sources: GardenerSourceCategory[];
  source_details: GardenerSourceDetail[];
  scroll_funnel: GardenerScrollFunnel;
  top_pages: GardenerTopPage[];
  audience: GardenerAudience;
  geo: GardenerGeoCountry[];
  filters: {
    days: number | null;
    path: string | null;
    source: TrafficCategory | null;
    focus_date: string | null;
  };
}

export interface TrackPageviewPayload {
  p_pageview_id: string;
  p_session_id: string;
  p_path: string;
  p_page_title: string | null;
  p_referrer_host: string | null;
  p_utm_source: string | null;
  p_utm_medium: string | null;
  p_utm_campaign: string | null;
  p_device_type: DeviceType;
  p_browser: string;
  p_os: string;
  p_theme: ThemePreference;
  p_viewport_width: number | null;
}

export interface TrackEngagementPayload {
  p_pageview_id: string;
  p_engaged_seconds: number;
  p_max_scroll_pct: number;
}

const SESSION_STORAGE_KEY = 'gardener:sid';
const OPT_OUT_KEY = 'gardener:opt-out';
const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|lighthouse|pagespeed|pingdom|prerender|headlesschrome|phantomjs|jsdom/i;

export const GARDENER_PAGEVIEW_EVENT = 'gardener:pageview-recorded';

let pendingPageviewPromise: Promise<void> | null = null;
let lastRecordedAtMs: number | null = null;

export function setPendingPageview(promise: Promise<void> | null): void {
  pendingPageviewPromise = promise;
}

export async function awaitPendingPageview(): Promise<void> {
  if (pendingPageviewPromise) {
    await pendingPageviewPromise.catch(() => {});
  }
}

export function markPageviewRecorded(): void {
  lastRecordedAtMs = Date.now();
}

export function consumeRecentPageviewSignal(withinMs = 5000): boolean {
  if (lastRecordedAtMs === null) return false;
  const fresh = Date.now() - lastRecordedAtMs <= withinMs;
  lastRecordedAtMs = null;
  return fresh;
}

export function createUuid(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function normalizeRoutePath(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0]?.trim() || '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  const trimmed = withLeading.replace(/\/+$/, '');
  if (!trimmed) return '/';
  if (/\.[a-zA-Z0-9]+$/.test(trimmed)) return trimmed;
  return `${trimmed}/`;
}

export function extractReferrerHost(referrer: string): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (
      !host ||
      host === 'gardenofadam.com' ||
      host === 'localhost' ||
      host === '127.0.0.1'
    ) {
      return null;
    }
    return host;
  } catch {
    return null;
  }
}

export function parseUtmParams(search: string): {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
} {
  if (!search) {
    return { utm_source: null, utm_medium: null, utm_campaign: null };
  }
  const params = new URLSearchParams(search);
  return {
    utm_source: params.get('utm_source')?.trim() || null,
    utm_medium: params.get('utm_medium')?.trim() || null,
    utm_campaign: params.get('utm_campaign')?.trim() || null,
  };
}

export function detectDeviceProfile(
  userAgent: string,
  viewportWidth: number,
): { device_type: DeviceType; browser: string; os: string } {
  const ua = userAgent || '';

  let device_type: DeviceType = 'Desktop';
  if (/ipad|tablet|playbook|silk/i.test(ua)) {
    device_type = 'Tablet';
  } else if (
    /mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua) ||
    (viewportWidth > 0 && viewportWidth < 640)
  ) {
    device_type = 'Mobile';
  } else if (
    viewportWidth >= 640 &&
    viewportWidth <= 1024 &&
    /touch/i.test(ua)
  ) {
    device_type = 'Tablet';
  }

  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) browser = 'Chrome';
  else if (/safari/i.test(ua) && !/chrome|crios|android/i.test(ua))
    browser = 'Safari';

  let os = 'Other';
  if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/mac os x|macintosh/i.test(ua)) os = 'macOS';
  else if (/windows/i.test(ua)) os = 'Windows';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { device_type, browser, os };
}

export function isLocalOrPrivateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.startsWith('192.168.') ||
    host.startsWith('10.')
  );
}

export function isTrackingAllowed(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (
    nav.doNotTrack === '1' ||
    nav.doNotTrack === 'yes' ||
    nav.globalPrivacyControl === true
  ) {
    return false;
  }

  try {
    if (window.localStorage.getItem(OPT_OUT_KEY) === 'true') {
      return false;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  if (BOT_UA_PATTERN.test(nav.userAgent || '')) {
    return false;
  }

  return true;
}

export function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return createUuid();
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const created = createUuid();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return createUuid();
  }
}

export function computeScrollPercent(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined')
    return 0;
  const docEl = document.documentElement;
  const scrollHeight = Math.max(
    docEl.scrollHeight || 0,
    document.body?.scrollHeight || 0,
  );
  if (scrollHeight <= 0) return 0;
  const viewport = window.innerHeight || docEl.clientHeight || 0;
  if (scrollHeight <= viewport) return 100;
  const reached = (window.scrollY || 0) + viewport;
  return Math.min(100, Math.max(0, Math.round((reached / scrollHeight) * 100)));
}

export function getCurrentTheme(): ThemePreference {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';
}

export async function callGardenerRpc<T>(
  rpcName: string,
  params: Record<string, unknown>,
  options?: { keepalive?: boolean; signal?: AbortSignal },
): Promise<T> {
  const response = await fetch(
    `${GARDENER_SUPABASE_URL}/rest/v1/rpc/${rpcName}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: GARDENER_SUPABASE_KEY,
        Authorization: `Bearer ${GARDENER_SUPABASE_KEY}`,
      },
      body: JSON.stringify(params),
      keepalive: options?.keepalive ?? false,
      signal: options?.signal,
    },
  );

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(
      `Gardener RPC ${rpcName} failed (${response.status}): ${text || response.statusText}`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function trackPageview(payload: TrackPageviewPayload): Promise<void> {
  return callGardenerRpc<void>(
    'track_pageview',
    payload as unknown as Record<string, unknown>,
    { keepalive: true },
  );
}

export function trackEngagement(
  payload: TrackEngagementPayload,
): Promise<void> {
  return callGardenerRpc<void>(
    'track_engagement',
    payload as unknown as Record<string, unknown>,
    { keepalive: true },
  );
}

export function fetchGardenerDashboard(
  filters: GardenerFilters,
  signal?: AbortSignal,
): Promise<GardenerDashboardData> {
  return callGardenerRpc<GardenerDashboardData>(
    'get_gardener_dashboard',
    {
      p_days: filters.days,
      p_path: filters.path,
      p_source: filters.source,
      p_focus_date: filters.focusDate,
    },
    { signal },
  );
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}
