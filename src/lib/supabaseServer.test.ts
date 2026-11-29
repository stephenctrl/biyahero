import test from 'node:test';
import assert from 'node:assert/strict';
import { getSupabaseEnv } from './supabaseServer.ts';

test('getSupabaseEnv defaults to SUPABASE_ANON_KEY when both anon and service role keys exist', () => {
  const prevUrl = process.env.SUPABASE_URL;
  const prevAnon = process.env.SUPABASE_ANON_KEY;
  const prevService = process.env.SUPABASE_SERVICE_ROLE_KEY;

  try {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'anon-key-value';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key-value';

    const env = getSupabaseEnv();
    assert.deepEqual(env, {
      url: 'https://example.supabase.co',
      key: 'anon-key-value',
    });
  } finally {
    if (prevUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevUrl;

    if (prevAnon === undefined) delete process.env.SUPABASE_ANON_KEY;
    else process.env.SUPABASE_ANON_KEY = prevAnon;

    if (prevService === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevService;
  }
});
