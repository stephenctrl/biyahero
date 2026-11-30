import crypto from 'node:crypto';

export interface AuthSessionPayload {
  userId: string;
  username: string;
  exp: number;
}

export interface CredentialsValidationResult {
  ok: true;
  username: string;
  normalizedUsername: string;
  password: string;
}

export interface CredentialsValidationError {
  ok: false;
  error: string;
}

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

declare global {
  var _ephemeralSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).trim();

  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (supabaseUrl || supabaseKey) {
    return crypto
      .createHmac('sha256', 'biyahero-rest-stop-session-signing-key-v1')
      .update(`${supabaseUrl}:${supabaseKey}`)
      .digest('hex');
  }

  if (!globalThis._ephemeralSessionSecret) {
    globalThis._ephemeralSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis._ephemeralSessionSecret;
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function validateCredentials(
  raw: unknown
): CredentialsValidationResult | CredentialsValidationError {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const record = raw as Record<string, unknown>;
  const rawUsername = typeof record.username === 'string' ? record.username.trim() : '';
  const password = typeof record.password === 'string' ? record.password : '';

  if (rawUsername.length < 3 || rawUsername.length > 32) {
    return {
      ok: false,
      error: 'Username must be between 3 and 32 characters.',
    };
  }

  if (!/^[a-zA-Z0-9_.-]+$/.test(rawUsername)) {
    return {
      ok: false,
      error:
        'Username can only contain letters, numbers, underscores, periods, or hyphens.',
    };
  }

  if (password.length < 6 || password.length > 128) {
    return {
      ok: false,
      error: 'Password must be between 6 and 128 characters.',
    };
  }

  return {
    ok: true,
    username: rawUsername,
    normalizedUsername: normalizeUsername(rawUsername),
    password,
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const keyBuffer = Buffer.from(keyHex, 'hex');
    const derivedBuffer = crypto.scryptSync(password, salt, 64);
    if (keyBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
  } catch {
    return false;
  }
}

export function signSessionToken(user: {
  userId: string;
  username: string;
}): string {
  const payload: AuthSessionPayload = {
    userId: user.userId,
    username: user.username,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string): AuthSessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encodedPayload)
      .digest('base64url');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<AuthSessionPayload>;

    if (
      typeof decoded.userId !== 'string' ||
      !decoded.userId ||
      typeof decoded.username !== 'string' ||
      !decoded.username ||
      typeof decoded.exp !== 'number'
    ) {
      return null;
    }

    if (decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      userId: decoded.userId,
      username: decoded.username,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

export function extractBearerToken(
  authHeader: string | string[] | undefined
): string | null {
  const value = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (!value || typeof value !== 'string') return null;
  const match = value.trim().match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  return token || null;
}
