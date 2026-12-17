'use client';

import { useEffect, useRef, useState } from 'react';

import {
  type AviteGuest,
  BRINGING_OPTIONS,
  type BringingCategory,
  type RsvpStatus,
  STATUS_LABELS,
  submitAviteRsvp,
} from '@/lib/avite';

interface AviteRsvpModalProps {
  slug: string;
  guest: AviteGuest;
  isReturningSelf: boolean;
  onClose: () => void;
  onSaved: (updated: AviteGuest) => void;
}

const RSVP_CHOICES: Array<{
  id: Exclude<RsvpStatus, 'pending'>;
  label: string;
}> = [
  { id: 'going', label: 'Going' },
  { id: 'maybe', label: 'Maybe' },
  { id: 'not_going', label: "Can't Go" },
];

export default function AviteRsvpModal({
  slug,
  guest,
  isReturningSelf,
  onClose,
  onSaved,
}: AviteRsvpModalProps) {
  const [confirmed, setConfirmed] = useState(
    isReturningSelf || guest.status !== 'pending',
  );
  const [status, setStatus] = useState<Exclude<RsvpStatus, 'pending'>>(
    guest.status === 'pending' ? 'going' : guest.status,
  );
  const [guestCount, setGuestCount] = useState<number>(
    Math.max(1, guest.guest_count || 1),
  );
  const [plusOneName, setPlusOneName] = useState<string>(
    guest.plus_one_name ?? '',
  );
  const [bringing, setBringing] = useState<BringingCategory[]>(
    guest.bringing ?? [],
  );
  const [otherText, setOtherText] = useState<string>(
    guest.bringing_other_text ?? '',
  );
  const [cashAmount, setCashAmount] = useState<string>(
    String(guest.bringing_cash_amount ?? 5),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmBtnRef = useRef<HTMLButtonElement>(null);
  const formHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!confirmed) {
      confirmBtnRef.current?.focus();
    } else {
      formHeadingRef.current?.focus();
    }
  }, [confirmed]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const toggleBringing = (item: BringingCategory) => {
    setBringing((prev) => {
      const next = prev.includes(item)
        ? prev.filter((x) => x !== item)
        : [...prev, item];
      if (item === 'cash' && next.includes('cash') && !cashAmount.trim()) {
        setCashAmount('5');
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      status !== 'not_going' &&
      bringing.includes('other') &&
      !otherText.trim()
    ) {
      setError('Tell everyone what else you are bringing in the Other box.');
      return;
    }

    let parsedCash: number | null = null;
    if (status !== 'not_going' && bringing.includes('cash')) {
      const num = Number(cashAmount);
      if (!Number.isFinite(num) || num <= 0) {
        setError('Enter a valid cash amount greater than 0.');
        return;
      }
      parsedCash = Math.round(num * 100) / 100;
    }

    setSubmitting(true);
    try {
      const updated = await submitAviteRsvp({
        slug,
        guestId: guest.id,
        status,
        guestCount: status === 'not_going' ? 1 : guestCount,
        plusOneName:
          status !== 'not_going' && guestCount > 1
            ? plusOneName.trim() || null
            : null,
        bringing: status === 'not_going' ? [] : bringing,
        bringingOtherText:
          status !== 'not_going' && bringing.includes('other')
            ? otherText.trim() || null
            : null,
        bringingCashAmount: parsedCash,
      });
      onSaved(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save your RSVP.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="avite-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="avite-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avite-rsvp-modal-title"
      >
        <button
          type="button"
          className="avite-modal-close"
          aria-label="Close RSVP dialog"
          onClick={onClose}
        >
          ×
        </button>

        {!confirmed ? (
          <div className="avite-confirm-step">
            <p className="avite-kicker">CONFIRM IDENTITY</p>
            <h2 id="avite-rsvp-modal-title" className="avite-modal-title">
              {guest.status === 'pending'
                ? `RSVP as ${guest.name}?`
                : `Update RSVP for ${guest.name}?`}
            </h2>
            <p className="avite-section-copy">
              {guest.status === 'pending'
                ? 'Quick check so nobody accidentally edits someone else’s entry.'
                : `Currently marked as ${STATUS_LABELS[guest.status]}.`}
            </p>
            <div className="avite-modal-actions">
              <button
                ref={confirmBtnRef}
                type="button"
                className="button"
                onClick={() => setConfirmed(true)}
              >
                Yes, that&apos;s me
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={onClose}
              >
                Pick someone else
              </button>
            </div>
          </div>
        ) : (
          <form className="avite-rsvp-form" onSubmit={handleSubmit}>
            <p className="avite-kicker">RSVP</p>
            <h2
              id="avite-rsvp-modal-title"
              ref={formHeadingRef}
              tabIndex={-1}
              className="avite-modal-title"
            >
              {guest.name}
            </h2>

            <fieldset className="avite-fieldset">
              <legend className="avite-field-label">Status</legend>
              <div className="avite-segmented">
                {RSVP_CHOICES.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    aria-pressed={status === choice.id}
                    className={`avite-seg-btn ${
                      status === choice.id ? 'is-selected' : ''
                    }`}
                    onClick={() => setStatus(choice.id)}
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {status !== 'not_going' && (
              <>
                <fieldset className="avite-fieldset">
                  <legend className="avite-field-label">
                    Party size (+1s)
                  </legend>
                  <div className="avite-chip-row">
                    {[1, 2, 3, 4, 5].map((count) => (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={guestCount === count}
                        className={`avite-chip ${
                          guestCount === count ? 'is-selected' : ''
                        }`}
                        onClick={() => setGuestCount(count)}
                      >
                        {count === 1
                          ? 'Just me'
                          : count === 2
                            ? '+1 (2 total)'
                            : `${count} total`}
                      </button>
                    ))}
                  </div>

                  {guestCount > 1 && (
                    <div className="avite-field-inline">
                      <label
                        htmlFor="avite-plus-one-name"
                        className="avite-field-label"
                      >
                        +1 / Guest name(s) (optional)
                      </label>
                      <input
                        id="avite-plus-one-name"
                        type="text"
                        maxLength={120}
                        className="avite-input"
                        placeholder="e.g. Sam Rivera"
                        value={plusOneName}
                        onChange={(e) => setPlusOneName(e.target.value)}
                      />
                    </div>
                  )}
                </fieldset>

                <fieldset className="avite-fieldset">
                  <legend className="avite-field-label">
                    What are you bringing? (Select all that apply)
                  </legend>
                  <div className="avite-bringing-grid">
                    {BRINGING_OPTIONS.map((option) => {
                      const active = bringing.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={active}
                          className={`avite-bringing-btn ${
                            active ? 'is-selected' : ''
                          }`}
                          onClick={() => toggleBringing(option.id)}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>

                  {bringing.includes('cash') && (
                    <div className="avite-field-inline">
                      <label
                        htmlFor="avite-bringing-cash"
                        className="avite-field-label"
                      >
                        Cash amount ($)
                      </label>
                      <input
                        id="avite-bringing-cash"
                        type="number"
                        min={1}
                        max={100000}
                        step="any"
                        className="avite-input"
                        placeholder="5"
                        value={cashAmount}
                        onChange={(e) => setCashAmount(e.target.value)}
                      />
                    </div>
                  )}

                  {bringing.includes('other') && (
                    <div className="avite-field-inline">
                      <label
                        htmlFor="avite-bringing-other"
                        className="avite-field-label"
                      >
                        What else are you bringing?
                      </label>
                      <input
                        id="avite-bringing-other"
                        type="text"
                        maxLength={200}
                        className="avite-input"
                        placeholder="e.g. Bag of ice, Solo cups, speaker"
                        value={otherText}
                        onChange={(e) => setOtherText(e.target.value)}
                        autoFocus
                      />
                    </div>
                  )}
                </fieldset>
              </>
            )}

            {error && (
              <p className="avite-error" role="alert">
                {error}
              </p>
            )}

            <div className="avite-modal-footer">
              <button
                type="button"
                className="button button-secondary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button type="submit" className="button" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save RSVP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
