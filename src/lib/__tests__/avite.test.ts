import { describe, expect, it } from 'vitest';

import {
  type AviteEvent,
  type AviteGuest,
  buildGoogleCalendarUrl,
  buildGuestsCsv,
  buildIcsContent,
  buildRsvpPieSegments,
  computeEventStats,
  filterGuests,
  formatCountdown,
  formatPartsInTimezone,
  getUniqueGuestGroups,
  groupGuestsByGroup,
  isSafeHttpUrl,
  parseGuestNamesInput,
  slugifyEventTitle,
  zonedDateTimeToIso,
} from '../avite';

const sampleGuests: AviteGuest[] = [
  {
    id: 'g1',
    event_id: 'e1',
    name: 'Alex Rivera',
    group_name: 'Group A',
    status: 'going',
    guest_count: 2,
    plus_one_name: 'Sam',
    bringing: ['drinks', 'cash', 'other'],
    bringing_other_text: 'Ice & Solo cups',
    bringing_cash_amount: 10,
    responded_at: '2026-12-16T12:00:00Z',
    updated_at: '2026-12-16T12:00:00Z',
  },
  {
    id: 'g2',
    event_id: 'e1',
    name: 'Jordan Lee',
    group_name: 'Group B',
    status: 'maybe',
    guest_count: 1,
    plus_one_name: null,
    bringing: ['personality'],
    bringing_other_text: null,
    bringing_cash_amount: null,
    responded_at: '2026-12-16T13:00:00Z',
    updated_at: '2026-12-16T13:00:00Z',
  },
  {
    id: 'g3',
    event_id: 'e1',
    name: 'Taylor Kim',
    group_name: 'Group A',
    status: 'not_going',
    guest_count: 1,
    plus_one_name: null,
    bringing: [],
    bringing_other_text: null,
    bringing_cash_amount: null,
    responded_at: '2026-12-16T14:00:00Z',
    updated_at: '2026-12-16T14:00:00Z',
  },
  {
    id: 'g4',
    event_id: 'e1',
    name: 'Morgan Patel',
    group_name: null,
    status: 'pending',
    guest_count: 1,
    plus_one_name: null,
    bringing: [],
    bringing_other_text: null,
    bringing_cash_amount: null,
    responded_at: null,
    updated_at: '2026-12-16T10:00:00Z',
  },
];

describe('avite utilities', () => {
  it('filters guests by name, plus-one, or group case-insensitively', () => {
    expect(filterGuests(sampleGuests, '')).toHaveLength(4);
    expect(filterGuests(sampleGuests, 'alex').map((g) => g.id)).toEqual(['g1']);
    expect(filterGuests(sampleGuests, 'SAM').map((g) => g.id)).toEqual(['g1']);
    expect(filterGuests(sampleGuests, 'patel').map((g) => g.id)).toEqual([
      'g4',
    ]);
    expect(filterGuests(sampleGuests, 'group a').map((g) => g.id)).toEqual([
      'g1',
      'g3',
    ]);
  });

  it('groups guests alphabetically with ungrouped last and calculates going headcount per group', () => {
    expect(getUniqueGuestGroups(sampleGuests)).toEqual(['Group A', 'Group B']);
    const grouped = groupGuestsByGroup(sampleGuests);
    expect(grouped.map((b) => b.label)).toEqual([
      'Group A',
      'Group B',
      'Other Guests',
    ]);
    expect(grouped[0].goingHeadcount).toBe(2);
    expect(grouped[0].totalGuests).toBe(2);
    expect(grouped[1].goingHeadcount).toBe(0);
    expect(grouped[2].groupName).toBeNull();
  });

  it('computes headcount, status counts, and bringing tallies', () => {
    const stats = computeEventStats(sampleGuests);

    expect(stats.goingHeadcount).toBe(2);
    expect(stats.goingGuests).toBe(1);
    expect(stats.plusOnesCount).toBe(1);
    expect(stats.maybeCount).toBe(1);
    expect(stats.maybeHeadcount).toBe(1);
    expect(stats.notGoingCount).toBe(1);
    expect(stats.pendingCount).toBe(1);
    expect(stats.totalGuests).toBe(4);
    expect(stats.bringingCounts).toEqual({
      personality: 1,
      drinks: 1,
      food: 0,
      cash: 1,
      other: 1,
    });
    expect(stats.cashTotal).toBe(10);
    expect(stats.otherItems).toEqual([
      { guestName: 'Alex Rivera', text: 'Ice & Solo cups' },
    ]);
  });

  it('parses newline and comma separated guest lists with deduplication', () => {
    const parsed = parseGuestNamesInput(
      '  Alex   Rivera,\nJordan Lee\n\nalex rivera, Taylor Kim  ',
    );
    expect(parsed).toEqual(['Alex Rivera', 'Jordan Lee', 'Taylor Kim']);
  });

  it('slugifies event titles cleanly', () => {
    expect(slugifyEventTitle("Adam's Rooftop Kickoff 2027!")).toBe(
      'adam-s-rooftop-kickoff-2027',
    );
  });

  it('validates safe HTTP(S) URLs only', () => {
    expect(isSafeHttpUrl('https://maps.google.com/?q=Dallas')).toBe(true);
    expect(isSafeHttpUrl('http://example.com')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('')).toBe(false);
  });

  it('builds valid .ics and Google Calendar URLs', () => {
    const event: AviteEvent = {
      id: 'evt-123',
      slug: 'rooftop-party',
      title: 'Rooftop Hang, Vol. 1',
      description: 'Bring vibes',
      starts_at: '2026-12-31T20:00:00Z',
      ends_at: '2027-01-01T01:00:00Z',
      timezone: 'America/Chicago',
      location_name: 'Downtown Rooftop, Dallas',
      location_url: 'https://maps.google.com/?q=Dallas',
      dress_code: 'Festive',
      host_name: 'Adam',
      theme_preset: 'neon-night',
      is_public: true,
    };

    const inviteUrl =
      'https://www.gardenofadam.com/apps/avite/?event=rooftop-party';
    const ics = buildIcsContent(event, inviteUrl);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('SUMMARY:Rooftop Hang\\, Vol. 1');
    expect(ics).toContain('DTSTART:20261231T200000Z');
    expect(ics).toContain('DTEND:20270101T010000Z');

    const gcal = buildGoogleCalendarUrl(event, inviteUrl);
    expect(gcal).toContain('calendar.google.com/calendar/render');
    expect(gcal).toContain('Rooftop+Hang%2C+Vol.+1');
  });

  it('exports guest CSV with formula injection protection', () => {
    const csv = buildGuestsCsv([
      {
        ...sampleGuests[0],
        name: '=HYPERLINK("evil")',
      },
    ]);
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain('Group A');
    expect(csv).toContain('drinks; cash; other');
    expect(csv).toContain('Ice & Solo cups');
  });

  it('formats countdowns before, during, and after an event', () => {
    const start = '2026-12-31T20:00:00Z';
    const end = '2027-01-01T01:00:00Z';

    expect(
      formatCountdown(
        start,
        end,
        new Date('2026-12-29T18:30:15Z').getTime(),
        true,
      ),
    ).toEqual({
      label: 'Countdown',
      text: '2d 01h 29m 45s',
      isLive: true,
    });

    expect(
      formatCountdown(
        start,
        end,
        new Date('2026-12-29T18:30:15Z').getTime(),
        false,
      ),
    ).toEqual({
      label: 'Countdown',
      text: '2d 01h 29m',
      isLive: true,
    });

    expect(
      formatCountdown(start, end, new Date('2026-12-31T21:00:00Z').getTime()),
    ).toEqual({
      label: 'Status',
      text: 'Happening now',
      isLive: true,
    });

    expect(
      formatCountdown(start, end, new Date('2027-01-01T02:00:00Z').getTime()),
    ).toEqual({
      label: 'Status',
      text: 'Ended',
      isLive: false,
    });
  });

  it('builds pie chart segments for going, +1s, maybe, and not going', () => {
    const stats = computeEventStats(sampleGuests);
    const segments = buildRsvpPieSegments(stats);
    expect(
      segments.map((seg) => ({
        key: seg.key,
        label: seg.label,
        count: seg.count,
      })),
    ).toEqual([
      { key: 'going', label: 'Going', count: 1 },
      { key: 'plus_ones', label: 'Plus Ones', count: 1 },
      { key: 'maybe', label: 'Maybe', count: 1 },
      { key: 'not_going', label: 'Not Going', count: 1 },
    ]);
    expect(segments.every((seg) => seg.share === 0.25)).toBe(true);
  });

  it('converts date/time parts cleanly to and from a target timezone', () => {
    const iso = zonedDateTimeToIso('2026-12-19', '19:00', 'America/Chicago');
    expect(iso).toBe('2026-12-20T01:00:00.000Z');
    expect(formatPartsInTimezone(iso, 'America/Chicago')).toEqual({
      date: '2026-12-19',
      time: '19:00',
    });

    const summerIso = zonedDateTimeToIso(
      '2026-07-04',
      '18:30',
      'America/Chicago',
    );
    expect(summerIso).toBe('2026-07-04T23:30:00.000Z');
    expect(formatPartsInTimezone(summerIso, 'America/Chicago')).toEqual({
      date: '2026-07-04',
      time: '18:30',
    });
  });
});
