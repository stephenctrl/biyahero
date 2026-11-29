import crypto from 'node:crypto';
import { hashPassword, normalizeUsername, verifyPassword } from './authUtils.ts';
import { isMissingTableError } from './journalValidation.ts';
import { getSupabaseServerClient } from './supabaseServer.ts';

export interface StoredUserRecord {
  id: string;
  username: string;
  password_hash: string;
}

declare global {
  var _memoryUsersByUsername: Map<string, StoredUserRecord> | undefined;
}

function getMemoryUsers(): Map<string, StoredUserRecord> {
  if (!globalThis._memoryUsersByUsername) {
    globalThis._memoryUsersByUsername = new Map();
  }
  return globalThis._memoryUsersByUsername;
}

export async function registerUserAccount(params: {
  username: string;
  password: string;
}): Promise<
  | { ok: true; user: { userId: string; username: string }; storageMode: 'supabase' | 'memory' }
  | { ok: false; status: number; error: string }
> {
  const normalized = normalizeUsername(params.username);
  const passwordHash = hashPassword(params.password);
  const userId = `usr_${crypto.randomUUID()}`;

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data: existing, error: lookupError } = await supabase
      .from('app_users')
      .select('id, username')
      .eq('username', normalized)
      .maybeSingle();

    if (lookupError) {
      if (!isMissingTableError(lookupError)) {
        console.error('Supabase user lookup error:', lookupError);
        return {
          ok: false,
          status: 500,
          error: 'Unable to check account availability right now.',
        };
      }
    } else {
      if (existing) {
        return {
          ok: false,
          status: 409,
          error: 'That username is already taken.',
        };
      }

      const { data: inserted, error: insertError } = await supabase
        .from('app_users')
        .insert({
          id: userId,
          username: normalized,
          password_hash: passwordHash,
        })
        .select('id, username')
        .single();

      if (insertError) {
        if (insertError.code === '23505') {
          return {
            ok: false,
            status: 409,
            error: 'That username is already taken.',
          };
        }
        if (!isMissingTableError(insertError)) {
          console.error('Supabase user insert error:', insertError);
          return {
            ok: false,
            status: 500,
            error: 'Unable to create your account right now.',
          };
        }
      } else if (inserted) {
        return {
          ok: true,
          user: { userId: inserted.id, username: inserted.username },
          storageMode: 'supabase',
        };
      }
    }
  }

  const mem = getMemoryUsers();
  if (mem.has(normalized)) {
    return {
      ok: false,
      status: 409,
      error: 'That username is already taken.',
    };
  }

  mem.set(normalized, {
    id: userId,
    username: normalized,
    password_hash: passwordHash,
  });

  return {
    ok: true,
    user: { userId, username: normalized },
    storageMode: 'memory',
  };
}

export async function authenticateUserAccount(params: {
  username: string;
  password: string;
}): Promise<
  | { ok: true; user: { userId: string; username: string }; storageMode: 'supabase' | 'memory' }
  | { ok: false; status: number; error: string }
> {
  const normalized = normalizeUsername(params.username);

  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('app_users')
      .select('id, username, password_hash')
      .eq('username', normalized)
      .maybeSingle();

    if (error) {
      if (!isMissingTableError(error)) {
        console.error('Supabase login lookup error:', error);
        return {
          ok: false,
          status: 500,
          error: 'Unable to sign in right now.',
        };
      }
    } else {
      if (!data || !verifyPassword(params.password, data.password_hash)) {
        return {
          ok: false,
          status: 401,
          error: 'Invalid username or password.',
        };
      }

      return {
        ok: true,
        user: { userId: data.id, username: data.username },
        storageMode: 'supabase',
      };
    }
  }

  const memUser = getMemoryUsers().get(normalized);
  if (!memUser || !verifyPassword(params.password, memUser.password_hash)) {
    return {
      ok: false,
      status: 401,
      error: 'Invalid username or password.',
    };
  }

  return {
    ok: true,
    user: { userId: memUser.id, username: memUser.username },
    storageMode: 'memory',
  };
}
