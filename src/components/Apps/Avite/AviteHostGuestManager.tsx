'use client';

import { useMemo, useState } from 'react';

import {
  type AviteComment,
  type AviteGuest,
  buildGuestsCsv,
  computeEventStats,
  formatGuestBringingItem,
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

const NEW_GROUP_SENTINEL = '__new__';

function HostGuestGroupCell({
  guest,
  existingGroups,
  onSaveGroup,
}: {
  guest: AviteGuest;
  existingGroups: string[];
  onSaveGroup: (guest: AviteGuest, nextGroup: string) => Promise<void>;
}) {
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const saveValue = async (nextValue: string) => {
    const cleaned = nextValue.trim();
    const current = (guest.group_name ?? '').trim();
    if (cleaned === current || saving) {
      setCreating(false);
      return;
    }

    setSaving(true);
    try {
      await onSaveGroup(guest, cleaned);
      setCreating(false);
      setNewName('');
    } finally {
      setSaving(false);
    }
  };

  if (creating) {
    return (
      <div className="avite-table-group-new">
        <input
          type="text"
          aria-label={`New group for ${guest.name}`}
          className="avite-table-group-input"
          placeholder="New group..."
          maxLength={60}
          value={newName}
          disabled={saving}
          autoFocus
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void saveValue(newName);
            } else if (e.key === 'Escape') {
              setCreating(false);
              setNewName('');
            }
          }}
        />
        <button
          type="button"
          className="avite-inline-btn avite-inline-btn--xs"
          disabled={saving || !newName.trim()}
          onClick={() => void saveValue(newName)}
        >
          Save
        </button>
        <button
          type="button"
          className="avite-inline-btn avite-inline-btn--xs"
          aria-label={`Cancel new group for ${guest.name}`}
          disabled={saving}
          onClick={() => {
            setCreating(false);
            setNewName('');
          }}
        >
          ×
        </button>
      </div>
    );
  }

  return (
    <select
      aria-label={`Group for ${guest.name}`}
      className="avite-table-group-select"
      value={guest.group_name ?? ''}
      disabled={saving}
      onChange={(e) => {
        const val = e.target.value;
        if (val === NEW_GROUP_SENTINEL) {
          setNewName('');
          setCreating(true);
        } else {
          void saveValue(val);
        }
      }}
    >
      <option value="">No group</option>
      {existingGroups.map((group) => (
        <option key={group} value={group}>
          {group}
        </option>
      ))}
      <option value={NEW_GROUP_SENTINEL}>+ New group...</option>
    </select>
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
  const [creatingImportGroup, setCreatingImportGroup] = useState(false);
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

    const cleanGroup = importGroup.trim();
    setImporting(true);
    setError(null);
    setImportNotice(null);
    try {
      const res = await hostImportGuests(
        credentials,
        eventId,
        parsedPreview,
        cleanGroup || null,
      );
      onGuestsChange(res.guests);
      setBulkInput('');
      setCreatingImportGroup(false);
      setImportNotice(
        `Added ${res.inserted_count} guest${res.inserted_count === 1 ? '' : 's'}${
          res.skipped_count > 0 ? ` (${res.skipped_count} already on list)` : ''
        }${cleanGroup ? ` in "${cleanGroup}"` : ''}.`,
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

  const showImportSelect = existingGroups.length > 0 && !creatingImportGroup;

  return (
    <div className="avite-host-panels">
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
            {showImportSelect ? (
              <select
                id="avite-import-group"
                className="avite-select"
                value={existingGroups.includes(importGroup) ? importGroup : ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === NEW_GROUP_SENTINEL) {
                    setImportGroup('');
                    setCreatingImportGroup(true);
                  } else {
                    setImportGroup(val);
                  }
                }}
              >
                <option value="">No group</option>
                {existingGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
                <option value={NEW_GROUP_SENTINEL}>+ New group...</option>
              </select>
            ) : (
              <div className="avite-group-input-row">
                <input
                  id="avite-import-group"
                  type="text"
                  maxLength={60}
                  className="avite-input"
                  placeholder="e.g. College Friends, Work, Dallas Crew"
                  value={importGroup}
                  onChange={(e) => setImportGroup(e.target.value)}
                />
                {existingGroups.length > 0 && (
                  <button
                    type="button"
                    className="avite-inline-btn avite-inline-btn--xs"
                    onClick={() => {
                      setCreatingImportGroup(false);
                      setImportGroup('');
                    }}
                  >
                    Choose existing
                  </button>
                )}
              </div>
            )}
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
                        existingGroups={existingGroups}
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
                            .map((cat) => formatGuestBringingItem(cat, guest))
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
