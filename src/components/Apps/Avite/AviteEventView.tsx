'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import {
  type AviteComment,
  type AviteEventBundle,
  type AviteGuest,
  BRINGING_OPTIONS,
  buildGoogleCalendarUrl,
  buildIcsContent,
  computeEventStats,
  filterGuests,
  formatCashAmount,
  formatEventDateRange,
  getAviteEvent,
  getInviteUrl,
  groupGuestsByGroup,
  isSafeHttpUrl,
  STATUS_LABELS,
} from '@/lib/avite';
import AviteCommentWall from './AviteCommentWall';
import AviteCountdown from './AviteCountdown';
import AviteGuestRoster from './AviteGuestRoster';
import AvitePieChart from './AvitePieChart';
import AviteRsvpModal from './AviteRsvpModal';

interface AviteEventViewProps {
  slug: string;
}

const SELF_STORAGE_PREFIX = 'avite:self:';

export default function AviteEventView({ slug }: AviteEventViewProps) {
  const [bundle, setBundle] = useState<AviteEventBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGuest, setSelectedGuest] = useState<AviteGuest | null>(null);
  const [selfGuestId, setSelfGuestId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Avite: ${slug}`;
    return () => {
      document.title = 'Avite';
    };
  }, [slug]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        `${SELF_STORAGE_PREFIX}${slug}`,
      );
      if (saved) setSelfGuestId(saved);
    } catch {
      // Ignore storage access restrictions
    }
  }, [slug]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setNotFound(false);

    getAviteEvent(slug, controller.signal)
      .then((data) => {
        if (!data) {
          setNotFound(true);
          setBundle(null);
        } else {
          setBundle(data);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load invite.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [slug]);

  const stats = useMemo(
    () => computeEventStats(bundle?.guests ?? []),
    [bundle?.guests],
  );

  const filteredGuests = useMemo(
    () => filterGuests(bundle?.guests ?? [], searchQuery),
    [bundle?.guests, searchQuery],
  );

  const hasGroups = useMemo(
    () => (bundle?.guests ?? []).some((g) => Boolean(g.group_name?.trim())),
    [bundle?.guests],
  );

  const groupedLookup = useMemo(
    () => (hasGroups ? groupGuestsByGroup(filteredGuests) : []),
    [filteredGuests, hasGroups],
  );

  const selfGuest = useMemo(
    () => bundle?.guests.find((g) => g.id === selfGuestId) ?? null,
    [bundle?.guests, selfGuestId],
  );

  const handleCopyInvite = async () => {
    const url = getInviteUrl(slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  const handleDownloadIcs = () => {
    if (!bundle) return;
    const inviteUrl = getInviteUrl(bundle.event.slug);
    const content = buildIcsContent(bundle.event, inviteUrl);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${bundle.event.slug}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleRsvpSaved = (updated: AviteGuest) => {
    setBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        guests: prev.guests.map((g) => (g.id === updated.id ? updated : g)),
      };
    });
    setSelfGuestId(updated.id);
    try {
      window.localStorage.setItem(`${SELF_STORAGE_PREFIX}${slug}`, updated.id);
    } catch {
      // Ignore storage access restrictions
    }
    setSelectedGuest(null);

    const statusVerb =
      updated.status === 'going'
        ? 'You are locked in!'
        : updated.status === 'maybe'
          ? 'Marked as Maybe.'
          : 'RSVP updated.';
    setStatusNotice(`${statusVerb} (${updated.name})`);
    window.setTimeout(() => setStatusNotice(null), 4500);
  };

  const handleCommentAdded = (comment: AviteComment) => {
    setBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        comments: [comment, ...prev.comments],
      };
    });
  };

  if (loading) {
    return (
      <div className="avite-shell">
        <div className="avite-loading" aria-busy="true">
          <p className="avite-mono-meta">Loading invite...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="avite-shell">
        <div className="avite-section">
          <h1 className="avite-section-title">Invite not found</h1>
          <p className="avite-section-copy">
            No event matches <code>{slug}</code>. Check the invite link or
            browse upcoming events.
          </p>
          <div className="avite-actions-row">
            <a href="/apps/avite/" className="button">
              Browse upcoming events
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (error || !bundle) {
    return (
      <div className="avite-shell">
        <div className="avite-section" role="alert">
          <h1 className="avite-section-title">Could not load invite</h1>
          <p className="avite-section-copy">{error || 'Unexpected error.'}</p>
          <div className="avite-actions-row">
            <a href="/apps/avite/" className="button button-secondary">
              Back to Avite
            </a>
          </div>
        </div>
      </div>
    );
  }

  const renderGuestTile = (guest: AviteGuest) => {
    const isSelf = guest.id === selfGuestId;
    return (
      <div key={guest.id} role="listitem">
        <button
          type="button"
          className={`avite-guest-tile ${isSelf ? 'is-self' : ''}`}
          onClick={() => setSelectedGuest(guest)}
        >
          <span className="avite-guest-tile-name">
            {guest.name}
            {isSelf && <span className="avite-tag avite-tag--you">You</span>}
          </span>
          <span
            className={`avite-status-label avite-status-label--${guest.status}`}
          >
            {STATUS_LABELS[guest.status]}
          </span>
        </button>
      </div>
    );
  };

  const { event, guests, comments } = bundle;
  const { dateLabel, timeLabel } = formatEventDateRange(
    event.starts_at,
    event.ends_at,
    event.timezone,
  );
  const inviteUrl = getInviteUrl(event.slug);
  const googleCalUrl = buildGoogleCalendarUrl(event, inviteUrl);
  const hasSafeLocationUrl = isSafeHttpUrl(event.location_url);

  return (
    <div className="avite-shell">
      <nav className="avite-topbar" aria-label="Avite navigation">
        <a href="/apps/avite/" className="avite-back-link">
          ← All events
        </a>
        <div className="avite-topbar-actions">
          <button
            type="button"
            className="avite-inline-btn"
            onClick={handleCopyInvite}
          >
            {copiedLink ? 'Link copied' : 'Copy invite link'}
          </button>
          <Link
            href={`/apps/avite/host/?event=${encodeURIComponent(event.slug)}`}
            className="avite-inline-btn"
          >
            Host edit
          </Link>
        </div>
      </nav>

      {statusNotice && (
        <div role="status" className="avite-notice">
          {statusNotice}
        </div>
      )}

      <header className="avite-event-header">
        <h1 className="page-title avite-event-title">{event.title}</h1>

        <dl className="avite-details-grid">
          <div className="avite-detail-cell">
            <dt>When</dt>
            <dd>
              <strong>{dateLabel}</strong>
              <span>{timeLabel}</span>
            </dd>
          </div>

          <AviteCountdown startsAt={event.starts_at} endsAt={event.ends_at} />

          {event.location_name && (
            <div className="avite-detail-cell">
              <dt>Where</dt>
              <dd>
                <strong>{event.location_name}</strong>
                {hasSafeLocationUrl && event.location_url && (
                  <a
                    href={event.location_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="avite-text-link"
                  >
                    Map ↗
                  </a>
                )}
              </dd>
            </div>
          )}

          {event.dress_code && (
            <div className="avite-detail-cell">
              <dt>Dress code</dt>
              <dd>
                <strong>{event.dress_code}</strong>
              </dd>
            </div>
          )}
        </dl>

        {event.description && (
          <p className="avite-event-description">{event.description}</p>
        )}

        <div className="avite-actions-row">
          <button type="button" className="button" onClick={handleDownloadIcs}>
            Add to Calendar (.ics)
          </button>
          <a
            href={googleCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-secondary"
          >
            Google Calendar ↗
          </a>
        </div>
      </header>

      <section className="avite-overview-strip" aria-label="RSVP headcount">
        <div className="avite-kpi-strip">
          <div className="avite-kpi-cell">
            <span className="avite-kpi-label">
              <span className="avite-status-dot avite-status-dot--going" />
              Going
            </span>
            <span className="avite-kpi-value avite-kpi-value--signal">
              {stats.goingHeadcount}
            </span>
          </div>
          <div className="avite-kpi-cell">
            <span className="avite-kpi-label">Maybe</span>
            <span className="avite-kpi-value">{stats.maybeCount}</span>
          </div>
          <div className="avite-kpi-cell">
            <span className="avite-kpi-label">Can&apos;t Go</span>
            <span className="avite-kpi-value">{stats.notGoingCount}</span>
          </div>
          <div className="avite-kpi-cell">
            <span className="avite-kpi-label">Invited</span>
            <span className="avite-kpi-value">{stats.pendingCount}</span>
          </div>
        </div>
        <AvitePieChart stats={stats} />
      </section>

      <div className="avite-layout-grid">
        <div className="avite-layout-main">
          <section
            className="avite-panel"
            aria-labelledby="avite-lookup-heading"
          >
            <div className="avite-panel-header">
              <div>
                <h2 id="avite-lookup-heading" className="avite-section-title">
                  Find Your Name &amp; RSVP
                </h2>
                <p className="avite-section-copy">Click on your name to RSVP</p>
              </div>
              {selfGuest && (
                <button
                  type="button"
                  className="avite-inline-btn avite-inline-btn--accent"
                  onClick={() => setSelectedGuest(selfGuest)}
                >
                  Edit my RSVP ({selfGuest.name})
                </button>
              )}
            </div>

            <div className="avite-search-wrap">
              <label htmlFor="avite-guest-search" className="sr-only">
                Search your name on the guest list
              </label>
              <input
                id="avite-guest-search"
                type="search"
                className="avite-input"
                placeholder="Search your name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {guests.length === 0 ? (
              <p className="avite-empty">
                The host hasn&apos;t added the guest list yet. Check back soon.
              </p>
            ) : filteredGuests.length === 0 ? (
              <p className="avite-empty">
                No name matching &ldquo;{searchQuery}&rdquo;. Try your first or
                last name, or ask {event.host_name}.
              </p>
            ) : hasGroups ? (
              <div className="avite-lookup-groups">
                {groupedLookup.map((bucket) => (
                  <section
                    key={bucket.key}
                    className="avite-lookup-group"
                    aria-label={bucket.label}
                  >
                    <header className="avite-group-header">
                      <h3 className="avite-group-title">{bucket.label}</h3>
                      <span className="avite-mono-meta">
                        {bucket.totalGuests} listed
                      </span>
                    </header>
                    <div
                      className="avite-guest-picker avite-guest-picker--grouped"
                      role="list"
                    >
                      {bucket.guests.map(renderGuestTile)}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="avite-guest-picker" role="list">
                {filteredGuests.map(renderGuestTile)}
              </div>
            )}
          </section>

          <AviteGuestRoster
            guests={guests}
            selfGuestId={selfGuestId}
            onSelectGuest={setSelectedGuest}
          />
        </div>

        <aside className="avite-layout-side">
          <section
            className="avite-panel"
            aria-labelledby="avite-bringing-summary-heading"
          >
            <h2
              id="avite-bringing-summary-heading"
              className="avite-section-title"
            >
              What&apos;s Coming
            </h2>
            <div className="avite-tally-list">
              {BRINGING_OPTIONS.map((item) => (
                <div key={item.id} className="avite-tally-row">
                  <span>{item.label}</span>
                  <strong>
                    {item.id === 'cash' && stats.cashTotal > 0
                      ? `${stats.bringingCounts[item.id]} (${formatCashAmount(stats.cashTotal)})`
                      : stats.bringingCounts[item.id]}
                  </strong>
                </div>
              ))}
            </div>
            {stats.otherItems.length > 0 && (
              <div className="avite-other-list">
                <h3 className="avite-field-label">Other items</h3>
                <ul>
                  {stats.otherItems.map((entry, idx) => (
                    <li key={`${entry.guestName}-${idx}`}>
                      <strong>{entry.guestName}:</strong> {entry.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <AviteCommentWall
            slug={event.slug}
            guests={guests}
            comments={comments}
            selfGuestId={selfGuestId}
            onCommentAdded={handleCommentAdded}
          />
        </aside>
      </div>

      {selectedGuest && (
        <AviteRsvpModal
          slug={event.slug}
          guest={selectedGuest}
          isReturningSelf={selectedGuest.id === selfGuestId}
          onClose={() => setSelectedGuest(null)}
          onSaved={handleRsvpSaved}
        />
      )}
    </div>
  );
}
