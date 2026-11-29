import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isSafeCommunityImageUrl,
  pickRandomNotes,
  validateCommunityNoteInput,
  validateCommunityPinInput,
} from './communityValidation.ts';
import type { CommunityNote } from '../types.ts';

test('isSafeCommunityImageUrl allows safe local assets and base64 image data URIs and rejects unsafe schemes', () => {
  assert.equal(
    isSafeCommunityImageUrl('/src/assets/images/pinboard_lrt_dusk_1795973319104.jpg'),
    true
  );
  assert.equal(
    isSafeCommunityImageUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='),
    true
  );
  assert.equal(
    isSafeCommunityImageUrl('data:image/svg+xml;base64,PHN2Zz4='),
    false
  );
  assert.equal(isSafeCommunityImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeCommunityImageUrl('https://evil.example/a.jpg'), false);
});

test('validateCommunityPinInput validates photo, caption, and author defaults', () => {
  const valid = validateCommunityPinInput({
    imageUrl: 'data:image/png;base64,iVBORw0KGgo=',
    caption: 'Rainy ride home past Taft',
    authorLabel: '',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.authorLabel, 'Commuter');
    assert.equal(valid.data.caption, 'Rainy ride home past Taft');
  }

  const missingCaption = validateCommunityPinInput({
    imageUrl: 'data:image/png;base64,iVBORw0KGgo=',
    caption: '   ',
  });
  assert.equal(missingCaption.ok, false);
});

test('validateCommunityNoteInput wraps quotes and formats author cleanly', () => {
  const res = validateCommunityNoteInput({
    quote: 'Rest well tonight, you earned it.',
    author: 'UST Commuter',
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.data.quote, '“Rest well tonight, you earned it.”');
    assert.equal(res.data.author, '— UST Commuter');
  }
});

test('pickRandomNotes returns requested count and ensures newly submitted note appears when requested', () => {
  const pool: CommunityNote[] = Array.from({ length: 10 }, (_, idx) => ({
    id: `n-${idx}`,
    quote: `“Note ${idx}”`,
    author: '— Commuter',
    variant: 'card',
    tilt: 'left',
  }));

  const picked = pickRandomNotes(pool, 6, 'n-9');
  assert.equal(picked.length, 6);
  assert.equal(
    picked.some((item) => item.id === 'n-9'),
    true
  );
});
