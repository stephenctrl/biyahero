import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractBearerToken,
  hashPassword,
  signSessionToken,
  validateCredentials,
  verifyPassword,
  verifySessionToken,
} from './authUtils.ts';

test('hashPassword and verifyPassword validate matching passwords and reject wrong ones', () => {
  const hash = hashPassword('commute-safe-2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('commute-safe-2026', hash), true);
  assert.equal(verifyPassword('wrong-password', hash), false);
});

test('validateCredentials enforces username and password constraints', () => {
  const badUser = validateCredentials({ username: 'a b', password: 'password123' });
  assert.equal(badUser.ok, false);

  const shortPass = validateCredentials({ username: 'student_01', password: '123' });
  assert.equal(shortPass.ok, false);

  const valid = validateCredentials({
    username: ' Student.07 ',
    password: 'my-secret-password',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.username, 'Student.07');
    assert.equal(valid.normalizedUsername, 'student.07');
  }
});

test('signSessionToken and verifySessionToken round-trip and reject tampering', () => {
  const token = signSessionToken({ userId: 'usr_123', username: 'student.07' });
  const verified = verifySessionToken(token);
  assert.deepEqual(
    verified ? { userId: verified.userId, username: verified.username } : null,
    { userId: 'usr_123', username: 'student.07' }
  );

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifySessionToken(tampered), null);
});

test('extractBearerToken parses Bearer Authorization header cleanly', () => {
  assert.equal(extractBearerToken('Bearer abc.123'), 'abc.123');
  assert.equal(extractBearerToken('bearer abc.123'), 'abc.123');
  assert.equal(extractBearerToken('Basic abc'), null);
  assert.equal(extractBearerToken(undefined), null);
});

test('verifySessionToken works across isolated globals when Supabase env is shared', () => {
  const prevSecret = process.env.SESSION_SECRET;
  const prevUrl = process.env.SUPABASE_URL;
  const prevKey = process.env.SUPABASE_ANON_KEY;

  delete process.env.SESSION_SECRET;
  process.env.SUPABASE_URL = 'https://example-project.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'anon-key-fixture-123456';

  try {
    const token = signSessionToken({ userId: 'usr_cross', username: 'commuter01' });
    // Simulate a separate serverless container with cleared globalThis secret
    (globalThis as { _ephemeralSessionSecret?: string })._ephemeralSessionSecret =
      'different-container-random-secret';
    const verified = verifySessionToken(token);
    assert.deepEqual(
      verified ? { userId: verified.userId, username: verified.username } : null,
      { userId: 'usr_cross', username: 'commuter01' }
    );
  } finally {
    if (prevSecret !== undefined) process.env.SESSION_SECRET = prevSecret;
    else delete process.env.SESSION_SECRET;
    if (prevUrl !== undefined) process.env.SUPABASE_URL = prevUrl;
    else delete process.env.SUPABASE_URL;
    if (prevKey !== undefined) process.env.SUPABASE_ANON_KEY = prevKey;
    else delete process.env.SUPABASE_ANON_KEY;
  }
});
