import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { pickRandomNotes } from '../lib/communityValidation';
import type { CommunityNote } from '../types';

export function CommunityCorkboard() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<CommunityNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [authorText, setAuthorText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadRandomNotes = async (ensureId?: string) => {
    setIsShuffling(true);
    try {
      const res = await fetch('/api/community-notes', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { notes?: CommunityNote[] };
      const nextNotes = Array.isArray(data.notes) ? data.notes : [];
      if (ensureId) {
        setNotes((prev) => {
          const merged = [
            ...nextNotes,
            ...prev.filter((item) => !nextNotes.some((n) => n.id === item.id)),
          ];
          return pickRandomNotes(merged, 6, ensureId);
        });
      } else {
        setNotes(nextNotes.slice(0, 6));
      }
    } catch {
      setNotes((prev) => pickRandomNotes(prev, 6, ensureId));
    } finally {
      setIsShuffling(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRandomNotes();
  }, []);

  const handleToggleComposer = () => {
    setFormError(null);
    setStatusMessage(null);
    setIsComposerOpen((prev) => {
      const next = !prev;
      if (next && !authorText && user) {
        setAuthorText(`@${user.username}`);
      }
      return next;
    });
  };

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedQuote = quoteText.trim();
    if (trimmedQuote.length < 3) {
      setFormError(
        'Please write at least a short comforting line (3+ characters).'
      );
      return;
    }

    setIsSubmitting(true);
    setFormError(null);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/community-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote: trimmedQuote,
          author:
            authorText.trim() ||
            (user ? `@${user.username}` : 'Fellow Commuter'),
        }),
      });
      const data = (await res.json()) as { note?: CommunityNote; error?: string };
      if (!res.ok || !data.note) {
        setFormError(data.error || 'Could not pin your note right now.');
        return;
      }

      setNotes((prev) => {
        const pool = [data.note!, ...prev.filter((n) => n.id !== data.note!.id)];
        return pickRandomNotes(pool, 6, data.note!.id);
      });
      setQuoteText('');
      setAuthorText('');
      setIsComposerOpen(false);
      setStatusMessage('Your note was pinned to the community corkboard.');
    } catch {
      setFormError('Network error while posting note. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="border-y border-outline-subtle bg-surface-card py-12">
      <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-secondary">
              Community Corkboard
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface-card text-balance">
              Notes Left for the Next Passenger
            </h2>
            <p className="font-body text-body-md text-secondary max-w-xl text-pretty">
              Random reminders pinned by fellow commuters who know how heavy the
              trip home can feel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => void loadRandomNotes()}
              disabled={isShuffling || notes.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-sky-blue disabled:opacity-60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                shuffle
              </span>
              <span>{isShuffling ? 'Shuffling...' : 'Shuffle Notes'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleComposer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-secondary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span
                className="material-symbols-outlined text-[16px]"
                aria-hidden="true"
              >
                edit_note
              </span>
              <span>{isComposerOpen ? 'Close Note Form' : 'Leave a Note'}</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-md bg-sky-blue border border-secondary px-4 py-2.5 flex items-center gap-2 text-on-sky-blue"
          >
            <span
              className="material-symbols-outlined text-primary text-[18px]"
              aria-hidden="true"
            >
              push_pin
            </span>
            <span className="font-body text-body-md">{statusMessage}</span>
          </div>
        )}

        {isComposerOpen && (
          <form
            onSubmit={handleSubmitNote}
            className="bg-surface border border-outline-subtle rounded-lg p-6 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-secondary">
                Share a Note
              </span>
              <h3 className="font-headline text-title-lg text-on-surface">
                Leave a reminder for another commuter
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <label className="md:col-span-8 flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface">
                  Your Note
                </span>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  placeholder="Write something encouraging for the next commuter..."
                  className="w-full rounded-md bg-surface-card border border-outline-subtle p-3 font-body text-body-md text-on-surface-card placeholder:text-primary/50 focus:border-secondary focus:outline-none"
                />
              </label>

              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface">
                  Sign-off (optional)
                </span>
                <input
                  type="text"
                  maxLength={48}
                  value={authorText}
                  onChange={(e) => setAuthorText(e.target.value)}
                  placeholder="e.g., Taft Ave Rider"
                  className="w-full rounded-md bg-surface-card border border-outline-subtle px-3.5 py-2.5 font-body text-body-md text-on-surface-card placeholder:text-primary/50 focus:border-secondary focus:outline-none"
                />
              </label>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-md bg-sky-blue border border-secondary px-3.5 py-2 font-body text-body-md text-primary"
              >
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="px-4 py-2 rounded-full bg-surface-card border border-outline-subtle text-on-surface font-label text-label-sm hover:bg-sky-blue transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-secondary disabled:opacity-60 transition-colors"
              >
                {isSubmitting ? 'Pinning...' : 'Pin Note'}
              </button>
            </div>
          </form>
        )}

        {isLoading ? (
          <div className="bg-surface border border-outline-subtle rounded-lg p-8 text-center">
            <p className="font-body text-body-md text-secondary">
              Loading community corkboard notes...
            </p>
          </div>
        ) : notes.length === 0 ? (
          <div className="bg-surface border border-dashed border-outline-subtle rounded-lg p-8 text-center flex flex-col items-center gap-2">
            <span
              className="material-symbols-outlined text-secondary text-[28px]"
              aria-hidden="true"
            >
              push_pin
            </span>
            <p className="font-body text-body-md text-secondary">
              No notes pinned yet. Leave the first comforting reminder for the
              next passenger.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {notes.map((note, idx) => {
              const cardColors =
                note.variant === 'sky'
                  ? 'bg-sky-blue text-on-sky-blue border-outline'
                  : note.variant === 'surface'
                  ? 'bg-surface text-on-surface border-outline-subtle'
                  : 'bg-surface-card text-on-surface-card border-outline-subtle';
              const metaColor =
                note.variant === 'card' ? 'text-secondary' : 'text-primary';
              const tiltClass = note.tilt === 'left' ? '-rotate-1' : 'rotate-1';
              const noteNumber = `#${String(idx + 1).padStart(2, '0')}`;

              return (
                <article
                  key={note.id}
                  className={`${cardColors} border rounded-md p-6 shadow-sm ${tiltClass} flex flex-col justify-between gap-4 transition-transform duration-state-change hover:rotate-0 hover:-translate-y-1`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`material-symbols-outlined ${metaColor} text-[20px]`}
                      aria-hidden="true"
                    >
                      push_pin
                    </span>
                    <span
                      className={`font-mono text-mono-sm ${metaColor} tabular-nums`}
                    >
                      {noteNumber}
                    </span>
                  </div>
                  <p
                    className={
                      note.isHeadline
                        ? 'font-headline text-headline-md text-on-sky-blue text-pretty'
                        : `font-body text-body-lg ${
                            note.variant === 'sky'
                              ? 'text-on-sky-blue'
                              : note.variant === 'surface'
                              ? 'text-on-surface'
                              : 'text-on-surface-card'
                          } text-pretty`
                    }
                  >
                    {note.quote}
                  </p>
                  <span className={`font-label text-label-sm ${metaColor}`}>
                    {note.author}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
