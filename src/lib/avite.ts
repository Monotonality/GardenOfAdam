/**
 * Avite (Adam Invites) client, types, calendar exports, and Supabase RPC helpers.
 */

import { GARDENER_SUPABASE_KEY, GARDENER_SUPABASE_URL } from './gardener';

export type RsvpStatus = 'pending' | 'going' | 'maybe' | 'not_going';
export type BringingCategory =
  | 'personality'
  | 'drinks'
  | 'food'
  | 'cash'
  | 'other';
export type ThemePreset =
  | 'neon-night'
  | 'sunset-disco'
  | 'velvet-club'
  | 'acid-pop'
  | 'cobalt-bash';

export interface AviteEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  timezone: string;
  location_name: string | null;
  location_url: string | null;
  dress_code: string | null;
  host_name: string;
  theme_preset: ThemePreset;
  is_public: boolean;
  created_at?: string;
  updated_at?: string;
  admin_secret?: string;
}

export interface AviteEventSummary extends AviteEvent {
  going_headcount: number;
  going_guests: number;
  maybe_count: number;
  not_going_count: number;
  pending_count: number;
  total_guests: number;
}

export interface AviteGuest {
  id: string;
  event_id: string;
  name: string;
  group_name: string | null;
  status: RsvpStatus;
  guest_count: number;
  plus_one_name: string | null;
  bringing: BringingCategory[];
  bringing_other_text: string | null;
  bringing_cash_amount: number | null;
  responded_at: string | null;
  updated_at: string;
}

export interface AviteComment {
  id: string;
  event_id: string;
  guest_id: string;
  author_name: string;
  body: string;
  emoji: string | null;
  created_at: string;
}

export interface AviteEventBundle {
  event: AviteEvent;
  guests: AviteGuest[];
  comments: AviteComment[];
}

export interface AviteDirectoryData {
  upcoming: AviteEventSummary[];
  past: AviteEventSummary[];
}

export interface HostAuthCredentials {
  masterPasscode?: string;
  slug?: string;
  adminSecret?: string;
}

export interface HostVerifyResult {
  authorized: boolean;
  access: 'master' | 'event' | 'none';
  events: Array<
    AviteEvent & {
      going_headcount: number;
      total_guests: number;
    }
  >;
}

export interface BringingOptionMeta {
  id: BringingCategory;
  label: string;
}

export const BRINGING_OPTIONS: readonly BringingOptionMeta[] = [
  { id: 'personality', label: 'Personality' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'food', label: 'Food' },
  { id: 'cash', label: 'Cash' },
  { id: 'other', label: 'Other' },
] as const;

export const THEME_PRESETS: Record<
  ThemePreset,
  { label: string; accent: string }
> = {
  'neon-night': { label: 'Ultramarine', accent: '#1b2fbf' },
  'sunset-disco': { label: 'Amber', accent: '#9a5600' },
  'velvet-club': { label: 'Slate', accent: '#334155' },
  'acid-pop': { label: 'Pine', accent: '#166534' },
  'cobalt-bash': { label: 'Ink', accent: '#0e1116' },
};

export const STATUS_LABELS: Record<RsvpStatus, string> = {
  going: 'Going',
  maybe: 'Maybe',
  not_going: "Can't Go",
  pending: 'Invited',
};

export async function callAviteRpc<T>(
  rpcName: string,
  params: Record<string, unknown> = {},
  signal?: AbortSignal,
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
      signal,
    },
  );

  if (!response.ok) {
    let message = response.statusText || 'Request failed';
    try {
      const errBody = (await response.json()) as {
        message?: string;
        hint?: string;
      };
      if (errBody?.message) {
        message = errBody.message;
      }
    } catch {
      const text = await response.text().catch(() => '');
      if (text) message = text;
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function listAviteEvents(
  signal?: AbortSignal,
): Promise<AviteDirectoryData> {
  return callAviteRpc<AviteDirectoryData>('list_avite_events', {}, signal);
}

export function getAviteEvent(
  slug: string,
  signal?: AbortSignal,
): Promise<AviteEventBundle | null> {
  return callAviteRpc<AviteEventBundle | null>(
    'get_avite_event',
    { p_slug: slug },
    signal,
  );
}

export function submitAviteRsvp(params: {
  slug: string;
  guestId: string;
  status: Exclude<RsvpStatus, 'pending'>;
  guestCount: number;
  plusOneName: string | null;
  bringing: BringingCategory[];
  bringingOtherText: string | null;
  bringingCashAmount: number | null;
}): Promise<AviteGuest> {
  return callAviteRpc<AviteGuest>('submit_avite_rsvp_v2', {
    p_slug: params.slug,
    p_guest_id: params.guestId,
    p_status: params.status,
    p_guest_count: params.guestCount,
    p_plus_one_name: params.plusOneName,
    p_bringing: params.bringing,
    p_bringing_other_text: params.bringingOtherText,
    p_bringing_cash_amount: params.bringingCashAmount,
  });
}

export function postAviteComment(params: {
  slug: string;
  guestId: string;
  body: string;
  emoji: string | null;
}): Promise<AviteComment> {
  return callAviteRpc<AviteComment>('post_avite_comment', {
    p_slug: params.slug,
    p_guest_id: params.guestId,
    p_body: params.body,
    p_emoji: params.emoji,
  });
}

export function verifyHostAccess(
  credentials: HostAuthCredentials,
  signal?: AbortSignal,
): Promise<HostVerifyResult> {
  return callAviteRpc<HostVerifyResult>(
    'host_avite_verify',
    {
      p_master_passcode: credentials.masterPasscode ?? null,
      p_slug: credentials.slug ?? null,
      p_admin_secret: credentials.adminSecret ?? null,
    },
    signal,
  );
}

export function hostGetEventDetail(
  credentials: HostAuthCredentials,
  eventId: string,
  signal?: AbortSignal,
): Promise<AviteEventBundle> {
  return callAviteRpc<AviteEventBundle>(
    'host_avite_get_event',
    {
      p_master_passcode: credentials.masterPasscode ?? null,
      p_event_id: eventId,
      p_admin_secret: credentials.adminSecret ?? null,
    },
    signal,
  );
}

export function hostUpsertEvent(
  credentials: HostAuthCredentials,
  payload: {
    id?: string | null;
    slug: string;
    title: string;
    description: string;
    starts_at: string;
    ends_at: string | null;
    timezone: string;
    location_name: string | null;
    location_url: string | null;
    dress_code: string | null;
    host_name: string;
    theme_preset: ThemePreset;
    is_public: boolean;
  },
): Promise<AviteEvent> {
  return callAviteRpc<AviteEvent>('host_avite_upsert_event', {
    p_master_passcode: credentials.masterPasscode ?? null,
    p_admin_secret: credentials.adminSecret ?? null,
    p_id: payload.id ?? null,
    p_slug: payload.slug,
    p_title: payload.title,
    p_description: payload.description,
    p_starts_at: payload.starts_at,
    p_ends_at: payload.ends_at,
    p_timezone: payload.timezone,
    p_location_name: payload.location_name,
    p_location_url: payload.location_url,
    p_dress_code: payload.dress_code,
    p_host_name: payload.host_name,
    p_theme_preset: payload.theme_preset,
    p_is_public: payload.is_public,
  });
}

export function hostImportGuests(
  credentials: HostAuthCredentials,
  eventId: string,
  names: string[],
  groupName?: string | null,
): Promise<{
  inserted_count: number;
  skipped_count: number;
  guests: AviteGuest[];
}> {
  return callAviteRpc('host_avite_import_guests_grouped', {
    p_master_passcode: credentials.masterPasscode ?? null,
    p_event_id: eventId,
    p_admin_secret: credentials.adminSecret ?? null,
    p_names: names,
    p_group_name: groupName?.trim() || null,
  });
}

export function hostSetGuestGroup(
  credentials: HostAuthCredentials,
  eventId: string,
  guestId: string,
  groupName: string | null,
): Promise<AviteGuest> {
  return callAviteRpc<AviteGuest>('host_avite_set_guest_group', {
    p_master_passcode: credentials.masterPasscode ?? null,
    p_event_id: eventId,
    p_admin_secret: credentials.adminSecret ?? null,
    p_guest_id: guestId,
    p_group_name: groupName?.trim() || null,
  });
}

export function hostRemoveGuest(
  credentials: HostAuthCredentials,
  eventId: string,
  guestId: string,
): Promise<{ deleted: boolean; id: string }> {
  return callAviteRpc('host_avite_remove_guest', {
    p_master_passcode: credentials.masterPasscode ?? null,
    p_event_id: eventId,
    p_admin_secret: credentials.adminSecret ?? null,
    p_guest_id: guestId,
  });
}

export function hostDeleteComment(
  credentials: HostAuthCredentials,
  eventId: string,
  commentId: string,
): Promise<{ deleted: boolean; id: string }> {
  return callAviteRpc('host_avite_delete_comment', {
    p_master_passcode: credentials.masterPasscode ?? null,
    p_event_id: eventId,
    p_admin_secret: credentials.adminSecret ?? null,
    p_comment_id: commentId,
  });
}

export function hostDeleteEvent(
  masterPasscode: string,
  eventId: string,
): Promise<{ deleted: boolean; id: string }> {
  return callAviteRpc('host_avite_delete_event', {
    p_master_passcode: masterPasscode,
    p_event_id: eventId,
  });
}

export function filterGuests(
  guests: AviteGuest[],
  query: string,
): AviteGuest[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return guests;
  return guests.filter(
    (g) =>
      g.name.toLowerCase().includes(normalized) ||
      (g.plus_one_name?.toLowerCase().includes(normalized) ?? false) ||
      (g.group_name?.toLowerCase().includes(normalized) ?? false),
  );
}

export interface GuestGroupBucket {
  key: string;
  label: string;
  groupName: string | null;
  goingHeadcount: number;
  totalGuests: number;
  guests: AviteGuest[];
}

export function getUniqueGuestGroups(guests: AviteGuest[]): string[] {
  const byLower = new Map<string, string>();
  for (const guest of guests) {
    const clean = guest.group_name?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!byLower.has(key)) {
      byLower.set(key, clean);
    }
  }
  return [...byLower.values()].sort((a, b) => a.localeCompare(b));
}

export function groupGuestsByGroup(guests: AviteGuest[]): GuestGroupBucket[] {
  const buckets = new Map<string, GuestGroupBucket>();

  for (const guest of guests) {
    const clean = guest.group_name?.trim() || null;
    const key = clean ? clean.toLowerCase() : '__ungrouped__';
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        key,
        label: clean ?? 'Other Guests',
        groupName: clean,
        goingHeadcount: 0,
        totalGuests: 0,
        guests: [],
      };
      buckets.set(key, bucket);
    }
    bucket.guests.push(guest);
    bucket.totalGuests += 1;
    if (guest.status === 'going') {
      bucket.goingHeadcount += Math.max(1, guest.guest_count || 1);
    }
  }

  return [...buckets.values()].sort((a, b) => {
    if (a.groupName === null && b.groupName !== null) return 1;
    if (a.groupName !== null && b.groupName === null) return -1;
    return a.label.localeCompare(b.label);
  });
}

export function formatCashAmount(amount: number | null | undefined): string {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '$5';
  const rounded = Math.round(num * 100) / 100;
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

const bringingLabelMap = new Map(
  BRINGING_OPTIONS.map((item) => [item.id, item.label]),
);

export function formatGuestBringingItem(
  category: BringingCategory,
  guest: Pick<AviteGuest, 'bringing_cash_amount' | 'bringing_other_text'>,
): string {
  const label = bringingLabelMap.get(category) ?? category;
  if (category === 'cash') {
    return `${label}: ${formatCashAmount(guest.bringing_cash_amount ?? 5)}`;
  }
  if (category === 'other' && guest.bringing_other_text?.trim()) {
    return `${label}: ${guest.bringing_other_text.trim()}`;
  }
  return label;
}

export interface EventStats {
  goingHeadcount: number;
  goingGuests: number;
  plusOnesCount: number;
  maybeHeadcount: number;
  maybeCount: number;
  notGoingCount: number;
  pendingCount: number;
  totalGuests: number;
  bringingCounts: Record<BringingCategory, number>;
  cashTotal: number;
  otherItems: Array<{ guestName: string; text: string }>;
}

export function computeEventStats(guests: AviteGuest[]): EventStats {
  const bringingCounts: Record<BringingCategory, number> = {
    personality: 0,
    drinks: 0,
    food: 0,
    cash: 0,
    other: 0,
  };
  const otherItems: Array<{ guestName: string; text: string }> = [];

  let goingHeadcount = 0;
  let goingGuests = 0;
  let plusOnesCount = 0;
  let maybeHeadcount = 0;
  let maybeCount = 0;
  let notGoingCount = 0;
  let pendingCount = 0;
  let cashTotal = 0;

  for (const guest of guests) {
    const count = Math.max(1, guest.guest_count || 1);
    if (guest.status === 'going') {
      goingGuests += 1;
      goingHeadcount += count;
      plusOnesCount += count - 1;
    } else if (guest.status === 'maybe') {
      maybeCount += 1;
      maybeHeadcount += count;
      plusOnesCount += count - 1;
    } else if (guest.status === 'not_going') {
      notGoingCount += 1;
    } else {
      pendingCount += 1;
    }

    if (guest.status === 'going' || guest.status === 'maybe') {
      for (const item of guest.bringing || []) {
        if (item in bringingCounts) {
          bringingCounts[item] += 1;
        }
      }
      if (guest.bringing?.includes('cash')) {
        const amt = Number(guest.bringing_cash_amount ?? 5);
        if (Number.isFinite(amt) && amt > 0) {
          cashTotal += amt;
        }
      }
      if (
        guest.bringing?.includes('other') &&
        guest.bringing_other_text?.trim()
      ) {
        otherItems.push({
          guestName: guest.name,
          text: guest.bringing_other_text.trim(),
        });
      }
    }
  }

  return {
    goingHeadcount,
    goingGuests,
    plusOnesCount,
    maybeHeadcount,
    maybeCount,
    notGoingCount,
    pendingCount,
    totalGuests: guests.length,
    bringingCounts,
    cashTotal: Math.round(cashTotal * 100) / 100,
    otherItems,
  };
}

export type PieSegmentKey = 'going' | 'plus_ones' | 'maybe' | 'not_going';

export interface RsvpPieSegment {
  key: PieSegmentKey;
  label: string;
  count: number;
  share: number;
  color: string;
}

export function buildRsvpPieSegments(stats: EventStats): RsvpPieSegment[] {
  const raw: Array<{
    key: PieSegmentKey;
    label: string;
    count: number;
    color: string;
  }> = [
    {
      key: 'going',
      label: 'Going',
      count: stats.goingGuests,
      color: 'var(--color-signal-mark)',
    },
    {
      key: 'plus_ones',
      label: 'Plus Ones',
      count: stats.plusOnesCount,
      color: 'var(--color-accent)',
    },
    {
      key: 'maybe',
      label: 'Maybe',
      count: stats.maybeCount,
      color: 'color-mix(in srgb, var(--color-accent) 42%, var(--color-bg))',
    },
    {
      key: 'not_going',
      label: 'Not Going',
      count: stats.notGoingCount,
      color: 'var(--color-fg-bold)',
    },
  ];

  const total = raw.reduce((sum, item) => sum + item.count, 0);
  return raw.map((item) => ({
    ...item,
    share: total > 0 ? item.count / total : 0,
  }));
}

export function parseGuestNamesInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const piece of raw.split(/[\r\n,]+/)) {
    const clean = piece.trim().replace(/\s+/g, ' ');
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean.slice(0, 100));
  }

  return result;
}

export function slugifyEventTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export interface CountdownReading {
  label: 'Countdown' | 'Status';
  text: string;
  isLive: boolean;
}

export function formatCountdown(
  startsAt: string,
  endsAt: string | null,
  nowMs: number,
  includeSeconds = true,
): CountdownReading {
  const startMs = new Date(startsAt).getTime();
  if (Number.isNaN(startMs)) {
    return { label: 'Status', text: 'Scheduled', isLive: false };
  }

  const endMs = endsAt
    ? new Date(endsAt).getTime()
    : startMs + 12 * 60 * 60 * 1000;

  if (nowMs >= startMs) {
    if (!Number.isNaN(endMs) && nowMs > endMs) {
      return { label: 'Status', text: 'Ended', isLive: false };
    }
    return { label: 'Status', text: 'Happening now', isLive: true };
  }

  const totalSeconds = Math.max(0, Math.floor((startMs - nowMs) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (days > 0 || hours > 0) parts.push(`${pad(hours)}h`);
  parts.push(`${pad(minutes)}m`);
  if (includeSeconds) parts.push(`${pad(seconds)}s`);

  return {
    label: 'Countdown',
    text: parts.join(' '),
    isLive: true,
  };
}

export function formatPartsInTimezone(
  iso: string | null | undefined,
  timezone: string,
): { date: string; time: string } {
  if (!iso) return { date: '', time: '' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '', time: '' };

  const safeTz = timezone || 'America/Chicago';
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: safeTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(d);

    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((p) => p.type === type)?.value ?? '';
    const hour = get('hour') === '24' ? '00' : get('hour');
    return {
      date: `${get('year')}-${get('month')}-${get('day')}`,
      time: `${hour}:${get('minute')}`,
    };
  } catch {
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    };
  }
}

export function zonedDateTimeToIso(
  dateStr: string,
  timeStr: string,
  timezone: string,
): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = (timeStr || '00:00').split(':').map(Number);
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);

  let resolved = utcGuess;
  for (let i = 0; i < 2; i += 1) {
    const observed = formatPartsInTimezone(
      new Date(resolved).toISOString(),
      timezone,
    );
    const [oy, om, od] = observed.date.split('-').map(Number);
    const [oh, omin] = observed.time.split(':').map(Number);
    const observedAsUtc = Date.UTC(oy, om - 1, od, oh, omin, 0, 0);
    const diff = utcGuess - observedAsUtc;
    if (diff === 0) break;
    resolved += diff;
  }

  return new Date(resolved).toISOString();
}

export function formatEventDateRange(
  startsAt: string,
  endsAt: string | null,
  timezone: string,
): { dateLabel: string; timeLabel: string } {
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) {
    return { dateLabel: '', timeLabel: '' };
  }

  const safeTz = timezone || 'America/Chicago';
  let dateLabel: string;
  let startTime: string;
  try {
    dateLabel = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: safeTz,
    }).format(start);

    startTime = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: safeTz,
      timeZoneName: 'short',
    }).format(start);
  } catch {
    dateLabel = start.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    startTime = start.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  if (!endsAt) {
    return { dateLabel, timeLabel: startTime };
  }

  const end = new Date(endsAt);
  if (Number.isNaN(end.getTime())) {
    return { dateLabel, timeLabel: startTime };
  }

  try {
    const startParts = formatPartsInTimezone(startsAt, safeTz);
    const endParts = formatPartsInTimezone(endsAt, safeTz);
    const endTime = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: safeTz,
    }).format(end);

    if (startParts.date && endParts.date && startParts.date !== endParts.date) {
      const endDateLabel = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone: safeTz,
      }).format(end);
      return {
        dateLabel,
        timeLabel: `${startTime} – ${endDateLabel} ${endTime}`,
      };
    }

    return { dateLabel, timeLabel: `${startTime} – ${endTime}` };
  } catch {
    return { dateLabel, timeLabel: startTime };
  }
}

function formatIcsUtc(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildIcsContent(event: AviteEvent, inviteUrl: string): string {
  const start = new Date(event.starts_at);
  const end = event.ends_at
    ? new Date(event.ends_at)
    : new Date(start.getTime() + 3 * 60 * 60 * 1000);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GardenOfAdam//Avite//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@gardenofadam.com`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `DESCRIPTION:${escapeIcsText([event.description, `RSVP: ${inviteUrl}`].filter(Boolean).join('\n\n'))}`,
    ...(event.location_name
      ? [`LOCATION:${escapeIcsText(event.location_name)}`]
      : []),
    `URL:${inviteUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function buildGoogleCalendarUrl(
  event: AviteEvent,
  inviteUrl: string,
): string {
  const start = new Date(event.starts_at);
  const end = event.ends_at
    ? new Date(event.ends_at)
    : new Date(start.getTime() + 3 * 60 * 60 * 1000);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${formatIcsUtc(start)}/${formatIcsUtc(end)}`,
    details: [event.description, `RSVP: ${inviteUrl}`]
      .filter(Boolean)
      .join('\n\n'),
  });

  if (event.location_name) {
    params.set('location', event.location_name);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function buildGuestsCsv(guests: AviteGuest[]): string {
  const header = [
    'Name',
    'Group',
    'Status',
    'Headcount',
    'Plus One',
    'Bringing',
    'Cash Amount',
    'Other Details',
    'Updated At',
  ];

  const rows = guests.map((guest) => [
    guest.name,
    guest.group_name ?? '',
    STATUS_LABELS[guest.status],
    String(guest.status === 'not_going' ? 0 : guest.guest_count),
    guest.plus_one_name ?? '',
    (guest.bringing || []).join('; '),
    guest.bringing?.includes('cash')
      ? String(guest.bringing_cash_amount ?? 5)
      : '',
    guest.bringing_other_text ?? '',
    guest.updated_at,
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function getInviteUrl(slug: string, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  return `${base}/apps/avite/?event=${encodeURIComponent(slug)}`;
}

export function getHostSecretUrl(
  slug: string,
  adminSecret: string,
  origin?: string,
): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  return `${base}/apps/avite/host/?event=${encodeURIComponent(slug)}&key=${encodeURIComponent(adminSecret)}`;
}
