// Small helpers shared by claps and comments.

export const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

// Anonymous visitors are told apart by a SHA-256 of their IP address.
// The address itself is never stored or logged.
export const visitorHash = request => sha256Hex(request.headers.get('CF-Connecting-IP') || 'unknown');

export const sameOrigin = request => request.headers.get('Origin') === new URL(request.url).origin;

export const isJson = request => Boolean(request.headers.get('Content-Type')?.startsWith('application/json'));

// Reads a JSON body. The size limit is enforced on the bytes that actually
// arrive, so a chunked request cannot get around a missing Content-Length.
// Returns { value } or { problem: 'empty' | 'too-large' | 'invalid' }.
export async function readJson(request, maxBytes) {
  if (Number(request.headers.get('Content-Length')) > maxBytes) return { problem: 'too-large' };
  const reader = request.body?.getReader();
  if (!reader) return { problem: 'empty' };
  let size = 0;
  const chunks = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) { await reader.cancel(); return { problem: 'too-large' }; }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return { value: JSON.parse(new TextDecoder().decode(bytes)) }; } catch { return { problem: 'invalid' }; }
}

// The same best-effort KV counter the inquiry form uses (`inquiry-rate/<hash>`),
// with a caller-chosen key prefix. Every check must be under its limit; only
// then are all of them counted. Not a strict limiter under concurrency.
export async function rateLimited(kv, checks, ttlSeconds = 600) {
  const counts = await Promise.all(checks.map(async check => Number(await kv.get(check.key) || 0)));
  if (counts.some((count, index) => count >= checks[index].limit)) return true;
  await Promise.all(checks.map((check, index) => kv.put(check.key, String(counts[index] + 1), { expirationTtl: ttlSeconds })));
  return false;
}
