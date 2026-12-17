'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  type AviteComment,
  type AviteEvent,
  type AviteGuest,
  formatPartsInTimezone,
  getHostSecretUrl,
  getInviteUrl,
  type HostAuthCredentials,
  type HostVerifyResult,
  hostDeleteEvent,
  hostGetEventDetail,
  hostUpsertEvent,
  slugifyEventTitle,
  type ThemePreset,
  verifyHostAccess,
  zonedDateTimeToIso,
} from '@/lib/avite';
import AviteHostGuestManager from './AviteHostGuestManager';

const MASTER_SESSION_KEY = 'avite:host-master-pass';

const TIMEZONE_OPTIONS = [
  'America/Chicago',
  'America/New_York',
  'America/Denver',
  'America/Los_Angeles',
  'UTC',
];

interface EventFormState {
  id: string | null;
  title: string;
  slug: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  timezone: string;
  locationName: string;
  locationUrl: string;
  dressCode: string;
  hostName: string;
  description: string;
  themePreset: ThemePreset;
  isPublic: boolean;
}

function defaultStartParts(): { date: string; time: string } {
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const parts = formatPartsInTimezone(
    nextWeek.toISOString(),
    'America/Chicago',
  );
  return { date: parts.date, time: '19:00' };
}

function blankEventForm(): EventFormState {
  const start = defaultStartParts();
  return {
    id: null,
    title: '',
    slug: '',
    startDate: start.date,
    startTime: start.time,
    endDate: '',
    endTime: '',
    timezone: 'America/Chicago',
    locationName: '',
    locationUrl: '',
    dressCode: '',
    hostName: 'Adam',
    description: '',
    themePreset: 'neon-night',
    isPublic: true,
  };
}

function eventToForm(ev: AviteEvent): EventFormState {
  const tz = ev.timezone || 'America/Chicago';
  const start = formatPartsInTimezone(ev.starts_at, tz);
  const end = formatPartsInTimezone(ev.ends_at, tz);
  return {
    id: ev.id,
    title: ev.title,
    slug: ev.slug,
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    timezone: tz,
    locationName: ev.location_name ?? '',
    locationUrl: ev.location_url ?? '',
    dressCode: ev.dress_code ?? '',
    hostName: ev.host_name || 'Adam',
    description: ev.description ?? '',
    themePreset: ev.theme_preset ?? 'neon-night',
    isPublic: ev.is_public,
  };
}

export default function AviteHostConsole() {
  const searchParams = useSearchParams();
  const urlSlug = searchParams.get('event')?.trim() || '';
  const urlSecret = searchParams.get('key')?.trim() || '';

  const [passcodeInput, setPasscodeInput] = useState('');
  const [authResult, setAuthResult] = useState<HostVerifyResult | null>(null);
  const [credentials, setCredentials] = useState<HostAuthCredentials | null>(
    null,
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedSecret, setSelectedSecret] = useState<string>('');
  const [form, setForm] = useState<EventFormState>(blankEventForm);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [guests, setGuests] = useState<AviteGuest[]>([]);
  const [comments, setComments] = useState<AviteComment[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'guest' | 'host' | null>(null);
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState(false);

  const loadEventDetail = useCallback(
    async (creds: HostAuthCredentials, eventId: string) => {
      setDetailLoading(true);
      setSaveNotice(null);
      setSaveError(null);
      setConfirmDeleteEvent(false);
      try {
        const detail = await hostGetEventDetail(creds, eventId);
        setSelectedEventId(detail.event.id);
        setSelectedSecret(detail.event.admin_secret ?? '');
        setForm(eventToForm(detail.event));
        setSlugManuallyEdited(true);
        setGuests(detail.guests);
        setComments(detail.comments);
      } catch (err) {
        setSaveError(
          err instanceof Error ? err.message : 'Failed to load event detail.',
        );
      } finally {
        setDetailLoading(false);
      }
    },
    [],
  );

  const authenticate = useCallback(
    async (creds: HostAuthCredentials, persistMaster = false) => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const res = await verifyHostAccess(creds);
        if (!res.authorized) {
          setAuthResult(null);
          setCredentials(null);
          if (creds.masterPasscode || creds.adminSecret) {
            setAuthError('Invalid host password or secret link.');
          }
          return;
        }

        if (persistMaster && creds.masterPasscode) {
          try {
            window.sessionStorage.setItem(
              MASTER_SESSION_KEY,
              creds.masterPasscode,
            );
          } catch {
            // Ignore sessionStorage restrictions
          }
        }

        setAuthResult(res);
        setCredentials(creds);

        const targetEvent =
          (urlSlug && res.events.find((e) => e.slug === urlSlug)) ||
          res.events[0];

        if (targetEvent) {
          await loadEventDetail(creds, targetEvent.id);
        } else {
          setSelectedEventId(null);
          setForm(blankEventForm());
          setSlugManuallyEdited(false);
          setGuests([]);
          setComments([]);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Authentication failed.',
        );
      } finally {
        setAuthLoading(false);
      }
    },
    [loadEventDetail, urlSlug],
  );

  useEffect(() => {
    let savedMaster = '';
    try {
      savedMaster = window.sessionStorage.getItem(MASTER_SESSION_KEY) || '';
    } catch {
      // Ignore storage access errors
    }

    if (savedMaster) {
      authenticate({ masterPasscode: savedMaster }, false);
    } else if (urlSlug && urlSecret) {
      authenticate({ slug: urlSlug, adminSecret: urlSecret }, false);
    } else {
      setAuthLoading(false);
    }
  }, [authenticate, urlSecret, urlSlug]);

  const activeCredentials = useMemo<HostAuthCredentials | null>(() => {
    if (!credentials) return null;
    if (credentials.masterPasscode) return credentials;
    return {
      slug: form.slug || urlSlug,
      adminSecret: selectedSecret || credentials.adminSecret,
    };
  }, [credentials, form.slug, selectedSecret, urlSlug]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim()) return;
    authenticate({ masterPasscode: passcodeInput.trim() }, true);
  };

  const handleSignOut = () => {
    try {
      window.sessionStorage.removeItem(MASTER_SESSION_KEY);
    } catch {
      // Ignore
    }
    setAuthResult(null);
    setCredentials(null);
    setPasscodeInput('');
    setSelectedEventId(null);
    setForm(blankEventForm());
    setGuests([]);
    setComments([]);
  };

  const handleNewEvent = () => {
    setSelectedEventId(null);
    setSelectedSecret('');
    setForm(blankEventForm());
    setSlugManuallyEdited(false);
    setGuests([]);
    setComments([]);
    setSaveNotice(null);
    setSaveError(null);
    setConfirmDeleteEvent(false);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCredentials) return;

    setSaving(true);
    setSaveNotice(null);
    setSaveError(null);

    try {
      if (!form.startDate || !form.startTime) {
        throw new Error('Start date and start time are required.');
      }

      const startsIso = zonedDateTimeToIso(
        form.startDate,
        form.startTime,
        form.timezone,
      );
      const endsIso = form.endDate
        ? zonedDateTimeToIso(
            form.endDate,
            form.endTime || form.startTime,
            form.timezone,
          )
        : null;

      if (
        endsIso &&
        new Date(endsIso).getTime() <= new Date(startsIso).getTime()
      ) {
        throw new Error('End date/time must be after start date/time.');
      }

      const saved = await hostUpsertEvent(activeCredentials, {
        id: form.id,
        slug: form.slug,
        title: form.title,
        description: form.description,
        starts_at: startsIso,
        ends_at: endsIso,
        timezone: form.timezone,
        location_name: form.locationName.trim() || null,
        location_url: form.locationUrl.trim() || null,
        dress_code: form.dressCode.trim() || null,
        host_name: form.hostName.trim() || 'Adam',
        theme_preset: form.themePreset,
        is_public: form.isPublic,
      });

      setForm(eventToForm(saved));
      setSelectedEventId(saved.id);
      setSelectedSecret(saved.admin_secret ?? selectedSecret);
      setSlugManuallyEdited(true);
      setSaveNotice('Event saved!');

      const refreshed = await verifyHostAccess(activeCredentials);
      if (refreshed.authorized) {
        setAuthResult(refreshed);
      }
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Could not save event.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!credentials?.masterPasscode || !selectedEventId) return;
    setSaving(true);
    setSaveError(null);
    try {
      await hostDeleteEvent(credentials.masterPasscode, selectedEventId);
      const refreshed = await verifyHostAccess(credentials);
      setAuthResult(refreshed);
      const nextEvent = refreshed.events[0];
      if (nextEvent) {
        await loadEventDetail(credentials, nextEvent.id);
      } else {
        handleNewEvent();
      }
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Could not delete event.',
      );
    } finally {
      setSaving(false);
      setConfirmDeleteEvent(false);
    }
  };

  const handleCopy = async (kind: 'guest' | 'host') => {
    if (!form.slug) return;
    const url =
      kind === 'guest'
        ? getInviteUrl(form.slug)
        : getHostSecretUrl(form.slug, selectedSecret);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(kind);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (authLoading) {
    return (
      <div className="avite-shell">
        <div className="avite-loading" aria-busy="true">
          <p className="avite-mono-meta">Checking host access...</p>
        </div>
      </div>
    );
  }

  if (!authResult || !credentials) {
    return (
      <div className="avite-shell">
        <nav className="avite-topbar">
          <Link href="/apps/avite/" className="avite-back-link">
            ← Back to Avite
          </Link>
        </nav>
        <section className="avite-panel avite-auth-panel">
          <p className="avite-kicker">AVITE HOST CONSOLE</p>
          <h1 className="avite-section-title">Unlock Event Manager</h1>
          <p className="avite-section-copy">
            Enter the host password to create and manage events, or open an
            event&apos;s secret host link.
          </p>
          <form className="avite-auth-form" onSubmit={handleLogin}>
            <label htmlFor="avite-host-password" className="avite-field-label">
              Host Password
            </label>
            <input
              id="avite-host-password"
              type="password"
              autoComplete="current-password"
              className="avite-input"
              placeholder="Enter password..."
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
            />
            {authError && (
              <p className="avite-error" role="alert">
                {authError}
              </p>
            )}
            <button type="submit" className="button">
              Unlock Host Console
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="avite-shell">
      <nav className="avite-topbar">
        <Link href="/apps/avite/" className="avite-back-link">
          ← Upcoming Events
        </Link>
        <div className="avite-topbar-actions">
          <span className="avite-tag">
            {authResult.access === 'master' ? 'Master Host' : 'Event Host Link'}
          </span>
          <button
            type="button"
            className="avite-inline-btn"
            onClick={handleSignOut}
          >
            Lock
          </button>
        </div>
      </nav>

      <header className="avite-page-header">
        <div>
          <p className="avite-kicker">AVITE · ADAM INVITES</p>
          <h1 className="page-title">Host Console</h1>
        </div>
        {authResult.access === 'master' && (
          <button type="button" className="button" onClick={handleNewEvent}>
            + New Event
          </button>
        )}
      </header>

      {authResult.events.length > 0 && (
        <div
          className="avite-host-event-strip"
          role="navigation"
          aria-label="Manage events"
        >
          {authResult.events.map((ev) => (
            <button
              key={ev.id}
              type="button"
              className={`avite-chip ${
                selectedEventId === ev.id ? 'is-selected' : ''
              }`}
              onClick={() => loadEventDetail(credentials, ev.id)}
            >
              <span>{ev.title}</span>
              <span className="avite-chip-count">
                {ev.going_headcount}/{ev.total_guests}
              </span>
            </button>
          ))}
        </div>
      )}

      {selectedEventId && form.slug && (
        <section className="avite-panel avite-share-strip">
          <div>
            <h2 className="avite-field-label">Shareable links</h2>
            <p className="avite-share-url">
              <code>{`/apps/avite/?event=${form.slug}`}</code>
            </p>
          </div>
          <div className="avite-topbar-actions">
            <button
              type="button"
              className="avite-inline-btn"
              onClick={() => handleCopy('guest')}
            >
              {copiedKey === 'guest' ? 'Copied' : 'Copy guest link'}
            </button>
            {selectedSecret && (
              <button
                type="button"
                className="avite-inline-btn"
                onClick={() => handleCopy('host')}
              >
                {copiedKey === 'host' ? 'Copied' : 'Copy secret host link'}
              </button>
            )}
            <Link
              href={`/apps/avite/?event=${encodeURIComponent(form.slug)}`}
              className="avite-inline-btn avite-inline-btn--accent"
            >
              View invite ↗
            </Link>
          </div>
        </section>
      )}

      <div className="avite-host-grid">
        <section
          className="avite-panel"
          aria-labelledby="avite-event-form-title"
        >
          <h2 id="avite-event-form-title" className="avite-section-title">
            {form.id ? 'Edit Event Details' : 'Create New Event'}
          </h2>

          {detailLoading ? (
            <p className="avite-empty">Loading event details...</p>
          ) : (
            <form className="avite-host-form" onSubmit={handleSaveEvent}>
              <div className="avite-form-row">
                <label htmlFor="avite-title" className="avite-field-label">
                  Event Title *
                </label>
                <input
                  id="avite-title"
                  type="text"
                  required
                  maxLength={140}
                  className="avite-input"
                  placeholder="Summer Rooftop Kickoff"
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: slugManuallyEdited
                        ? prev.slug
                        : slugifyEventTitle(nextTitle),
                    }));
                  }}
                />
              </div>

              <div className="avite-form-row">
                <label htmlFor="avite-slug" className="avite-field-label">
                  URL Slug * (used in ?event=...)
                </label>
                <input
                  id="avite-slug"
                  type="text"
                  required
                  maxLength={80}
                  className="avite-input"
                  placeholder="summer-rooftop-kickoff"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true);
                    setForm((prev) => ({ ...prev, slug: e.target.value }));
                  }}
                />
              </div>

              <div className="avite-form-cols">
                <div className="avite-form-row">
                  <label
                    htmlFor="avite-start-date"
                    className="avite-field-label"
                  >
                    Start Date *
                  </label>
                  <input
                    id="avite-start-date"
                    type="date"
                    required
                    className="avite-input"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="avite-form-row">
                  <label
                    htmlFor="avite-start-time"
                    className="avite-field-label"
                  >
                    Start Time *
                  </label>
                  <input
                    id="avite-start-time"
                    type="time"
                    required
                    className="avite-input"
                    value={form.startTime}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        startTime: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="avite-form-cols">
                <div className="avite-form-row">
                  <label htmlFor="avite-end-date" className="avite-field-label">
                    End Date (optional)
                  </label>
                  <input
                    id="avite-end-date"
                    type="date"
                    className="avite-input"
                    value={form.endDate}
                    onChange={(e) => {
                      const nextDate = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        endDate: nextDate,
                        endTime:
                          nextDate && !prev.endTime
                            ? prev.startTime || '22:00'
                            : nextDate
                              ? prev.endTime
                              : '',
                      }));
                    }}
                  />
                </div>
                <div className="avite-form-row">
                  <div className="avite-field-label-row">
                    <label
                      htmlFor="avite-end-time"
                      className="avite-field-label"
                    >
                      End Time (optional)
                    </label>
                    {(form.endDate || form.endTime) && (
                      <button
                        type="button"
                        className="avite-clear-btn"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            endDate: '',
                            endTime: '',
                          }))
                        }
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    id="avite-end-time"
                    type="time"
                    className="avite-input"
                    value={form.endTime}
                    onChange={(e) => {
                      const nextTime = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        endTime: nextTime,
                        endDate:
                          nextTime && !prev.endDate
                            ? prev.startDate
                            : prev.endDate,
                      }));
                    }}
                  />
                </div>
              </div>

              <div className="avite-form-cols">
                <div className="avite-form-row">
                  <label htmlFor="avite-timezone" className="avite-field-label">
                    Timezone
                  </label>
                  <select
                    id="avite-timezone"
                    className="avite-select"
                    value={form.timezone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, timezone: e.target.value }))
                    }
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="avite-form-row">
                  <label
                    htmlFor="avite-host-name"
                    className="avite-field-label"
                  >
                    Host Name *
                  </label>
                  <input
                    id="avite-host-name"
                    type="text"
                    required
                    maxLength={80}
                    className="avite-input"
                    value={form.hostName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, hostName: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="avite-form-cols">
                <div className="avite-form-row">
                  <label htmlFor="avite-location" className="avite-field-label">
                    Location Name
                  </label>
                  <input
                    id="avite-location"
                    type="text"
                    maxLength={200}
                    className="avite-input"
                    placeholder="Adam's Place · Uptown Dallas"
                    value={form.locationName}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        locationName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="avite-form-row">
                  <label htmlFor="avite-map-url" className="avite-field-label">
                    Map Link (https://...)
                  </label>
                  <input
                    id="avite-map-url"
                    type="url"
                    maxLength={500}
                    className="avite-input"
                    placeholder="https://maps.google.com/..."
                    value={form.locationUrl}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        locationUrl: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="avite-form-row">
                <label htmlFor="avite-dress" className="avite-field-label">
                  Dress Code (optional)
                </label>
                <input
                  id="avite-dress"
                  type="text"
                  maxLength={140}
                  className="avite-input"
                  placeholder="Casual"
                  value={form.dressCode}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, dressCode: e.target.value }))
                  }
                />
              </div>

              <div className="avite-form-row">
                <label
                  htmlFor="avite-description"
                  className="avite-field-label"
                >
                  Notes &amp; Details
                </label>
                <textarea
                  id="avite-description"
                  rows={3}
                  maxLength={4000}
                  className="avite-textarea"
                  placeholder="Door code, parking tips, details..."
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>

              <label className="avite-checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isPublic}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isPublic: e.target.checked }))
                  }
                />
                <span>Show in upcoming events directory (/apps/avite/)</span>
              </label>

              {saveNotice && (
                <p className="avite-success" role="status">
                  {saveNotice}
                </p>
              )}
              {saveError && (
                <p className="avite-error" role="alert">
                  {saveError}
                </p>
              )}

              <div className="avite-form-actions">
                <button type="submit" className="button" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : form.id
                      ? 'Save Changes'
                      : 'Create Event'}
                </button>

                {form.id && authResult.access === 'master' && (
                  <>
                    {!confirmDeleteEvent ? (
                      <button
                        type="button"
                        className="avite-inline-btn avite-inline-btn--danger"
                        onClick={() => setConfirmDeleteEvent(true)}
                      >
                        Delete Event
                      </button>
                    ) : (
                      <div className="avite-confirm-delete">
                        <button
                          type="button"
                          className="avite-inline-btn avite-inline-btn--danger"
                          disabled={saving}
                          onClick={handleDeleteEvent}
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          className="avite-inline-btn"
                          onClick={() => setConfirmDeleteEvent(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </form>
          )}
        </section>

        {selectedEventId && activeCredentials && (
          <AviteHostGuestManager
            eventId={selectedEventId}
            eventSlug={form.slug}
            credentials={activeCredentials}
            guests={guests}
            comments={comments}
            onGuestsChange={setGuests}
            onCommentsChange={setComments}
          />
        )}
      </div>
    </div>
  );
}
