import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AviteGuest } from '@/lib/avite';
import AviteHostConsole from '../AviteHostConsole';
import AviteHostGuestManager from '../AviteHostGuestManager';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));

describe('AviteHostConsole', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows an error for invalid password and unlocks on valid host password', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input);
      const body = JSON.parse(String(init?.body ?? '{}'));
      if (url.endsWith('/host_avite_verify')) {
        if (body.p_master_passcode === 'test-master-pass') {
          return new Response(
            JSON.stringify({
              authorized: true,
              access: 'master',
              events: [],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response(
          JSON.stringify({
            authorized: false,
            access: 'none',
            events: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 404 });
    });

    render(<AviteHostConsole />);

    const passwordInput = await screen.findByLabelText('Host Password');
    fireEvent.change(passwordInput, { target: { value: 'wrong-pass' } });
    fireEvent.click(
      screen.getByRole('button', { name: 'Unlock Host Console' }),
    );

    expect(
      await screen.findByText('Invalid host password or secret link.'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Host Password'), {
      target: { value: 'test-master-pass' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Unlock Host Console' }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 1, name: 'Host Console' }),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole('button', { name: '+ New Event' }),
    ).toBeInTheDocument();
  });

  it('imports guests with a friend group and updates guest groups inline', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (input, init) => {
        const url = String(input);
        const body = JSON.parse(String(init?.body ?? '{}'));
        if (url.endsWith('/host_avite_import_guests_grouped')) {
          return new Response(
            JSON.stringify({
              inserted_count: 1,
              skipped_count: 0,
              guests: [
                {
                  id: 'g-1',
                  event_id: 'evt-1',
                  name: 'Alex Rivera',
                  group_name: body.p_group_name,
                  status: 'pending',
                  guest_count: 1,
                  plus_one_name: null,
                  bringing: [],
                  bringing_other_text: null,
                  bringing_cash_amount: null,
                  responded_at: null,
                  updated_at: '2026-12-16T10:00:00Z',
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.endsWith('/host_avite_set_guest_group')) {
          return new Response(
            JSON.stringify({
              id: 'g-1',
              event_id: 'evt-1',
              name: 'Alex Rivera',
              group_name: body.p_group_name,
              status: 'pending',
              guest_count: 1,
              plus_one_name: null,
              bringing: [],
              bringing_other_text: null,
              responded_at: null,
              updated_at: '2026-12-16T11:00:00Z',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response('{}', { status: 404 });
      });

    function Harness() {
      const [guests, setGuests] = useState<AviteGuest[]>([]);
      return (
        <AviteHostGuestManager
          eventId="evt-1"
          eventSlug="rooftop-bash"
          credentials={{ masterPasscode: 'test-master-pass' }}
          guests={guests}
          comments={[]}
          onGuestsChange={setGuests}
          onCommentsChange={() => {}}
        />
      );
    }

    render(<Harness />);

    fireEvent.change(
      screen.getByLabelText(
        'Paste guest names (one per line or comma-separated)',
      ),
      { target: { value: 'Alex Rivera' } },
    );
    fireEvent.change(screen.getByLabelText('Friend Group (optional)'), {
      target: { value: 'Group A' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add Guests' }));

    expect(
      await screen.findByText('Added 1 guest in "Group A".'),
    ).toBeInTheDocument();

    const rowGroupSelect = screen.getByLabelText('Group for Alex Rivera');
    expect(rowGroupSelect).toHaveValue('Group A');

    fireEvent.change(rowGroupSelect, { target: { value: '__new__' } });
    const newGroupInput = screen.getByLabelText('New group for Alex Rivera');
    fireEvent.change(newGroupInput, { target: { value: 'Group B' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      const groupCall = fetchSpy.mock.calls.find(([url]) =>
        String(url).endsWith('/host_avite_set_guest_group'),
      );
      expect(groupCall).toBeDefined();
      expect(JSON.parse(String(groupCall?.[1]?.body ?? '{}'))).toMatchObject({
        p_guest_id: 'g-1',
        p_group_name: 'Group B',
      });
    });

    expect(
      screen.getByLabelText('Friend Group (optional)'),
    ).toBeInTheDocument();
  });

  it('updates start and end dates in the host form and saves the new timestamps', async () => {
    const existingEvent = {
      id: 'evt-1',
      slug: 'frisco-grad-party',
      title: 'Frisco Grad Party',
      description: 'Day Drinking.',
      starts_at: '2026-12-20T01:00:00Z',
      ends_at: '2026-12-20T04:00:00Z',
      timezone: 'America/Chicago',
      location_name: '15196 Elderflower Lane',
      location_url: null,
      dress_code: null,
      host_name: 'Adam',
      theme_preset: 'neon-night',
      is_public: true,
    };

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (input, init) => {
        const url = String(input);
        const body = JSON.parse(String(init?.body ?? '{}'));
        if (url.endsWith('/host_avite_verify')) {
          return new Response(
            JSON.stringify({
              authorized: true,
              access: 'master',
              events: [
                { ...existingEvent, going_headcount: 0, total_guests: 0 },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.endsWith('/host_avite_get_event')) {
          return new Response(
            JSON.stringify({
              event: existingEvent,
              guests: [],
              comments: [],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.endsWith('/host_avite_upsert_event')) {
          return new Response(
            JSON.stringify({
              ...existingEvent,
              starts_at: body.p_starts_at,
              ends_at: body.p_ends_at,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response('{}', { status: 404 });
      });

    render(<AviteHostConsole />);

    fireEvent.change(await screen.findByLabelText('Host Password'), {
      target: { value: 'test-master-pass' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Unlock Host Console' }),
    );

    const startDateInput = await screen.findByLabelText('Start Date *');
    expect(startDateInput).toHaveValue('2026-12-19');

    fireEvent.change(startDateInput, { target: { value: '2026-12-21' } });
    fireEvent.change(screen.getByLabelText('End Date (optional)'), {
      target: { value: '2026-12-21' },
    });
    expect(startDateInput).toHaveValue('2026-12-21');

    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Event saved!')).toBeInTheDocument();

    const upsertCall = fetchSpy.mock.calls.find(([url]) =>
      String(url).endsWith('/host_avite_upsert_event'),
    );
    expect(upsertCall).toBeDefined();
    expect(JSON.parse(String(upsertCall?.[1]?.body ?? '{}'))).toMatchObject({
      p_starts_at: '2026-12-22T01:00:00.000Z',
      p_ends_at: '2026-12-22T04:00:00.000Z',
    });
  });
});
