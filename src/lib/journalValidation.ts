import type { CheckInEntry, JournalTicket, TimeOfDay } from '../types.ts';

export interface JournalTicketRow {
  id: string;
  serial: string;
  date_label: string;
  punched_at_label: string;
  prompt: string;
  entry_text: string;
  created_at?: string;
}

export interface CheckInRow {
  id: string;
  time_of_day: string;
  mood: string;
  mood_note: string;
  stress_level: number;
  stress_driver: string;
  likert_scores: Record<string, number> | Record<number, number>;
  saved_at: string;
  created_at?: string;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

const VALID_TIME_OF_DAY: ReadonlyArray<TimeOfDay> = [
  'Morning',
  'Afternoon',
  'Evening',
];

export function computeNextTicketSerial(tickets: ReadonlyArray<JournalTicket>): string {
  const maxSerialNum = tickets.reduce((max, ticket) => {
    const match = ticket.serial.match(/(\d+)$/);
    if (!match) return max;
    const parsed = Number.parseInt(match[1], 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 840);
  return `#PNP-0${maxSerialNum + 1}`;
}

export function validateJournalTicketInput(
  raw: unknown
): ValidationResult<JournalTicket> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = raw as Record<string, unknown>;
  const entryText =
    typeof record.entryText === 'string' ? record.entryText.trim() : '';
  const prompt = typeof record.prompt === 'string' ? record.prompt.trim() : '';
  const serial = typeof record.serial === 'string' ? record.serial.trim() : '';
  const dateLabel =
    typeof record.dateLabel === 'string' ? record.dateLabel.trim() : '';
  const punchedAtLabel =
    typeof record.punchedAtLabel === 'string'
      ? record.punchedAtLabel.trim()
      : '';
  const id =
    typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id.trim()
      : `ticket-${Date.now()}`;

  if (!entryText) {
    return { ok: false, error: 'Journal entry text is required.' };
  }
  if (entryText.length > 4000) {
    return { ok: false, error: 'Journal entry text must be 4000 characters or fewer.' };
  }
  if (!prompt) {
    return { ok: false, error: 'Prompt is required.' };
  }
  if (!serial) {
    return { ok: false, error: 'Ticket serial is required.' };
  }
  if (!dateLabel || !punchedAtLabel) {
    return { ok: false, error: 'Ticket timestamp metadata is required.' };
  }

  return {
    ok: true,
    data: {
      id,
      serial,
      dateLabel,
      punchedAtLabel,
      prompt,
      entryText,
    },
  };
}

export function mapJournalTicketToRow(ticket: JournalTicket): JournalTicketRow {
  return {
    id: ticket.id,
    serial: ticket.serial,
    date_label: ticket.dateLabel,
    punched_at_label: ticket.punchedAtLabel,
    prompt: ticket.prompt,
    entry_text: ticket.entryText,
  };
}

export function mapRowToJournalTicket(row: JournalTicketRow): JournalTicket {
  return {
    id: row.id,
    serial: row.serial,
    dateLabel: row.date_label,
    punchedAtLabel: row.punched_at_label,
    prompt: row.prompt,
    entryText: row.entry_text,
  };
}

export function validateCheckInInput(
  raw: unknown
): ValidationResult<CheckInEntry> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = raw as Record<string, unknown>;
  const timeOfDayRaw =
    typeof record.timeOfDay === 'string' ? record.timeOfDay.trim() : '';
  const timeOfDay = VALID_TIME_OF_DAY.includes(timeOfDayRaw as TimeOfDay)
    ? (timeOfDayRaw as TimeOfDay)
    : null;
  if (!timeOfDay) {
    return { ok: false, error: 'Invalid timeOfDay value.' };
  }

  const mood = typeof record.mood === 'string' ? record.mood.trim() : '';
  if (!mood) {
    return { ok: false, error: 'Mood selection is required.' };
  }

  const stressLevel =
    typeof record.stressLevel === 'number'
      ? Math.round(record.stressLevel)
      : Number.NaN;
  if (!Number.isInteger(stressLevel) || stressLevel < 1 || stressLevel > 5) {
    return { ok: false, error: 'stressLevel must be an integer between 1 and 5.' };
  }

  const moodNote =
    typeof record.moodNote === 'string' ? record.moodNote.trim().slice(0, 1000) : '';
  const stressDriver =
    typeof record.stressDriver === 'string'
      ? record.stressDriver.trim().slice(0, 1000)
      : '';
  const savedAt =
    typeof record.savedAt === 'string' && record.savedAt.trim().length > 0
      ? record.savedAt.trim()
      : new Date().toLocaleString('en-US');
  const id =
    typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id.trim()
      : `checkin-${Date.now()}`;

  const rawLikert =
    record.likertScores && typeof record.likertScores === 'object'
      ? (record.likertScores as Record<string, unknown>)
      : {};
  const likertScores: Record<number, number> = {};
  for (const [k, v] of Object.entries(rawLikert)) {
    const keyNum = Number.parseInt(k, 10);
    const valNum = typeof v === 'number' ? Math.round(v) : Number.NaN;
    if (
      Number.isInteger(keyNum) &&
      keyNum >= 1 &&
      keyNum <= 5 &&
      Number.isInteger(valNum) &&
      valNum >= 1 &&
      valNum <= 5
    ) {
      likertScores[keyNum] = valNum;
    }
  }

  return {
    ok: true,
    data: {
      id,
      timeOfDay,
      mood,
      moodNote,
      stressLevel,
      stressDriver,
      likertScores,
      savedAt,
    },
  };
}

export function mapCheckInToRow(entry: CheckInEntry): CheckInRow {
  return {
    id: entry.id,
    time_of_day: entry.timeOfDay,
    mood: entry.mood,
    mood_note: entry.moodNote,
    stress_level: entry.stressLevel,
    stress_driver: entry.stressDriver,
    likert_scores: entry.likertScores,
    saved_at: entry.savedAt,
  };
}

export function mapRowToCheckIn(row: CheckInRow): CheckInEntry {
  const timeOfDay = VALID_TIME_OF_DAY.includes(row.time_of_day as TimeOfDay)
    ? (row.time_of_day as TimeOfDay)
    : 'Evening';

  const likertScores: Record<number, number> = {};
  if (row.likert_scores && typeof row.likert_scores === 'object') {
    for (const [k, v] of Object.entries(row.likert_scores)) {
      const keyNum = Number.parseInt(k, 10);
      const valNum = typeof v === 'number' ? v : Number(v);
      if (Number.isInteger(keyNum) && Number.isFinite(valNum)) {
        likertScores[keyNum] = valNum;
      }
    }
  }

  return {
    id: row.id,
    timeOfDay,
    mood: row.mood,
    moodNote: row.mood_note ?? '',
    stressLevel: row.stress_level,
    stressDriver: row.stress_driver ?? '',
    likertScores,
    savedAt: row.saved_at,
  };
}

export function isMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: unknown; message?: unknown };
  const code = typeof err.code === 'string' ? err.code : '';
  if (
    code === 'PGRST205' ||
    code === 'PGRST204' ||
    code === '42P01' ||
    code === '42703'
  ) {
    return true;
  }
  const message =
    typeof err.message === 'string' ? err.message.toLowerCase() : '';
  return (
    message.includes('schema cache') ||
    (message.includes('relation') && message.includes('does not exist')) ||
    (message.includes('column') && message.includes('does not exist'))
  );
}

