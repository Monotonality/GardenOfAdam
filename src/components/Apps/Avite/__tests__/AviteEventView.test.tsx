import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AviteEventBundle } from '@/lib/avite';
import AviteDirectory from '../AviteDirectory';
import AviteEventView from '../AviteEventView';

const mockBundle: AviteEventBundle = {
  event: {
    id: 'evt-1',
    slug: 'rooftop-bash',
    title: 'Rooftop Bash',
    description: 'Bring good vibes to the roof.',
    starts_at: '2026-12-31T20:00:00Z',
    ends_at: '2027-01-01T01:00:00Z',
    timezone: 'America/Chicago',
    location_name: 'Uptown Terrace',
    location_url: 'https://maps.google.com/?q=Dallas',
    dress_code: 'Neon casual',
    host_name: 'Adam',
    theme_preset: 'neon-night',
    is_public: true,
  },
  guests: [
    {
      id: 'g-alex',
      event_id: 'evt-1',
      name: 'Alex Rivera',
      group_name: 'Group A',
      status: 'pending',
      guest_count: 1,
      plus_one_name: null,
      bringing: [],
      bringing_other_text: null,
      bringing_cash_amount: null,
      responded_at: null,
      updated_at: '2026-12-16T10:00:00Z',
    },
    {
      id: 'g-jordan',
      event_id: 'evt-1',
      name: 'Jordan Lee',
      group_name: 'Group B',
      status: 'going',
      guest_count: 1,
      plus_one_name: null,
      bringing: ['drinks'],
      bringing_other_text: null,
      bringing_cash_amount: null,
      responded_at: '2026-12-16T11:00:00Z',
      updated_at: '2026-12-16T11:00:00Z',
    },
  ],
  comments: [
    {
      id: 'c-1',
      event_id: 'evt-1',
      guest_id: 'g-jordan',
      author_name: 'Jordan Lee',
      body: 'Bringing topo chico!',
      emoji: '🥂',
      created_at: '2026-12-16T11:05:00Z',
    },
  ],
};

describe('Avite event and directory views', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders upcoming events directory', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          upcoming: [
            {
              ...mockBundle.event,
              going_headcount: 3,
              going_guests: 2,
              maybe_count: 1,
              not_going_count: 0,
              pending_count: 2,
              total_guests: 5,
            },
          ],
          past: [],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(<AviteDirectory />);

    expect(
      await screen.findByRole('heading', { name: 'Rooftop Bash' }),
    ).toBeInTheDocument();
    expect(screen.getByText('3 going')).toBeInTheDocument();
  });

  it('allows searching a guest, confirming identity, picking +1 & multiple bringing items with Other text', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (input, init) => {
        const url = String(input);
        if (url.endsWith('/get_avite_event')) {
          return new Response(JSON.stringify(mockBundle), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        if (url.endsWith('/submit_avite_rsvp_v2')) {
          const body = JSON.parse(String(init?.body ?? '{}'));
          return new Response(
            JSON.stringify({
              id: body.p_guest_id,
              event_id: 'evt-1',
              name: 'Alex Rivera',
              group_name: 'Group A',
              status: body.p_status,
              guest_count: body.p_guest_count,
              plus_one_name: body.p_plus_one_name,
              bringing: body.p_bringing,
              bringing_other_text: body.p_bringing_other_text,
              bringing_cash_amount: body.p_bringing_cash_amount,
              responded_at: '2026-12-16T12:00:00Z',
              updated_at: '2026-12-16T12:00:00Z',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response('{}', { status: 404 });
      });

    render(<AviteEventView slug="rooftop-bash" />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Rooftop Bash' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Avite: rooftop-bash');
    expect(screen.queryByText(/AVITE · HOSTED BY/i)).not.toBeInTheDocument();
    expect(screen.getByText('Countdown')).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Pie chart of going, plus ones, maybe, and not going',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Plus Ones')).toBeInTheDocument();

    const backLink = screen.getByRole('link', { name: /all events/i });
    expect(backLink).toHaveAttribute('href', '/apps/avite/');

    const lookupSection = screen.getByRole('region', {
      name: 'Find Your Name & RSVP',
    });
    expect(
      within(lookupSection).getByText('Click on your name to RSVP'),
    ).toBeInTheDocument();
    expect(
      within(lookupSection).getByRole('heading', { name: 'Group A' }),
    ).toBeInTheDocument();
    expect(
      within(lookupSection).getByRole('heading', { name: 'Group B' }),
    ).toBeInTheDocument();

    const searchInput = within(lookupSection).getByPlaceholderText(
      'Search your name...',
    );
    fireEvent.change(searchInput, { target: { value: 'Alex' } });

    const alexTile = within(lookupSection).getByRole('button', {
      name: /Alex Rivera/,
    });
    fireEvent.click(alexTile);

    expect(screen.getByText('RSVP as Alex Rivera?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "Yes, that's me" }));

    fireEvent.click(screen.getByRole('button', { name: '+1 (2 total)' }));
    fireEvent.change(screen.getByLabelText('+1 / Guest name(s) (optional)'), {
      target: { value: 'Sam' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Personality/i }));
    fireEvent.click(screen.getByRole('button', { name: /Drinks/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Cash$/i }));
    const cashInput = screen.getByLabelText('Cash amount ($)');
    expect(cashInput).toHaveValue(5);
    fireEvent.change(cashInput, { target: { value: '15' } });
    fireEvent.click(screen.getByRole('button', { name: /Other/i }));

    const otherInput = screen.getByLabelText('What else are you bringing?');
    fireEvent.change(otherInput, { target: { value: 'Bag of ice' } });

    fireEvent.click(screen.getByRole('button', { name: 'Save RSVP' }));

    await waitFor(() => {
      expect(
        screen.getByText('You are locked in! (Alex Rivera)'),
      ).toBeInTheDocument();
    });

    const submitCall = fetchSpy.mock.calls.find(([url]) =>
      String(url).endsWith('/submit_avite_rsvp_v2'),
    );
    expect(submitCall).toBeDefined();
    const sentPayload = JSON.parse(String(submitCall?.[1]?.body ?? '{}'));
    expect(sentPayload).toMatchObject({
      p_slug: 'rooftop-bash',
      p_guest_id: 'g-alex',
      p_status: 'going',
      p_guest_count: 2,
      p_plus_one_name: 'Sam',
      p_bringing: ['personality', 'drinks', 'cash', 'other'],
      p_bringing_other_text: 'Bag of ice',
      p_bringing_cash_amount: 15,
    });

    expect(screen.getByText('Cash: $15')).toBeInTheDocument();
    expect(screen.getByText('Alex Rivera:')).toBeInTheDocument();
    expect(screen.getByText('Bag of ice')).toBeInTheDocument();

    const rosterSection = screen.getByRole('region', { name: 'Guest List' });
    expect(
      within(rosterSection).getByRole('heading', { name: 'Group A' }),
    ).toBeInTheDocument();
    expect(
      within(rosterSection).getByRole('heading', { name: 'Group B' }),
    ).toBeInTheDocument();

    fireEvent.click(
      within(rosterSection).getByRole('button', { name: 'Group A' }),
    );
    expect(
      within(rosterSection).queryByRole('heading', { name: 'Group B' }),
    ).not.toBeInTheDocument();
  });

  it('allows an unauthenticated visitor to directly edit someone already marked Going', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/get_avite_event')) {
        return new Response(JSON.stringify(mockBundle), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.endsWith('/submit_avite_rsvp_v2')) {
        const body = JSON.parse(String(init?.body ?? '{}'));
        return new Response(
          JSON.stringify({
            id: body.p_guest_id,
            event_id: 'evt-1',
            name: 'Jordan Lee',
            group_name: 'Group B',
            status: body.p_status,
            guest_count: body.p_guest_count,
            plus_one_name: body.p_plus_one_name,
            bringing: body.p_bringing,
            bringing_other_text: body.p_bringing_other_text,
            bringing_cash_amount: body.p_bringing_cash_amount,
            responded_at: '2026-12-16T11:00:00Z',
            updated_at: '2026-12-16T12:30:00Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 404 });
    });

    render(<AviteEventView slug="rooftop-bash" />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Rooftop Bash' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Edit RSVP for Jordan Lee' }),
    );

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Jordan Lee')).toBeInTheDocument();
    expect(
      within(dialog).queryByText("Yes, that's me"),
    ).not.toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Maybe' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save RSVP' }));

    expect(
      await screen.findByText('Marked as Maybe. (Jordan Lee)'),
    ).toBeInTheDocument();
  });
});
