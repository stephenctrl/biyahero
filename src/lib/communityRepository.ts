import { CORKBOARD_NOTES, INITIAL_COMMUNITY_PINS } from '../data/content.ts';
import type { CommunityNote, CommunityPin } from '../types.ts';
import {
  mapNoteToRow,
  mapPinToRow,
  mapRowToNote,
  mapRowToPin,
  pickRandomNotes,
} from './communityValidation.ts';
import type { CommunityNoteRow, CommunityPinRow } from './communityValidation.ts';
import { isMissingTableError } from './journalValidation.ts';
import { getSupabaseServerClient } from './supabaseServer.ts';

declare global {
  var _memoryCommunityPins: CommunityPin[] | undefined;
  var _memoryCommunityNotes: CommunityNote[] | undefined;
}

function getSeedNotes(): CommunityNote[] {
  return CORKBOARD_NOTES.map((item, idx) => ({
    id: `seed-note-${idx + 1}`,
    quote: item.quote,
    author: item.author,
    variant: item.variant,
    tilt: item.tilt,
    isHeadline: item.isHeadline,
  }));
}

function getMemoryPins(): CommunityPin[] {
  if (!globalThis._memoryCommunityPins) {
    globalThis._memoryCommunityPins = [...INITIAL_COMMUNITY_PINS];
  }
  return globalThis._memoryCommunityPins;
}

function getMemoryNotes(): CommunityNote[] {
  if (!globalThis._memoryCommunityNotes) {
    globalThis._memoryCommunityNotes = getSeedNotes();
  }
  return globalThis._memoryCommunityNotes;
}

export async function listRecentCommunityPins(limit = 4): Promise<{
  configured: boolean;
  pins: CommunityPin[];
}> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('community_pins')
      .select('id, image_url, caption, author_label, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase listRecentCommunityPins error:', error);
        throw new Error('Failed to load community image pinboard.', {
          cause: error,
        });
      }
    } else {
      const dbPins = ((data ?? []) as CommunityPinRow[]).map(mapRowToPin);
      if (dbPins.length >= limit) {
        return { configured: true, pins: dbPins.slice(0, limit) };
      }
      const seenIds = new Set(dbPins.map((p) => p.id));
      const filled = [
        ...dbPins,
        ...INITIAL_COMMUNITY_PINS.filter((seed) => !seenIds.has(seed.id)),
      ].slice(0, limit);
      return { configured: true, pins: filled };
    }
  }

  return {
    configured: false,
    pins: getMemoryPins().slice(0, limit),
  };
}

export async function createCommunityPin(pin: CommunityPin): Promise<{
  configured: boolean;
  pin: CommunityPin;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('community_pins')
      .insert(mapPinToRow(pin))
      .select('id, image_url, caption, author_label, created_at')
      .single();

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase createCommunityPin error:', error);
        throw new Error('Failed to post photo to pinboard.', { cause: error });
      }
    } else if (data) {
      return {
        configured: true,
        pin: mapRowToPin(data as CommunityPinRow),
      };
    }
  }

  const mem = getMemoryPins();
  globalThis._memoryCommunityPins = [pin, ...mem.filter((p) => p.id !== pin.id)];
  return { configured: false, pin };
}

export async function listRandomCommunityNotes(
  limit = 6,
  ensureId?: string
): Promise<{
  configured: boolean;
  notes: CommunityNote[];
  totalCount: number;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('community_notes')
      .select('id, quote, author, variant, tilt, created_at')
      .order('created_at', { ascending: false })
      .limit(80);

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase listRandomCommunityNotes error:', error);
        throw new Error('Failed to load community corkboard notes.', {
          cause: error,
        });
      }
    } else {
      const dbNotes = ((data ?? []) as CommunityNoteRow[]).map(mapRowToNote);
      const seenIds = new Set(dbNotes.map((n) => n.id));
      const pool =
        dbNotes.length >= limit
          ? dbNotes
          : [...dbNotes, ...getSeedNotes().filter((s) => !seenIds.has(s.id))];
      return {
        configured: true,
        notes: pickRandomNotes(pool, limit, ensureId),
        totalCount: pool.length,
      };
    }
  }

  const memPool = getMemoryNotes();
  return {
    configured: false,
    notes: pickRandomNotes(memPool, limit, ensureId),
    totalCount: memPool.length,
  };
}

export async function createCommunityNote(note: CommunityNote): Promise<{
  configured: boolean;
  note: CommunityNote;
}> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('community_notes')
      .insert(mapNoteToRow(note))
      .select('id, quote, author, variant, tilt, created_at')
      .single();

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase createCommunityNote error:', error);
        throw new Error('Failed to post note to corkboard.', { cause: error });
      }
    } else if (data) {
      return {
        configured: true,
        note: mapRowToNote(data as CommunityNoteRow),
      };
    }
  }

  const mem = getMemoryNotes();
  globalThis._memoryCommunityNotes = [note, ...mem.filter((n) => n.id !== note.id)];
  return { configured: false, note };
}
