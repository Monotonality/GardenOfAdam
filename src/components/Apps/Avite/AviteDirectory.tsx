'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import {
  type AviteDirectoryData,
  type AviteEventSummary,
  formatEventDateRange,
  listAviteEvents,
} from '@/lib/avite';

function EventRow({ event }: { event: AviteEventSummary }) {
  const { dateLabel, timeLabel } = formatEventDateRange(
    event.starts_at,
    event.ends_at,
    event.timezone,
  );

  return (
    <article className="avite-dir-row">
      <div className="avite-dir-gutter">
        <span className="avite-status avite-status--going">
          <span className="avite-status-dot" aria-hidden="true" />
          {event.going_headcount} going
        </span>
        <time className="avite-mono-meta" dateTime={event.starts_at}>
          {dateLabel}
        </time>
        <span className="avite-mono-meta">{timeLabel}</span>
      </div>

      <div className="avite-dir-body">
        <h2 className="avite-dir-item-title">
          <Link
            href={`/apps/avite/?event=${encodeURIComponent(event.slug)}`}
            className="avite-dir-item-link"
          >
            {event.title}
          </Link>
        </h2>
        <p className="avite-dir-item-meta">
          Hosted by {event.host_name}
          {event.location_name ? ` · ${event.location_name}` : ''}
        </p>
        {event.description && (
          <p className="avite-dir-item-desc">{event.description}</p>
        )}
      </div>
    </article>
  );
}

export default function AviteDirectory() {
  const [data, setData] = useState<AviteDirectoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    listAviteEvents(controller.signal)
      .then((res) => setData(res))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to load events.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="avite-shell">
      <header className="avite-page-header">
        <div>
          <p className="avite-kicker">AVITE · ADAM INVITES</p>
          <h1 className="page-title">Avite</h1>
          <p className="page-subtitle">
            Upcoming gatherings. Open an invite, find your name, and RSVP.
          </p>
        </div>
        <Link href="/apps/avite/host/" className="button button-secondary">
          Host Console
        </Link>
      </header>

      {loading ? (
        <div className="avite-loading" aria-busy="true">
          <p className="avite-mono-meta">Loading events...</p>
        </div>
      ) : error ? (
        <div className="avite-section" role="alert">
          <h2 className="avite-section-title">Could not load events</h2>
          <p className="avite-section-copy">{error}</p>
        </div>
      ) : !data || data.upcoming.length === 0 ? (
        <div className="avite-section">
          <h2 className="avite-section-title">No upcoming events</h2>
          <p className="avite-section-copy">
            If you have a private invite link, open it directly—or create an
            event in the host console.
          </p>
          <div className="avite-actions-row">
            <Link href="/apps/avite/host/" className="button">
              Create an event
            </Link>
          </div>
        </div>
      ) : (
        <section aria-label="Upcoming events" className="avite-dir-list">
          {data.upcoming.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        </section>
      )}

      {data && data.past.length > 0 && (
        <section className="avite-past-section" aria-labelledby="avite-past">
          <h2 id="avite-past" className="avite-section-kicker">
            Past Events
          </h2>
          <div className="avite-dir-list avite-dir-list--past">
            {data.past.map((event) => (
              <EventRow key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
