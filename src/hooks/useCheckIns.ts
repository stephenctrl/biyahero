import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { CheckInEntry } from '../types';

const CHECKINS_STORAGE_KEY = 'parana_checkins_v1';

function readGuestCheckIns(): CheckInEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CHECKINS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCheckIns(entries: CheckInEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CHECKINS_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function useCheckIns() {
  const { token, user } = useAuth();
  const [checkIns, setCheckIns] = useState<CheckInEntry[]>(() =>
    token ? [] : readGuestCheckIns()
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !user) {
      setCheckIns(readGuestCheckIns());
      setIsLoading(false);
      setErrorMessage(null);
      return;
    }

    const controller = new AbortController();
    setCheckIns([]);
    setIsLoading(true);
    setErrorMessage(null);

    async function loadUserCheckIns() {
      try {
        const res = await fetch('/api/check-ins', {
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
            payload.error || 'Unable to load your check-in history right now.'
          );
        }
        const data = (await res.json()) as {
          checkIns?: CheckInEntry[];
        };
        setCheckIns(Array.isArray(data.checkIns) ? data.checkIns : []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to load your check-in history right now.'
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadUserCheckIns();
    return () => controller.abort();
  }, [token, user]);

  const createCheckIn = useCallback(
    async (entry: CheckInEntry): Promise<boolean> => {
      setErrorMessage(null);

      if (!token) {
        setCheckIns((prev) => {
          const next = [entry, ...prev.filter((item) => item.id !== entry.id)];
          writeGuestCheckIns(next);
          return next;
        });
        return true;
      }

      setIsSaving(true);
      try {
        const res = await fetch('/api/check-ins', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(entry),
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(payload.error || 'Unable to save check-in.');
        }

        const data = (await res.json()) as {
          checkIn?: CheckInEntry;
        };

        const saved = data.checkIn ?? entry;
        setCheckIns((prev) => [
          saved,
          ...prev.filter((item) => item.id !== saved.id),
        ]);
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to save check-in.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [token]
  );

  const deleteCheckIn = useCallback(
    async (id: string): Promise<boolean> => {
      setErrorMessage(null);

      if (!token) {
        setCheckIns((prev) => {
          const next = prev.filter((item) => item.id !== id);
          writeGuestCheckIns(next);
          return next;
        });
        return true;
      }

      try {
        const res = await fetch(`/api/check-ins/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(payload.error || 'Unable to delete check-in entry.');
        }

        setCheckIns((prev) => prev.filter((item) => item.id !== id));
        return true;
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to delete check-in entry.'
        );
        return false;
      }
    },
    [token]
  );

  return {
    checkIns,
    isLoading,
    isSaving,
    errorMessage,
    createCheckIn,
    deleteCheckIn,
  };
}
