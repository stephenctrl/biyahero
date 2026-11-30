import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { JOURNAL_PROMPTS } from '../data/content';
import { useJournalTickets } from '../hooks/useJournalTickets';
import { computeNextTicketSerial } from '../lib/journalValidation';
import type { JournalTicket } from '../types';

export function JournalPage() {
  const { user, openAuthModal, signOut } = useAuth();
  const [promptIndex, setPromptIndex] = useState(0);
  const [bannerBgError, setBannerBgError] = useState(false);
  const [entryText, setEntryText] = useState('');
  const [isPunched, setIsPunched] = useState(false);
  const [punchAnimKey, setPunchAnimKey] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [deletedTicketUndo, setDeletedTicketUndo] = useState<{
    ticket: JournalTicket;
    index: number;
  } | null>(null);

  useEffect(() => {
    setDeletedTicketUndo(null);
    setIsPunched(false);
  }, [user?.userId]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    tickets,
    isLoading,
    isSaving,
    errorMessage,
    createTicket,
    restoreTicket,
    deleteTicket,
  } = useJournalTickets();

  const ticketSerial = computeNextTicketSerial(tickets);
  const activeSerial = ticketSerial.replace('#PNP-', '#PNP-2026-');

  const now = new Date();
  const formattedDate = now
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const handleShufflePrompt = () => {
    if (JOURNAL_PROMPTS.length <= 1) return;
    setPromptIndex((prev) => {
      const candidates = JOURNAL_PROMPTS.map((_, idx) => idx).filter(
        (idx) => idx !== prev
      );
      return candidates[Math.floor(Math.random() * candidates.length)];
    });
  };

  const handlePunchTicket = async () => {
    if (isSaving) return;
    const trimmed = entryText.trim();
    if (!trimmed) {
      setValidationError(
        'Jot down a few honest words from your ride before punching your Exit Pass.'
      );
      textareaRef.current?.focus();
      return;
    }

    setValidationError(null);
    const cleanPrompt = JOURNAL_PROMPTS[promptIndex].replace(/[“”]/g, '');

    const newTicket: JournalTicket = {
      id: `ticket-${Date.now()}`,
      serial: ticketSerial,
      dateLabel: formattedDate,
      punchedAtLabel: `Punched ${formattedTime}`,
      prompt: cleanPrompt,
      entryText: trimmed,
    };

    const ok = await createTicket(newTicket);
    if (!ok) return;

    setIsPunched(true);
    setPunchAnimKey((prev) => prev + 1);
    setEntryText('');
    setDeletedTicketUndo(null);
    handleShufflePrompt();
  };

  const handleDeleteTicket = async (id: string) => {
    const idx = tickets.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const removed = tickets[idx];
    const ok = await deleteTicket(id);
    if (ok) {
      setDeletedTicketUndo({ ticket: removed, index: idx });
    }
  };

  const handleUndoDelete = async () => {
    if (!deletedTicketUndo || isSaving) return;
    const ok = await restoreTicket(
      deletedTicketUndo.ticket,
      deletedTicketUndo.index
    );
    if (ok) {
      setDeletedTicketUndo(null);
    }
  };

  const handleTextareaChange = (val: string) => {
    setEntryText(val);
    if (validationError && val.trim()) {
      setValidationError(null);
    }
    if (isPunched) {
      setIsPunched(false);
    }
  };

  return (
    <>
      {/* Editorial Header Banner */}
      <section className="relative overflow-hidden border-b border-outline-subtle bg-sky-blue py-12">
        {!bannerBgError && (
          <img
            src="/assets/aistudio/17cd5237-b920-4bfd-910c-79e9b6a20fc6_664c8b7c.jfif"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBannerBgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80 pointer-events-none select-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#C8D9E6]/20 pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-8">
          <div className="bg-[#C8D9E6]/82 backdrop-blur-[2px] border border-outline-subtle/80 rounded-lg p-6 max-w-2xl shadow-xs flex flex-col gap-2">
            <span className="font-mono text-mono-sm text-primary">
              EXIT PASS MICRO-JOURNAL
            </span>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-sky-blue text-balance">
              Journal — Featuring Your Stories
            </h1>
            <p className="font-body text-body-lg text-on-sky-blue max-w-prose text-pretty">
              Before you put the day away, punch your Exit Pass. Jot down one
              small detail from your ride and leave the rest on the paper.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive "Exit Pass" Ticket Card */}
      <section className="max-w-5xl w-full mx-auto px-4 md:px-8 py-12">
        <div
          key={punchAnimKey}
          className={`relative bg-surface-card border-2 border-outline rounded-lg shadow-sm overflow-hidden ${
            isPunched ? 'animate-ticket-punch' : ''
          }`}
        >
          {/* Ticket Top Strip */}
          <div className="bg-primary text-on-primary px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[20px]"
                aria-hidden="true"
              >
                confirmation_number
              </span>
              <span className="font-mono text-mono-sm tabular-nums">
                PHILIPPINE TRANSIT EXIT PASS • {activeSerial}
              </span>
            </div>
            <span className="font-mono text-mono-sm tabular-nums">
              {formattedDate} • {formattedTime}
            </span>
          </div>

          {/* Perforated Divider */}
          <div className="relative border-b-2 border-dashed border-outline-subtle px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Left & Right Ticket Notches */}
            <div className="hidden sm:block absolute -left-3 -bottom-3 w-6 h-6 rounded-full bg-surface border border-outline-subtle" />
            <div className="hidden sm:block absolute -right-3 -bottom-3 w-6 h-6 rounded-full bg-surface border border-outline-subtle" />

            <div className="flex flex-col gap-1 max-w-2xl">
              <span className="font-label text-label-sm text-secondary">
                Today’s Reflection Prompt
              </span>
              <h2 className="font-headline text-headline-md text-on-surface-card text-balance">
                {JOURNAL_PROMPTS[promptIndex]}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleShufflePrompt}
              aria-label="Shuffle prompt"
              title="Shuffle prompt"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 self-start transition-colors duration-state-change hover:bg-sky-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                shuffle
              </span>
              <span>Shuffle Prompt</span>
            </button>
          </div>

          {/* Lined Notebook Area */}
          <div className="relative p-6 md:p-8 flex flex-col gap-6">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-lg text-on-surface-card">
                Your Exit Pass Note
              </span>
              <textarea
                ref={textareaRef}
                rows={4}
                value={entryText}
                onChange={(e) => handleTextareaChange(e.target.value)}
                aria-invalid={validationError ? 'true' : 'false'}
                placeholder="Write a few honest lines from your commute..."
                className="w-full rounded-md bg-surface border border-outline-subtle p-4 font-body text-body-lg text-on-surface placeholder:text-primary/60 focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none leading-relaxed"
              />
            </label>

            {(validationError || errorMessage) && (
              <p
                role="alert"
                className="font-body text-body-md text-primary bg-sky-blue border border-secondary rounded-md px-4 py-2"
              >
                {validationError || errorMessage}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2 text-secondary">
                {/* Punched Hole Visual */}
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-full border-2 inline-block transition-all duration-state-change ${
                    isPunched
                      ? 'border-solid border-primary bg-primary scale-110'
                      : 'border-dashed border-outline-subtle bg-surface scale-100'
                  }`}
                />
                <span className="font-mono text-mono-sm">
                  {isPunched
                    ? 'PUNCHED • COMPLETED'
                    : 'UNPUNCHED • READY FOR ENTRY'}
                </span>
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={handlePunchTicket}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-primary text-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-secondary disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  confirmation_number
                </span>
                <span>{isSaving ? 'Punching...' : 'Submit / Punch Ticket'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Saved Journal Archive */}
      <section className="max-w-5xl w-full mx-auto px-4 md:px-8 pb-12 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              Saved Exit Pass Archive
            </h2>
            <p className="font-body text-body-md text-secondary">
              {user
                ? `Private archive for @${user.username}`
                : 'Guest archive • Saved privately in this browser'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              {tickets.length} {tickets.length === 1 ? 'TICKET' : 'TICKETS'}
            </span>
            {user ? (
              <button
                type="button"
                onClick={signOut}
                className="px-4 py-1.5 rounded-full bg-surface-card border border-outline-subtle text-on-surface font-label text-label-sm hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Use Guest Mode
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-1.5 rounded-full bg-surface-card border border-outline-subtle text-on-surface font-label text-label-sm hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Sign In for Private Sync
              </button>
            )}
          </div>
        </div>

        {deletedTicketUndo && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-md bg-sky-blue border border-secondary px-4 py-2 flex items-center justify-between gap-4 text-on-sky-blue"
          >
            <span className="font-body text-body-md">
              Removed Exit Pass{' '}
              <span className="font-mono text-mono-sm">
                {deletedTicketUndo.ticket.serial}
              </span>
              .
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleUndoDelete}
                className="px-4 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-secondary disabled:opacity-60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={() => setDeletedTicketUndo(null)}
                aria-label="Dismiss notification"
                className="p-1 text-primary hover:text-secondary"
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>
          </div>
        )}

        {isLoading && tickets.length === 0 ? (
          <div className="bg-surface-card border border-outline-subtle rounded-lg p-8 text-center">
            <p className="font-body text-body-md text-secondary">
              Loading saved Exit Passes...
            </p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-surface-card border border-outline-subtle rounded-lg p-8 text-center flex flex-col items-center gap-2">
            <span
              className="material-symbols-outlined text-secondary text-[28px]"
              aria-hidden="true"
            >
              confirmation_number
            </span>
            <p className="font-body text-body-md text-secondary">
              No saved Exit Passes yet. Write a quick reflection above and punch
              your ticket to archive it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tickets.map((ticket) => (
              <article
                key={ticket.id}
                className="bg-surface-card border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-mono-sm text-secondary tabular-nums">
                      {ticket.dateLabel} • {ticket.serial}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface-card">
                      {ticket.prompt}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTicket(ticket.id)}
                    aria-label={`Delete journal entry ${ticket.serial}`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full text-secondary hover:bg-sky-blue hover:text-primary transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      delete
                    </span>
                  </button>
                </div>

                <p className="font-body text-body-md text-on-surface-card text-pretty">
                  “{ticket.entryText}”
                </p>

                <div className="pt-2 border-t border-outline-subtle flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border border-secondary text-secondary font-mono text-mono-sm">
                    <span
                      className="w-2.5 h-2.5 rounded-full bg-secondary inline-block"
                      aria-hidden="true"
                    />
                    COMPLETED
                  </span>
                  <span className="font-label text-label-sm text-secondary">
                    {ticket.punchedAtLabel}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
