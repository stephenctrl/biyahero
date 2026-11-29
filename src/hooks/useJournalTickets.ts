import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { INITIAL_JOURNAL_TICKETS } from '../data/content';
import type { JournalTicket } from '../types';

const JOURNAL_STORAGE_KEY = 'parana_journal_tickets_v1';

function readGuestTickets(): JournalTicket[] {
  if (typeof window === 'undefined') return INITIAL_JOURNAL_TICKETS;
  try {
    const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return INITIAL_JOURNAL_TICKETS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_JOURNAL_TICKETS;
  } catch {
    return INITIAL_JOURNAL_TICKETS;
  }
}

function writeGuestTickets(tickets: JournalTicket[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage quota errors
  }
}

export function useJournalTickets() {
  const { token, user } = useAuth();
  const [tickets, setTickets] = useState<JournalTicket[]>(() =>
    token ? [] : readGuestTickets()
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !user) {
      setTickets(readGuestTickets());
      setIsLoading(false);
      setErrorMessage(null);
      return;
    }

    const controller = new AbortController();
    setTickets([]);
    setIsLoading(true);
    setErrorMessage(null);

    async function loadUserTickets() {
      try {
        const res = await fetch('/api/journal-tickets', {
          signal: controller.signal,
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(
            payload.error || 'Unable to load your saved Exit Passes right now.'
          );
        }
        const data = (await res.json()) as {
          tickets?: JournalTicket[];
        };
        setTickets(Array.isArray(data.tickets) ? data.tickets : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load your Exit Passes right now.'
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadUserTickets();
    return () => controller.abort();
  }, [token, user]);

  const createTicket = useCallback(
    async (newTicket: JournalTicket): Promise<boolean> => {
      setErrorMessage(null);

      if (!token) {
        setTickets((prev) => {
          const next = [newTicket, ...prev.filter((t) => t.id !== newTicket.id)];
          writeGuestTickets(next);
          return next;
        });
        return true;
      }

      setIsSaving(true);
      try {
        const res = await fetch('/api/journal-tickets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newTicket),
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(payload.error || 'Unable to save Exit Pass.');
        }

        const data = (await res.json()) as {
          ticket?: JournalTicket;
        };

        const saved = data.ticket ?? newTicket;
        setTickets((prev) => [saved, ...prev.filter((t) => t.id !== saved.id)]);
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to save Exit Pass.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [token]
  );

  const restoreTicket = useCallback(
    async (ticket: JournalTicket, index: number): Promise<boolean> => {
      setErrorMessage(null);

      if (!token) {
        setTickets((prev) => {
          if (prev.some((t) => t.id === ticket.id)) return prev;
          const copy = [...prev];
          copy.splice(Math.min(index, copy.length), 0, ticket);
          writeGuestTickets(copy);
          return copy;
        });
        return true;
      }

      setIsSaving(true);
      try {
        const res = await fetch('/api/journal-tickets', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(ticket),
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(payload.error || 'Unable to restore Exit Pass.');
        }

        const data = (await res.json()) as {
          ticket?: JournalTicket;
        };

        const restored = data.ticket ?? ticket;
        setTickets((prev) => {
          if (prev.some((t) => t.id === restored.id)) return prev;
          const copy = [...prev];
          copy.splice(Math.min(index, copy.length), 0, restored);
          return copy;
        });
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to restore Exit Pass.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [token]
  );

  const deleteTicket = useCallback(
    async (id: string): Promise<boolean> => {
      setErrorMessage(null);

      if (!token) {
        setTickets((prev) => {
          const next = prev.filter((ticket) => ticket.id !== id);
          writeGuestTickets(next);
          return next;
        });
        return true;
      }

      try {
        const res = await fetch(`/api/journal-tickets/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(payload.error || 'Unable to delete Exit Pass.');
        }

        setTickets((prev) => prev.filter((ticket) => ticket.id !== id));
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to delete Exit Pass.'
        );
        return false;
      }
    },
    [token]
  );

  return {
    tickets,
    isLoading,
    isSaving,
    errorMessage,
    createTicket,
    restoreTicket,
    deleteTicket,
  };
}
