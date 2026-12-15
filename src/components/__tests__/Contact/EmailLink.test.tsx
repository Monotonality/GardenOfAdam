import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTACT_EMAILS } from '../../../data/contact';
import EmailLink from '../../Contact/EmailLink';

const [firstEmail, secondEmail, thirdEmail] = CONTACT_EMAILS;
const [firstLocal, firstDomain] = firstEmail.split('@');

function visibleAddress(): string {
  const prefix =
    document.querySelector('.contact-email-prefix')?.textContent ?? '';
  const domain =
    document.querySelector('.contact-email-domain')?.textContent ?? '';
  return `${prefix}${domain}`;
}

describe('EmailLink', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Mock matchMedia for reduced motion preference
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('types out the full first email including its domain', () => {
    render(<EmailLink />);

    act(() => {
      vi.advanceTimersByTime(firstEmail.length * 50);
    });

    expect(screen.getByText(firstLocal)).toBeInTheDocument();
    expect(screen.getByText(`@${firstDomain}`)).toBeInTheDocument();
  });

  it('renders as a link element', () => {
    render(<EmailLink />);

    const link = screen.getByRole('link');
    expect(link).toBeInTheDocument();
  });

  it('types, deletes, and cycles through all configured emails', () => {
    render(<EmailLink />);

    const seen = new Set<string>();
    for (let elapsed = 0; elapsed < 25_000; elapsed += 50) {
      seen.add(visibleAddress());
      act(() => {
        vi.advanceTimersByTime(50);
      });
    }

    expect(seen.has(firstEmail)).toBe(true);
    expect(seen.has(secondEmail)).toBe(true);
    expect(seen.has(thirdEmail)).toBe(true);
  });

  it('never shows an empty prefix while typing or deleting', () => {
    render(<EmailLink />);
    const prefix = () =>
      document.querySelector('.contact-email-prefix')?.textContent ?? '';

    for (let elapsed = 0; elapsed < 25_000; elapsed += 50) {
      act(() => {
        vi.advanceTimersByTime(50);
      });

      expect(prefix()).not.toBe('');
    }
  });

  it('stays settled once a non-looping animation completes', () => {
    const { container } = render(<EmailLink loopMessage={false} />);

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(visibleAddress()).toBe(thirdEmail);

    const wrapper = container.querySelector(
      '.contact-email-container',
    ) as HTMLElement;
    fireEvent.mouseEnter(wrapper);
    fireEvent.mouseLeave(wrapper);

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(visibleAddress()).toBe(thirdEmail);
  });

  it('pauses animation on mouse enter', () => {
    render(<EmailLink />);

    const container = document.querySelector(
      '.contact-email-container',
    ) as HTMLElement;

    act(() => {
      vi.advanceTimersByTime(100);
    });

    const addressBefore = visibleAddress();

    fireEvent.mouseEnter(container);

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(visibleAddress()).toBe(addressBefore);
  });

  it('resumes animation on mouse leave', () => {
    render(<EmailLink />);

    const container = document.querySelector(
      '.contact-email-container',
    ) as HTMLElement;

    fireEvent.mouseEnter(container);

    act(() => {
      vi.advanceTimersByTime(100);
    });

    const paused = visibleAddress();

    fireEvent.mouseLeave(container);

    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(visibleAddress()).not.toBe(paused);
  });

  it('updates mailto href and accessible name to match the active email', () => {
    render(<EmailLink />);

    const seenHrefs = new Set<string>();
    const seenNames = new Set<string>();

    for (let elapsed = 0; elapsed < 25_000; elapsed += 250) {
      const link = screen.getByRole('link');
      seenHrefs.add(link.getAttribute('href') ?? '');
      seenNames.add(link.textContent ?? '');
      expect(link).not.toHaveAttribute('aria-disabled');

      act(() => {
        vi.advanceTimersByTime(250);
      });
    }

    for (const email of CONTACT_EMAILS) {
      expect(seenHrefs.has(`mailto:${email}`)).toBe(true);
      expect(
        [...seenNames].some((name) => name.includes(`Email ${email}`)),
      ).toBe(true);
    }

    expect(document.querySelector('.contact-email-prefix')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('shows the full static primary address when reduced motion is preferred', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    render(<EmailLink />);

    expect(visibleAddress()).toBe(firstEmail);
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      `mailto:${firstEmail}`,
    );
  });
});
