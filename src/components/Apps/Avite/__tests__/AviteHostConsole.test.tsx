import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AviteHostConsole from '../AviteHostConsole';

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
});
