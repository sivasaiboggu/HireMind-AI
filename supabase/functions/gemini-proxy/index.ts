// Authenticated Gemini proxy for HireMind.
//
// The browser never sees the provider key: signed-in users call this function
// with their Supabase access token, the function verifies it, then forwards
// the request to Google's Gemini API with the server-side GEMINI_API_KEY.
//
// Abuse and cost controls:
//   - only POST, only allowlisted model and action pairs
//   - request body capped at 1 MB
//   - maxOutputTokens clamped to MAX_OUTPUT_TOKENS so a caller cannot request
//     unbounded generation
//   - best-effort per-user rate limit (per function instance; a durable
//     counter can replace it later without changing callers)
//
// Required secrets (Supabase function environment):
//   GEMINI_API_KEY            server-only Google AI key
//   SUPABASE_URL              injected automatically by Supabase
//   SUPABASE_ANON_KEY         injected automatically by Supabase

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const GOOGLE_BASE = 'https://generativelanguage.googleapis.com';
const ALLOWED_ACTIONS = new Map([
  ['gemini-3.8-flash', 'generateContent'],
  ['text-embedding-004', 'embedContent'],
]);
const MAX_BODY_BYTES = 1_000_000;
const MAX_OUTPUT_TOKENS = 8192;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX = 30;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, x-client-info, x-goog-api-client, x-goog-api-key',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function json(payload: unknown, status: number): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

/**
 * Read the request body as text, stopping as soon as it exceeds `limit`
 * bytes. Returns the decoded text, or null when the cap is exceeded — the
 * reader is cancelled so the socket stops feeding the isolate. An empty
 * body reads as ''.
 */
async function readCappedBody(req: Request, limit: number): Promise<string | null> {
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

// Best-effort per-instance limiter: user id -> recent request timestamps.
const recentRequests = new Map<string, number[]>();

function rateLimited(userId: string, now: number): boolean {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  // Opportunistic sweep so user ids that never return do not accumulate
  // forever in this per-instance map.
  if (recentRequests.size > 10000) {
    for (const [id, times] of recentRequests) {
      if (times.every((t) => t <= windowStart)) recentRequests.delete(id);
    }
  }
  const hits = (recentRequests.get(userId) || []).filter((t) => t > windowStart);
  if (hits.length >= RATE_LIMIT_MAX) {
    recentRequests.set(userId, hits);
    return true;
  }
  hits.push(now);
  recentRequests.set(userId, hits);
  return false;
}

type VerifyUser = (token: string) => Promise<string | null>;
type UpstreamFetch = (url: string, init: RequestInit) => Promise<Response>;

interface ProxyDeps {
  verifyUser: VerifyUser;
  upstream: UpstreamFetch;
  env: (name: string) => string | undefined;
  now: () => number;
}

async function defaultVerifyUser(token: string): Promise<string | null> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (!supabaseUrl || !anonKey) return null;
  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } }
  });
  const { data: { user }, error } = await authClient.auth.getUser();
  return error || !user ? null : user.id;
}

const liveDeps: ProxyDeps = {
  verifyUser: defaultVerifyUser,
  upstream: (url, init) => fetch(url, init),
  env: (name) => Deno.env.get(name),
  now: () => Date.now()
};

export async function handler(req: Request, deps: ProxyDeps = liveDeps): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return json({ error: 'Sign in to use AI features.' }, 401);

  if (!deps.env('SUPABASE_URL') || !deps.env('SUPABASE_ANON_KEY')) {
    return json({ error: 'Authentication is not configured on the server.' }, 503);
  }
  const geminiKey = deps.env('GEMINI_API_KEY') || '';
  if (!geminiKey) return json({ error: 'AI is not configured on the server yet.' }, 503);

  const userId = await deps.verifyUser(token);
  if (!userId) return json({ error: 'Sign in again to use AI features.' }, 401);

  if (rateLimited(userId, deps.now())) {
    return json({ error: 'Too many AI requests. Try again later.' }, 429);
  }

  const url = new URL(req.url);
  const match = url.pathname.match(/\/v1beta\/models\/([a-z0-9.\-]+):(generateContent|embedContent)$/);
  if (!match || ALLOWED_ACTIONS.get(match[1]) !== match[2]) {
    return json({ error: 'This model or action is not supported.' }, 400);
  }

  // Reject oversized bodies before reading them into memory, and measure
  // bytes rather than UTF-16 code units so multi-byte text cannot slip
  // past the cap (a 1 MB string of astral characters is ~2 MB of UTF-8).
  const contentLength = Number(req.headers.get('Content-Length') || '');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return json({ error: 'Request too large.' }, 413);
  }
  // Read the body through the stream with an early abort instead of
  // req.text(): a chunked request with no Content-Length used to be read
  // fully into memory before the byte check ran, so an unbounded body
  // could exhaust the isolate before it was ever rejected.
  const body = await readCappedBody(req, MAX_BODY_BYTES);
  if (body === null) {
    return json({ error: 'Request too large.' }, 413);
  }

  // Clamp generation length so one request cannot spend unbounded tokens.
  let outbound = body;
  try {
    const parsed = JSON.parse(body);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return json({ error: 'Request body must be a JSON object.' }, 400);
    }
    if (match[2] === 'generateContent') {
      parsed.generationConfig = parsed.generationConfig || {};
      if (
        typeof parsed.generationConfig.maxOutputTokens !== 'number' ||
        parsed.generationConfig.maxOutputTokens > MAX_OUTPUT_TOKENS
      ) {
        parsed.generationConfig.maxOutputTokens = MAX_OUTPUT_TOKENS;
      }
      outbound = JSON.stringify(parsed);
    }
  } catch {
    return json({ error: 'Request body must be valid JSON.' }, 400);
  }

  let upstreamResp: Response;
  try {
    upstreamResp = await deps.upstream(
      `${GOOGLE_BASE}/v1beta/models/${match[1]}:${match[2]}?key=${geminiKey}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: outbound }
    );
  } catch {
    return json({ error: 'The AI provider could not be reached.' }, 502);
  }

  const text = await upstreamResp.text();
  return new Response(text, {
    status: upstreamResp.status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' }
  });
}

if (import.meta.main) {
  serve((req) => handler(req));
}
