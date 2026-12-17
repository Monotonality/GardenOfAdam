'use client';

import { useEffect, useState } from 'react';

import {
  type AviteComment,
  type AviteGuest,
  postAviteComment,
} from '@/lib/avite';

interface AviteCommentWallProps {
  slug: string;
  guests: AviteGuest[];
  comments: AviteComment[];
  selfGuestId: string | null;
  onCommentAdded: (comment: AviteComment) => void;
}

function formatCommentTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function AviteCommentWall({
  slug,
  guests,
  comments,
  selfGuestId,
  onCommentAdded,
}: AviteCommentWallProps) {
  const [guestId, setGuestId] = useState<string>(selfGuestId ?? '');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selfGuestId && !guestId) {
      setGuestId(selfGuestId);
    }
  }, [selfGuestId, guestId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!guestId) {
      setError('Select your name from the guest list first.');
      return;
    }

    if (!body.trim()) {
      setError('Write a note before posting.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await postAviteComment({
        slug,
        guestId,
        body: body.trim(),
        emoji: null,
      });
      onCommentAdded(created);
      setBody('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post note.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="avite-panel" aria-labelledby="avite-comments-heading">
      <h2 id="avite-comments-heading" className="avite-section-title">
        Notes
      </h2>
      <p className="avite-section-copy">
        Leave a note, coordinate rides, or ask a question.
      </p>

      <form className="avite-comment-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="avite-comment-guest" className="avite-field-label">
            Posting as
          </label>
          <select
            id="avite-comment-guest"
            className="avite-select"
            value={guestId}
            onChange={(e) => setGuestId(e.target.value)}
          >
            <option value="">Select your name...</option>
            {guests.map((guest) => (
              <option key={guest.id} value={guest.id}>
                {guest.name}
              </option>
            ))}
          </select>
        </div>

        <div className="avite-comment-input-row">
          <label htmlFor="avite-comment-body" className="sr-only">
            Comment message
          </label>
          <textarea
            id="avite-comment-body"
            rows={2}
            maxLength={500}
            className="avite-textarea"
            placeholder="Write a short note..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <button
            type="submit"
            className="button"
            disabled={submitting || guests.length === 0}
          >
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </div>

        {error && (
          <p className="avite-error" role="alert">
            {error}
          </p>
        )}
      </form>

      {comments.length === 0 ? (
        <p className="avite-empty">No notes yet.</p>
      ) : (
        <ul className="avite-comment-list">
          {comments.map((comment) => (
            <li key={comment.id} className="avite-comment-item">
              <div className="avite-comment-meta">
                <span className="avite-comment-author">
                  {comment.author_name}
                </span>
                <time dateTime={comment.created_at} className="avite-mono-meta">
                  {formatCommentTime(comment.created_at)}
                </time>
              </div>
              <p className="avite-comment-body">{comment.body}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
