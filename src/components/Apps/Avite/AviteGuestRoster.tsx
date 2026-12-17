'use client';

import { useState } from 'react';

import {
  type AviteGuest,
  BRINGING_OPTIONS,
  type RsvpStatus,
  STATUS_LABELS,
} from '@/lib/avite';

interface AviteGuestRosterProps {
  guests: AviteGuest[];
  selfGuestId: string | null;
  onSelectGuest: (guest: AviteGuest) => void;
}

type RosterTab = 'all' | RsvpStatus;

const bringingMap = new Map(BRINGING_OPTIONS.map((item) => [item.id, item]));

export default function AviteGuestRoster({
  guests,
  selfGuestId,
  onSelectGuest,
}: AviteGuestRosterProps) {
  const [tab, setTab] = useState<RosterTab>('all');

  const counts = {
    all: guests.length,
    going: guests.filter((g) => g.status === 'going').length,
    maybe: guests.filter((g) => g.status === 'maybe').length,
    not_going: guests.filter((g) => g.status === 'not_going').length,
    pending: guests.filter((g) => g.status === 'pending').length,
  };

  const visible =
    tab === 'all' ? guests : guests.filter((g) => g.status === tab);

  const tabs: Array<{ id: RosterTab; label: string }> = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'going', label: `Going (${counts.going})` },
    { id: 'maybe', label: `Maybe (${counts.maybe})` },
    { id: 'not_going', label: `Can't Go (${counts.not_going})` },
    { id: 'pending', label: `Invited (${counts.pending})` },
  ];

  return (
    <section className="avite-panel" aria-labelledby="avite-roster-heading">
      <div className="avite-panel-header">
        <div>
          <h2 id="avite-roster-heading" className="avite-section-title">
            Guest List
          </h2>
          <p className="avite-section-copy">
            Responses and items guests are bringing.
          </p>
        </div>
      </div>

      <div className="avite-tabs" role="tablist" aria-label="Filter guest list">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`avite-tab ${tab === item.id ? 'is-active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="avite-empty">No guests in this group yet.</p>
      ) : (
        <ul className="avite-roster-list">
          {visible.map((guest) => {
            const isSelf = guest.id === selfGuestId;
            return (
              <li key={guest.id} className="avite-roster-item">
                <div className="avite-roster-main">
                  <div className="avite-roster-name-row">
                    <button
                      type="button"
                      className="avite-roster-name-btn"
                      onClick={() => onSelectGuest(guest)}
                    >
                      {guest.name}
                    </button>
                    {isSelf && (
                      <span className="avite-tag avite-tag--you">You</span>
                    )}
                    {guest.status !== 'not_going' && guest.guest_count > 1 && (
                      <span className="avite-tag">
                        +{guest.guest_count - 1}
                        {guest.plus_one_name ? ` (${guest.plus_one_name})` : ''}
                      </span>
                    )}
                  </div>

                  {guest.bringing && guest.bringing.length > 0 && (
                    <div className="avite-roster-bringing">
                      {guest.bringing.map((cat) => {
                        const meta = bringingMap.get(cat);
                        if (!meta) return null;
                        const detail =
                          cat === 'other' && guest.bringing_other_text
                            ? `: ${guest.bringing_other_text}`
                            : '';
                        return (
                          <span key={cat} className="avite-tag">
                            {meta.label}
                            {detail}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                <span
                  className={`avite-status-label avite-status-label--${guest.status}`}
                >
                  {STATUS_LABELS[guest.status]}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
