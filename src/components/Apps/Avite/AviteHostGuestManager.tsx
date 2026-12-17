'use client';

import { useEffect, useMemo, useState } from 'react';

import {
  type AviteComment,
  type AviteGuest,
  BRINGING_OPTIONS,
  buildGuestsCsv,
  computeEventStats,
  getUniqueGuestGroups,
  type HostAuthCredentials,
  hostDeleteComment,
  hostImportGuests,
  hostRemoveGuest,
  hostSetGuestGroup,
  parseGuestNamesInput,
  STATUS_LABELS,
} from '@/lib/avite';

interface AviteHostGuestManagerProps {
  eventId: string;
  eventSlug: string;
  credentials: HostAuthCredentials;
  guests: AviteGuest[];
  comments: AviteComment[];
  onGuestsChange: (guests: AviteGuest[]) => void;
  onCommentsChange: (comments: AviteComment[]) => void;
}

const bringingMap = new Map(BRINGING_OPTIONS.map((item) => [item.id, item]));

function HostGuestGroupCell({
  guest,
  onSaveGroup,
}: {
  guest: AviteGuest;
  onSaveGroup: (guest: AviteGuest, nextGroup: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(guest.group_name ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(guest.group_name ?? '');
  }, [guest.group_name]);

  const commit = async () => {
    const cleaned = draft.trim();
    const current = (guest.group_name ?? '').trim();
    if (cleaned === current || saving) return;

    setSaving(true);
    try {
      await onSaveGroup(guest, cleaned);
    } finally {
      setSaving(false);
    }
  };

  return (
    <input
      type="text"
      list="avite-host-groups"
      aria-label={`Group for ${guest.name}`}
      className="avite-table-group-input"
      placeholder="Add group..."
      maxLength={60}
      value={draft}
      disabled={saving}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          void commit();
        }
      }}
    />
  );
}

export default function AviteHostGuestManager({
  eventId,
  eventSlug,
  credentials,
  guests,
  comments,
  onGuestsChange,
  onCommentsChange,
}: AviteHostGuestManagerProps) {
  const [bulkInput, setBulkInput] = useState('');
  const [importGroup, setImportGroup] = useState('');
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parsedPreview = useMemo(
    () => parseGuestNamesInput(bulkInput),
    [bulkInput],
  );
  const stats = useMemo(() => computeEventStats(guests), [guests]);
  const existingGroups = useMemo(() => getUniqueGuestGroups(guests), [guests]);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedPreview.length === 0) return;

    setImporting(true);
    setError(null);
    setImportNotice(null);
    try {
      const res = await hostImportGuests(
        credentials,
        eventId,
        parsedPreview,
        importGroup.trim() || null,
      );
      onGuestsChange(res.guests);
      setBulkInput('');
      setImportNotice(
        `Added ${res.inserted_count} guest${res.inserted_count === 1 ? '' : 's'}${
          res.skipped_count > 0 ? ` (${res.skipped_count} already on list)` : ''
        }${importGroup.trim() ? ` in "${importGroup.trim()}"` : ''}.`,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to import guest names.',
      );
    } finally {
      setImporting(false);
    }
  };

  const handleSaveGuestGroup = async (guest: AviteGuest, nextGroup: string) => {
    setError(null);
    try {
      const updated = await hostSetGuestGroup(
        credentials,
        eventId,
        guest.id,
        nextGroup || null,
      );
      onGuestsChange(guests.map((g) => (g.id === updated.id ? updated : g)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update guest group.',
      );
    }
  };

  const handleRemoveGuest = async (guest: AviteGuest) => {
    setError(null);
    try {
      await hostRemoveGuest(credentials, eventId, guest.id);
      onGuestsChange(guests.filter((g) => g.id !== guest.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove guest.');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    setError(null);
    try {
      await hostDeleteComment(credentials, eventId, commentId);
      onCommentsChange(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete comment.',
      );
    }
  };

  const handleExportCsv = () => {
    const csv = buildGuestsCsv(guests);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${eventSlug}-guests.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="avite-host-panels">
      <datalist id="avite-host-groups">
        {existingGroups.map((group) => (
          <option key={group} value={group} />
        ))}
      </datalist>

      <section className="avite-panel" aria-labelledby="avite-import-heading">
        <div className="avite-panel-header">
          <div>
            <h2 id="avite-import-heading" className="avite-section-title">
              Guest List ({guests.length})
            </h2>
            <p className="avite-mono-meta">
              {stats.goingHeadcount} going · {stats.maybeCount} maybe ·{' '}
              {stats.notGoingCount} can&apos;t go · {stats.pendingCount} invited
            </p>
          </div>
          {guests.length > 0 && (
            <button
              type="button"
              className="avite-inline-btn"
              onClick={handleExportCsv}
            >
              Export CSV
            </button>
          )}
        </div>

        <form className="avite-import-form" onSubmit={handleImport}>
          <label htmlFor="avite-bulk-guests" className="avite-field-label">
            Paste guest names (one per line or comma-separated)
          </label>
          <textarea
            id="avite-bulk-guests"
            rows={4}
            className="avite-textarea"
            placeholder={'Alex Rivera\nJordan Lee\nTaylor Kim, Morgan Patel'}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
          />
          <div className="avite-form-row">
            <label htmlFor="avite-import-group" className="avite-field-label">
              Friend Group (optional)
            </label>
            <input
              id="avite-import-group"
              type="text"
              list="avite-host-groups"
              maxLength={60}
              className="avite-input"
              placeholder="e.g. College Friends, Work, Dallas Crew"
              value={importGroup}
              onChange={(e) => setImportGroup(e.target.value)}
            />
          </div>
          <div className="avite-import-actions">
            <span className="avite-mono-meta">
              {parsedPreview.length > 0
                ? `${parsedPreview.length} unique name${parsedPreview.length === 1 ? '' : 's'} ready`
                : 'Duplicates are skipped automatically'}
            </span>
            <button
              type="submit"
              className="button"
              disabled={importing || parsedPreview.length === 0}
            >
              {importing ? 'Adding...' : 'Add Guests'}
            </button>
          </div>
        </form>

        {importNotice && (
          <p className="avite-success" role="status">
            {importNotice}
          </p>
        )}
        {error && (
          <p className="avite-error" role="alert">
            {error}
          </p>
        )}

        {guests.length === 0 ? (
          <p className="avite-empty">
            No guests added yet. Paste names above so guests can find
            themselves.
          </p>
        ) : (
          <div className="avite-table-wrap">
            <table className="avite-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Group</th>
                  <th>Status</th>
                  <th>Party</th>
                  <th>Bringing</th>
                  <th className="avite-table-actions-col">Action</th>
                </tr>
              </thead>
              <tbody>
                {guests.map((guest) => (
                  <tr key={guest.id}>
                    <td>{guest.name}</td>
                    <td>
                      <HostGuestGroupCell
                        guest={guest}
                        onSaveGroup={handleSaveGuestGroup}
                      />
                    </td>
                    <td>
                      <span
                        className={`avite-status-label avite-status-label--${guest.status}`}
                      >
                        {STATUS_LABELS[guest.status]}
                      </span>
                    </td>
                    <td>
                      {guest.status === 'not_going'
                        ? '0'
                        : guest.guest_count > 1
                          ? `${guest.guest_count}${guest.plus_one_name ? ` (${guest.plus_one_name})` : ''}`
                          : '1'}
                    </td>
                    <td>
                      {(guest.bringing || []).length === 0
                        ? '—'
                        : guest.bringing
                            .map((cat) => {
                              const label = bringingMap.get(cat)?.label ?? cat;
                              return cat === 'other' &&
                                guest.bringing_other_text
                                ? `${label}: ${guest.bringing_other_text}`
                                : label;
                            })
                            .join(', ')}
                    </td>
                    <td className="avite-table-actions-col">
                      <button
                        type="button"
                        className="avite-inline-btn avite-inline-btn--danger"
                        onClick={() => handleRemoveGuest(guest)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="avite-panel" aria-labelledby="avite-mod-comments">
        <h2 id="avite-mod-comments" className="avite-section-title">
          Notes ({comments.length})
        </h2>
        {comments.length === 0 ? (
          <p className="avite-empty">No guest notes yet.</p>
        ) : (
          <ul className="avite-comment-list">
            {comments.map((comment) => (
              <li key={comment.id} className="avite-comment-item">
                <div className="avite-comment-meta">
                  <span className="avite-comment-author">
                    {comment.author_name}
                  </span>
                  <button
                    type="button"
                    className="avite-inline-btn avite-inline-btn--danger"
                    onClick={() => handleDeleteComment(comment.id)}
                  >
                    Delete
                  </button>
                </div>
                <p className="avite-comment-body">{comment.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
