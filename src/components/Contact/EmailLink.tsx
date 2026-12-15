'use client';

import { useEffect, useReducer, useRef } from 'react';

import { CONTACT_EMAILS } from '@/data/contact';
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion';

// Animation timing constants
const ANIMATION_TICK_MS = 50; // Tick length in milliseconds
const HOLD_TICKS_AFTER_MESSAGE = 40; // Ticks to pause on each completed email

interface EmailEntry {
  address: string;
  local: string;
  domain: string;
}

const EMAIL_ENTRIES: EmailEntry[] = CONTACT_EMAILS.map((address) => {
  const [local, domain] = address.split('@');
  return {
    address,
    local,
    domain: `@${domain}`,
  };
});

function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef<() => void>(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!delay) return;

    const id = setInterval(() => savedCallback.current?.(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

type AnimationPhase = 'typing' | 'holding' | 'deleting';

interface AnimationState {
  idx: number;
  char: number;
  holdTicks: number;
  phase: AnimationPhase;
  isActive: boolean;
}

type AnimationAction =
  | { type: 'TICK'; loopMessage: boolean; hold: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME'; maxIdx: number };

/**
 * The opening frame of an email entry.
 *
 * Begins already showing its first character so the prefix is never empty
 * mid-animation, even while transitioning between addresses.
 */
function startOf(idx: number): AnimationState {
  return {
    idx,
    char: 1,
    holdTicks: 0,
    phase: 'typing',
    isActive: true,
  };
}

function animationReducer(
  state: AnimationState,
  action: AnimationAction,
): AnimationState {
  switch (action.type) {
    case 'TICK': {
      if (!state.isActive || state.idx >= EMAIL_ENTRIES.length) {
        return state;
      }

      const entry = EMAIL_ENTRIES[state.idx];
      const fullLength = entry.address.length;

      if (state.phase === 'typing') {
        if (state.char < fullLength) {
          return {
            ...state,
            char: state.char + 1,
          };
        }

        if (!action.loopMessage && state.idx === EMAIL_ENTRIES.length - 1) {
          // Completion is recorded in `idx`, not only in `isActive`, so a
          // finished non-looping animation does not re-arm on mouse-out.
          return {
            ...state,
            idx: EMAIL_ENTRIES.length,
            isActive: false,
          };
        }

        return {
          ...state,
          phase: 'holding',
          holdTicks: 0,
        };
      }

      if (state.phase === 'holding') {
        if (state.holdTicks + 1 < action.hold) {
          return {
            ...state,
            holdTicks: state.holdTicks + 1,
          };
        }

        return {
          ...state,
          phase: 'deleting',
        };
      }

      // Deleting phase: backspace back to the first character, then start the next email.
      if (state.char > 1) {
        return {
          ...state,
          char: state.char - 1,
        };
      }

      const nextIdx = (state.idx + 1) % EMAIL_ENTRIES.length;
      return startOf(nextIdx);
    }
    case 'PAUSE':
      return { ...state, isActive: false };
    case 'RESUME':
      return {
        ...state,
        isActive: state.idx < action.maxIdx,
      };
    default:
      return state;
  }
}

interface EmailLinkProps {
  loopMessage?: boolean;
}

export default function EmailLink({ loopMessage = true }: EmailLinkProps) {
  const reducedMotion = usePrefersReducedMotion();

  const [state, dispatch] = useReducer(animationReducer, undefined, () =>
    startOf(0),
  );

  // If user prefers reduced motion, show static primary email immediately
  useEffect(() => {
    if (reducedMotion) {
      dispatch({ type: 'PAUSE' });
    }
  }, [reducedMotion]);

  useInterval(
    () => {
      dispatch({ type: 'TICK', loopMessage, hold: HOLD_TICKS_AFTER_MESSAGE });
    },
    state.isActive && !reducedMotion ? ANIMATION_TICK_MS : null,
  );

  const activeEntry =
    reducedMotion || state.idx >= EMAIL_ENTRIES.length
      ? EMAIL_ENTRIES[
          reducedMotion ? 0 : Math.min(state.idx, EMAIL_ENTRIES.length - 1)
        ]
      : EMAIL_ENTRIES[state.idx];

  const visibleChars = reducedMotion ? activeEntry.address.length : state.char;
  const displayLocal = activeEntry.address.slice(
    0,
    Math.min(visibleChars, activeEntry.local.length),
  );
  const displayDomain =
    visibleChars > activeEntry.local.length
      ? activeEntry.address.slice(activeEntry.local.length, visibleChars)
      : '';

  const handlePause = () => dispatch({ type: 'PAUSE' });
  const handleResume = () => {
    if (!reducedMotion) {
      dispatch({ type: 'RESUME', maxIdx: EMAIL_ENTRIES.length });
    }
  };

  return (
    <div
      className="contact-email-container"
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
    >
      <a
        href={`mailto:${activeEntry.address}`}
        className="contact-email-link"
        onFocus={handlePause}
        onBlur={handleResume}
      >
        <span className="sr-only">Email {activeEntry.address}</span>
        <span className="contact-email-prefix" aria-hidden="true">
          {displayLocal}
        </span>
        {displayDomain && (
          <span className="contact-email-domain" aria-hidden="true">
            {displayDomain}
          </span>
        )}
      </a>
    </div>
  );
}
