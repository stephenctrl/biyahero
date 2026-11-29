import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextTicketSerial,
  isMissingTableError,
  mapCheckInToRow,
  mapJournalTicketToRow,
  mapRowToCheckIn,
  mapRowToJournalTicket,
  validateCheckInInput,
  validateJournalTicketInput,
} from './journalValidation.ts';
import type { JournalTicket } from '../types.ts';

test('computeNextTicketSerial increments past highest existing serial', () => {
  const empty: JournalTicket[] = [];
  assert.equal(computeNextTicketSerial(empty), '#PNP-0841');

  const tickets: JournalTicket[] = [
    {
      id: '1',
      serial: '#PNP-0839',
      dateLabel: 'MAY 12, 2026',
      punchedAtLabel: 'Punched 7:45 PM',
      prompt: 'Prompt',
      entryText: 'Note',
    },
    {
      id: '2',
      serial: '#PNP-0844',
      dateLabel: 'MAY 13, 2026',
      punchedAtLabel: 'Punched 8:00 PM',
      prompt: 'Prompt 2',
      entryText: 'Note 2',
    },
  ];
  assert.equal(computeNextTicketSerial(tickets), '#PNP-0845');
});

test('validateJournalTicketInput rejects empty entryText and trims valid input', () => {
  const invalid = validateJournalTicketInput({
    serial: '#PNP-0841',
    dateLabel: 'MAY 12, 2026',
    punchedAtLabel: 'Punched 7:45 PM',
    prompt: 'What is one small thing?',
    entryText: '   ',
  });
  assert.equal(invalid.ok, false);

  const valid = validateJournalTicketInput({
    id: 'ticket-123',
    serial: ' #PNP-0841 ',
    dateLabel: 'MAY 12, 2026',
    punchedAtLabel: 'Punched 7:45 PM',
    prompt: 'What is one small thing?',
    entryText: '  Breezy ride along Katipunan.  ',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.id, 'ticket-123');
    assert.equal(valid.data.serial, '#PNP-0841');
    assert.equal(valid.data.entryText, 'Breezy ride along Katipunan.');
  }
});

test('journal ticket row mapping round-trips cleanly', () => {
  const ticket: JournalTicket = {
    id: 'ticket-99',
    serial: '#PNP-0842',
    dateLabel: 'NOV 29, 2026',
    punchedAtLabel: 'Punched 6:15 PM',
    prompt: 'Test prompt',
    entryText: 'Arrived home safe.',
  };
  const row = mapJournalTicketToRow(ticket);
  assert.deepEqual(row, {
    id: 'ticket-99',
    serial: '#PNP-0842',
    date_label: 'NOV 29, 2026',
    punched_at_label: 'Punched 6:15 PM',
    prompt: 'Test prompt',
    entry_text: 'Arrived home safe.',
  });
  assert.deepEqual(mapRowToJournalTicket(row), ticket);
});

test('validateCheckInInput validates stress range and maps rows cleanly', () => {
  const badStress = validateCheckInInput({
    timeOfDay: 'Evening',
    mood: 'Light / Okay',
    stressLevel: 9,
  });
  assert.equal(badStress.ok, false);

  const good = validateCheckInInput({
    id: 'ci-1',
    timeOfDay: 'Morning',
    mood: 'Steady / Content',
    moodNote: '  Quiet jeepney ride ',
    stressLevel: 2,
    stressDriver: 'Light traffic',
    likertScores: { 1: 4, 2: 5 },
    savedAt: 'Nov 29, 2026, 8:30 AM',
  });
  assert.equal(good.ok, true);
  if (good.ok) {
    const row = mapCheckInToRow(good.data);
    assert.equal(row.time_of_day, 'Morning');
    assert.equal(row.stress_level, 2);
    assert.deepEqual(mapRowToCheckIn(row), good.data);
  }
});

test('isMissingTableError detects missing table and missing column codes cleanly', () => {
  assert.equal(isMissingTableError({ code: 'PGRST205', message: 'Not found' }), true);
  assert.equal(isMissingTableError({ code: 'PGRST204', message: 'Column not found' }), true);
  assert.equal(isMissingTableError({ code: '42P01', message: 'relation does not exist' }), true);
  assert.equal(isMissingTableError({ code: '42703', message: 'column user_id does not exist' }), true);
  assert.equal(isMissingTableError({ code: '42501', message: 'permission denied' }), false);
});
