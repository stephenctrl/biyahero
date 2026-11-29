import type { CommunityNote, CommunityPin } from '../types.ts';
import type { ValidationResult } from './journalValidation.ts';

export interface CommunityPinRow {
  id: string;
  image_url: string;
  caption: string;
  author_label: string;
  created_at?: string;
}

export interface CommunityNoteRow {
  id: string;
  quote: string;
  author: string;
  variant: string;
  tilt: string;
  created_at?: string;
}

const SAFE_ASSET_IMAGE_REGEX = /^\/src\/assets\/images\/[a-z0-9_.-]+\.(jpg|jpeg|png|webp)$/i;
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_IMAGE_LENGTH = 700_000;

export function isSafeCommunityImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (SAFE_ASSET_IMAGE_REGEX.test(trimmed)) return true;
  if (trimmed.length <= MAX_DATA_IMAGE_LENGTH && SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return true;
  }
  return false;
}

export function validateCommunityPinInput(
  raw: unknown
): ValidationResult<CommunityPin> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = raw as Record<string, unknown>;
  const imageUrl =
    typeof record.imageUrl === 'string' ? record.imageUrl.trim() : '';
  if (!imageUrl || !isSafeCommunityImageUrl(imageUrl)) {
    return {
      ok: false,
      error: 'Please upload a valid JPEG, PNG, or WebP photo (max ~500 KB).',
    };
  }

  const caption =
    typeof record.caption === 'string' ? record.caption.trim() : '';
  if (!caption) {
    return {
      ok: false,
      error: 'Please add a short caption for your photo.',
    };
  }
  if (caption.length > 140) {
    return {
      ok: false,
      error: 'Caption must be 140 characters or fewer.',
    };
  }

  const authorRaw =
    typeof record.authorLabel === 'string' ? record.authorLabel.trim() : '';
  const authorLabel = authorRaw ? authorRaw.slice(0, 40) : 'Commuter';

  const id =
    typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id.trim().slice(0, 80)
      : `pin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const createdAt = new Date().toISOString();

  return {
    ok: true,
    data: {
      id,
      imageUrl,
      caption,
      authorLabel,
      createdAt,
    },
  };
}

export function validateCommunityNoteInput(
  raw: unknown
): ValidationResult<CommunityNote> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = raw as Record<string, unknown>;
  const quoteRaw = typeof record.quote === 'string' ? record.quote.trim() : '';
  if (quoteRaw.length < 3) {
    return {
      ok: false,
      error: 'Please write at least a short comforting line (3+ characters).',
    };
  }
  if (quoteRaw.length > 240) {
    return {
      ok: false,
      error: 'Note must be 240 characters or fewer.',
    };
  }

  const normalizedQuote =
    quoteRaw.startsWith('“') || quoteRaw.startsWith('"')
      ? quoteRaw
      : `“${quoteRaw}”`;

  const authorRaw =
    typeof record.author === 'string' ? record.author.trim().slice(0, 48) : '';
  const author = authorRaw
    ? authorRaw.startsWith('—')
      ? authorRaw
      : `— ${authorRaw}`
    : '— Fellow Commuter';

  const variants: ReadonlyArray<CommunityNote['variant']> = [
    'sky',
    'surface',
    'card',
  ];
  const variant: CommunityNote['variant'] =
    typeof record.variant === 'string' &&
    variants.includes(record.variant as CommunityNote['variant'])
      ? (record.variant as CommunityNote['variant'])
      : variants[Math.floor(Math.random() * variants.length)];

  const tilt: CommunityNote['tilt'] =
    record.tilt === 'left' || record.tilt === 'right'
      ? record.tilt
      : Math.random() < 0.5
      ? 'left'
      : 'right';

  const id =
    typeof record.id === 'string' && record.id.trim().length > 0
      ? record.id.trim().slice(0, 80)
      : `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    ok: true,
    data: {
      id,
      quote: normalizedQuote,
      author,
      variant,
      tilt,
      createdAt: new Date().toISOString(),
    },
  };
}

export function mapPinToRow(pin: CommunityPin): CommunityPinRow {
  return {
    id: pin.id,
    image_url: pin.imageUrl,
    caption: pin.caption,
    author_label: pin.authorLabel,
  };
}

export function mapRowToPin(row: CommunityPinRow): CommunityPin {
  return {
    id: row.id,
    imageUrl: row.image_url,
    caption: row.caption,
    authorLabel: row.author_label || 'Commuter',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export function mapNoteToRow(note: CommunityNote): CommunityNoteRow {
  return {
    id: note.id,
    quote: note.quote,
    author: note.author,
    variant: note.variant,
    tilt: note.tilt,
  };
}

export function mapRowToNote(row: CommunityNoteRow): CommunityNote {
  const variant: CommunityNote['variant'] =
    row.variant === 'sky' || row.variant === 'surface' || row.variant === 'card'
      ? row.variant
      : 'card';
  const tilt: CommunityNote['tilt'] = row.tilt === 'right' ? 'right' : 'left';
  return {
    id: row.id,
    quote: row.quote,
    author: row.author || '— Fellow Commuter',
    variant,
    tilt,
    createdAt: row.created_at,
  };
}

export function shuffleItems<T>(items: ReadonlyArray<T>): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandomNotes(
  pool: ReadonlyArray<CommunityNote>,
  count = 6,
  ensureId?: string
): CommunityNote[] {
  if (pool.length === 0) return [];
  const shuffled = shuffleItems(pool);
  const selected = shuffled.slice(0, count);
  if (ensureId && !selected.some((item) => item.id === ensureId)) {
    const pinnedItem = pool.find((item) => item.id === ensureId);
    if (pinnedItem) {
      return [pinnedItem, ...selected.slice(0, Math.max(0, count - 1))];
    }
  }
  return selected;
}
