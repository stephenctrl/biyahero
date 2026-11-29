import {
  isMissingTableError,
  mapCheckInToRow,
  mapJournalTicketToRow,
  mapRowToCheckIn,
  mapRowToJournalTicket,
} from './journalValidation.ts';
import type { CheckInRow, JournalTicketRow } from './journalValidation.ts';
import { getSupabaseServerClient } from './supabaseServer.ts';
import type { CheckInEntry, JournalTicket } from '../types.ts';

async function isUserScopedSchemaReady(): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return false;
  const { error } = await supabase.from('app_users').select('id').limit(1);
  if (error && isMissingTableError(error)) {
    return false;
  }
  return true;
}

declare global {
  var _memoryTicketsByUser: Map<string, JournalTicket[]> | undefined;
  var _memoryCheckInsByUser: Map<string, CheckInEntry[]> | undefined;
}

function getMemoryTicketsMap(): Map<string, JournalTicket[]> {
  if (!globalThis._memoryTicketsByUser) {
    globalThis._memoryTicketsByUser = new Map();
  }
  return globalThis._memoryTicketsByUser;
}

function getMemoryCheckInsMap(): Map<string, CheckInEntry[]> {
  if (!globalThis._memoryCheckInsByUser) {
    globalThis._memoryCheckInsByUser = new Map();
  }
  return globalThis._memoryCheckInsByUser;
}

export class OwnershipError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OwnershipError';
  }
}

export async function listJournalTickets(userId: string): Promise<{
  configured: boolean;
  tickets: JournalTicket[];
}> {
  const supabase = getSupabaseServerClient();
  if (supabase && (await isUserScopedSchemaReady())) {
    const { data, error } = await supabase
      .from('journal_tickets')
      .select('id, serial, date_label, punched_at_label, prompt, entry_text, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase listJournalTickets error:', error);
        throw new Error('Failed to load saved journal tickets.', { cause: error });
      }
    } else {
      return {
        configured: true,
        tickets: ((data ?? []) as JournalTicketRow[]).map(mapRowToJournalTicket),
      };
    }
  }

  return {
    configured: false,
    tickets: [...(getMemoryTicketsMap().get(userId) ?? [])],
  };
}

export async function createJournalTicket(
  userId: string,
  ticket: JournalTicket
): Promise<{
  configured: boolean;
  ticket: JournalTicket;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase && (await isUserScopedSchemaReady())) {
    // Ensure a caller cannot overwrite another user's ticket ID
    const { data: existing, error: existingError } = await supabase
      .from('journal_tickets')
      .select('id, user_id')
      .eq('id', ticket.id)
      .maybeSingle();

    if (existingError && !isMissingTableError(existingError)) {
      console.error('Supabase ticket ownership lookup error:', existingError);
      throw new Error('Failed to verify journal ticket.', {
        cause: existingError,
      });
    }

    if (!existingError) {
      if (existing && existing.user_id && existing.user_id !== userId) {
        throw new OwnershipError('You do not have permission to modify this ticket.');
      }

      const row = {
        ...mapJournalTicketToRow(ticket),
        user_id: userId,
      };
      const { data, error } = await supabase
        .from('journal_tickets')
        .upsert(row, { onConflict: 'id' })
        .select('id, serial, date_label, punched_at_label, prompt, entry_text, created_at')
        .single();

      if (error) {
        if (!isMissingTableError(error)) {
          console.error('Supabase createJournalTicket error:', error);
          throw new Error('Failed to save Exit Pass ticket.', { cause: error });
        }
      } else {
        return {
          configured: true,
          ticket: mapRowToJournalTicket(data as JournalTicketRow),
        };
      }
    }
  }

  const map = getMemoryTicketsMap();
  for (const [ownerId, ownerList] of map.entries()) {
    if (ownerId !== userId && ownerList.some((item) => item.id === ticket.id)) {
      throw new OwnershipError('You do not have permission to modify this ticket.');
    }
  }
  const existingList = map.get(userId) ?? [];
  const nextList = [ticket, ...existingList.filter((item) => item.id !== ticket.id)];
  map.set(userId, nextList);

  return { configured: false, ticket };
}

export async function deleteJournalTicket(
  userId: string,
  id: string
): Promise<{
  configured: boolean;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase && (await isUserScopedSchemaReady())) {
    const { error } = await supabase
      .from('journal_tickets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase deleteJournalTicket error:', error);
        throw new Error('Failed to delete Exit Pass ticket.', { cause: error });
      }
    } else {
      return { configured: true };
    }
  }

  const map = getMemoryTicketsMap();
  const existingList = map.get(userId) ?? [];
  map.set(
    userId,
    existingList.filter((item) => item.id !== id)
  );

  return { configured: false };
}

export async function listCheckIns(userId: string): Promise<{
  configured: boolean;
  checkIns: CheckInEntry[];
}> {
  const supabase = getSupabaseServerClient();
  if (supabase && (await isUserScopedSchemaReady())) {
    const { data, error } = await supabase
      .from('check_ins')
      .select(
        'id, time_of_day, mood, mood_note, stress_level, stress_driver, likert_scores, saved_at, created_at'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase listCheckIns error:', error);
        throw new Error('Failed to load check-in history.', { cause: error });
      }
    } else {
      return {
        configured: true,
        checkIns: ((data ?? []) as CheckInRow[]).map(mapRowToCheckIn),
      };
    }
  }

  return {
    configured: false,
    checkIns: [...(getMemoryCheckInsMap().get(userId) ?? [])],
  };
}

export async function createCheckIn(
  userId: string,
  entry: CheckInEntry
): Promise<{
  configured: boolean;
  checkIn: CheckInEntry;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase && (await isUserScopedSchemaReady())) {
    const { data: existing, error: existingError } = await supabase
      .from('check_ins')
      .select('id, user_id')
      .eq('id', entry.id)
      .maybeSingle();

    if (existingError && !isMissingTableError(existingError)) {
      console.error('Supabase check-in ownership lookup error:', existingError);
      throw new Error('Failed to verify check-in entry.', {
        cause: existingError,
      });
    }

    if (!existingError) {
      if (existing && existing.user_id && existing.user_id !== userId) {
        throw new OwnershipError('You do not have permission to modify this check-in.');
      }

      const row = {
        ...mapCheckInToRow(entry),
        user_id: userId,
      };
      const { data, error } = await supabase
        .from('check_ins')
        .upsert(row, { onConflict: 'id' })
        .select(
          'id, time_of_day, mood, mood_note, stress_level, stress_driver, likert_scores, saved_at, created_at'
        )
        .single();

      if (error) {
        if (!isMissingTableError(error)) {
          console.error('Supabase createCheckIn error:', error);
          throw new Error('Failed to save check-in entry.', { cause: error });
        }
      } else {
        return {
          configured: true,
          checkIn: mapRowToCheckIn(data as CheckInRow),
        };
      }
    }
  }

  const map = getMemoryCheckInsMap();
  for (const [ownerId, ownerList] of map.entries()) {
    if (ownerId !== userId && ownerList.some((item) => item.id === entry.id)) {
      throw new OwnershipError('You do not have permission to modify this check-in.');
    }
  }
  const existingList = map.get(userId) ?? [];
  const nextList = [entry, ...existingList.filter((item) => item.id !== entry.id)];
  map.set(userId, nextList);

  return { configured: false, checkIn: entry };
}

export async function deleteCheckIn(
  userId: string,
  id: string
): Promise<{
  configured: boolean;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase && (await isUserScopedSchemaReady())) {
    const { error } = await supabase
      .from('check_ins')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase deleteCheckIn error:', error);
        throw new Error('Failed to delete check-in entry.', { cause: error });
      }
    } else {
      return { configured: true };
    }
  }

  const map = getMemoryCheckInsMap();
  const existingList = map.get(userId) ?? [];
  map.set(
    userId,
    existingList.filter((item) => item.id !== id)
  );

  return { configured: false };
}
