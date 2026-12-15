// Reader sign-in for comments. Three ways in, each switched on only when its
// settings are present:
//   Google    GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET
//   LinkedIn  LINKEDIN_CLIENT_ID + LINKEDIN_CLIENT_SECRET
//   Email     RESEND_API_KEY + SIGNIN_FROM_EMAIL (a six-digit code by email)
// All of them need READER_SESSION_SECRET, which signs the session cookie.
// Without it sign-in is off.
//
// Nothing here keeps a list of readers. A signed-in reader is a signed cookie
// in their own browser:
//   ha_reader = v1.<payload>.<signature>
//   payload   { p: provider, s: subject, n: display name, e: email, exp: seconds }
// Storage (KV ENGAGE), all short-lived:
//   signin-code/v1/<sha256 of email>   { hash, tries, expires }  ten minutes
//   signin-rate/...                    counters for the limits   ten minutes
// The code itself is never stored, only a keyed hash of it.
import { articlePath, resolveArticle } from './articles.js';
import { isJson, json, rateLimited, readJson, sameOrigin, sha256Hex, visitorHash } from './engage-shared.js';
import { mailReady, sendMail } from './reader-mail.js';

export const SESSION_COOKIE = 'ha_reader';
export const STATE_COOKIE = 'ha_reader_state';
export const SESSION_SECONDS = 30 * 24 * 60 * 60;
export const READER_PROVIDERS = ['google', 'linkedin', 'email'];
export const CODE_ROOT = 'signin-code/v1/';

const STATE_PATH = '/community/callback';
const STATE_SECONDS = 600;
const CODE_SECONDS = 600;
const CODE_TRIES = 5;          // wrong tries before a code is thrown away
const RATE_WINDOW = 600;       // seconds
const CODES_PER_EMAIL = 3;     // codes sent to one address per window
const CODES_PER_IP = 10;       // codes asked for from one IP address per window
const TRIES_PER_IP = 30;       // codes checked from one IP address per window
const MAX_BYTES = 2000;
const PROVIDER_TIMEOUT_MS = 8000;
const WRONG_CODE = 'That code did not work or has run out. Ask for a new one and try again.';

const OAUTH = {
  google: {
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    userinfo: 'https://openidconnect.googleapis.com/v1/userinfo',
    scope: 'openid email profile',
    id: 'GOOGLE_CLIENT_ID',
    secret: 'GOOGLE_CLIENT_SECRET',
  },
  linkedin: {
    authorize: 'https://www.linkedin.com/oauth/v2/authorization',
    token: 'https://www.linkedin.com/oauth/v2/accessToken',
    userinfo: 'https://api.linkedin.com/v2/userinfo',
    scope: 'openid profile email',
    id: 'LINKEDIN_CLIENT_ID',
    secret: 'LINKEDIN_CLIENT_SECRET',
  },
};

// ---------- settings ----------

// The secret must be long enough to be worth signing with. Anything shorter
// counts as missing, so a weak value switches sign-in off instead of on.
const sessionSecret = env => (typeof env?.READER_SESSION_SECRET === 'string' && env.READER_SESSION_SECRET.length >= 32 ? env.READER_SESSION_SECRET : '');

export const signInReady = env => Boolean(sessionSecret(env));

export function signInProviders(env) {
  const ready = signInReady(env);
  return {
    google: Boolean(ready && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    linkedin: Boolean(ready && env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
    email: Boolean(ready && env.ENGAGE && mailReady(env)),
  };
}

// ---------- signing ----------

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const toBase64Url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const toHex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');

async function hmac(secret, text) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(text)));
}

// Compares two strings without stopping at the first difference, so the time
// taken says nothing about how much of a guess was right.
export function sameText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index];
  return difference === 0;
}

// A compact signed token: v1.<payload>.<signature>, HMAC-SHA256.
// `purpose` is part of what is signed, so a sign-in state cookie can never be
// passed off as a session cookie, or the other way round.
export async function signToken(secret, purpose, payload) {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  return `v1.${body}.${toBase64Url(await hmac(secret, `${purpose}.v1.${body}`))}`;
}

// The payload of a token that is genuine and not expired, or null.
export async function verifyToken(secret, purpose, token) {
  if (!secret || typeof token !== 'string' || !token || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;
  try {
    const expected = toBase64Url(await hmac(secret, `${purpose}.v1.${parts[1]}`));
    if (!sameText(expected, parts[2])) return null;
    const payload = JSON.parse(decoder.decode(fromBase64Url(parts[1])));
    if (!payload || typeof payload !== 'object' || !Number.isFinite(payload.exp) || payload.exp <= Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

// ---------- reader details ----------

// Lower-cased address, or '' when it is not one plain address.
export function cleanEmail(value) {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@<>"',;\x00-\x1f\x7f]+@[^\s@<>"',;\x00-\x1f\x7f]+\.[^\s@<>"',;\x00-\x1f\x7f]+$/.test(email) ? email : '';
}

// A display name on one line, at most 60 characters (the comment form's limit).
export function cleanName(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).replace(/[\ud800-\udbff]$/, '').trim();
}

// ---------- cookies ----------

const cookie = (name, value, maxAge, path = '/') => `${name}=${value}; Max-Age=${maxAge}; Path=${path}; HttpOnly; Secure; SameSite=Lax`;
const clearSessionCookie = () => cookie(SESSION_COOKIE, '', 0);
const clearStateCookie = () => cookie(STATE_COOKIE, '', 0, STATE_PATH);

function readCookie(request, name) {
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const split = part.indexOf('=');
    if (split > 0 && part.slice(0, split).trim() === name) return part.slice(split + 1).trim();
  }
  return '';
}

function withCookies(response, cookies) {
  for (const value of cookies) response.headers.append('Set-Cookie', value);
  return response;
}

// The Set-Cookie value that signs a reader in for thirty days.
export async function sessionCookie(env, { provider, subject, name, email }) {
  const payload = { p: provider, s: subject, n: name, e: email, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS };
  return cookie(SESSION_COOKIE, await signToken(sessionSecret(env), 'session', payload), SESSION_SECONDS);
}

// The signed-in reader on this request, or null.
export async function readSession(request, env) {
  const payload = await verifyToken(sessionSecret(env), 'session', readCookie(request, SESSION_COOKIE));
  if (!payload) return null;
  const email = cleanEmail(payload.e);
  if (!READER_PROVIDERS.includes(payload.p) || typeof payload.s !== 'string' || !payload.s || !email) return null;
  return { provider: payload.p, subject: payload.s, name: cleanName(payload.n), email };
}

// ---------- redirects ----------

// Where a reader lands after signing in. The address always comes from the
// published article list, never from the request, so nobody can be bounced to
// another website. Anything that is not a published article goes home.
function returnPath(article, failed = false) {
  const path = articlePath(article);
  if (!path) return '/';
  return `${path}${failed ? '?signin=failed' : ''}#comments`;
}

function redirect(location, cookies = [], status = 302) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' });
  return withCookies(new Response(null, { status, headers }), cookies);
}

const callbackUrl = (request, provider) => `${new URL(request.url).origin}/community/callback/${provider}`;
const query = values => Object.entries(values).map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`).join('&');

// ---------- GET /community/session ----------

// Always 200, so the page can decide what to show.
export async function readerSession({ request, env }) {
  const providers = signInProviders(env);
  const session = await readSession(request, env);
  return json(session ? { authenticated: true, name: session.name, provider: session.provider, providers } : { authenticated: false, providers });
}

// ---------- GET /community/login ----------

export async function readerLogin({ request, env }) {
  const url = new URL(request.url);
  const article = resolveArticle(url.searchParams.get('article'));
  const provider = url.searchParams.get('provider');
  // Without a provider this is the older link: straight back to the comments.
  if (!provider) return redirect(returnPath(article), [], 303);
  if (!article) return redirect('/');
  if (!Object.hasOwn(OAUTH, provider) || !signInProviders(env)[provider]) return redirect(returnPath(article, true));
  const config = OAUTH[provider];
  const state = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  // The state and the article to return to travel in a signed cookie that
  // page scripts cannot read and that only the callback address receives.
  const saved = await signToken(sessionSecret(env), 'state', { p: provider, s: state, a: article, exp: Math.floor(Date.now() / 1000) + STATE_SECONDS });
  const target = `${config.authorize}?${query({ response_type: 'code', client_id: env[config.id], redirect_uri: callbackUrl(request, provider), scope: config.scope, state })}`;
  return redirect(target, [cookie(STATE_COOKIE, saved, STATE_SECONDS, STATE_PATH)]);
}

// ---------- GET /community/callback/google and /linkedin ----------

async function providerProfile(provider, code, request, env, fetcher) {
  const config = OAUTH[provider];
  const exchange = await fetcher(config.token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: query({ grant_type: 'authorization_code', code, redirect_uri: callbackUrl(request, provider), client_id: env[config.id], client_secret: env[config.secret] }),
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });
  if (!exchange.ok) throw new Error('code-exchange');
  const accessToken = (await exchange.json())?.access_token;
  if (typeof accessToken !== 'string' || !accessToken) throw new Error('code-exchange');
  const response = await fetcher(config.userinfo, {
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error('profile');
  const profile = await response.json();
  const subject = typeof profile?.sub === 'string' && profile.sub.length <= 255 ? profile.sub : '';
  const email = cleanEmail(profile?.email);
  // An address the provider says it has not confirmed cannot stand for a reader.
  if (!subject || !email || profile.email_verified === false || profile.email_verified === 'false') throw new Error('profile');
  const name = cleanName(profile.name) || cleanName([profile.given_name, profile.family_name].filter(part => typeof part === 'string').join(' '));
  return { provider, subject: `${provider}:${subject}`, name, email };
}

export async function readerCallback({ request, env }, fetcher = fetch) {
  const url = new URL(request.url);
  const provider = url.pathname.split('/').filter(Boolean).at(-1);
  let article = null;
  try {
    if (!Object.hasOwn(OAUTH, provider) || !signInProviders(env)[provider]) throw new Error('not-configured');
    const saved = await verifyToken(sessionSecret(env), 'state', readCookie(request, STATE_COOKIE));
    if (!saved) throw new Error('state');
    article = resolveArticle(saved.a);
    // The state that came back must be the one this browser was sent out with.
    if (saved.p !== provider || !saved.s || !sameText(url.searchParams.get('state') || '', saved.s)) throw new Error('state');
    const code = url.searchParams.get('code');
    if (!code || code.length > 2048) throw new Error('no-code');
    const reader = await providerProfile(provider, code, request, env, fetcher);
    return redirect(returnPath(article), [await sessionCookie(env, reader), clearStateCookie()]);
  } catch {
    // Whatever went wrong, the reader only ever sees their article again.
    return redirect(returnPath(article, true), [clearStateCookie()]);
  }
}

// ---------- POST /community/email/start and /verify ----------

const codeKey = emailHash => `${CODE_ROOT}${emailHash}`;
const codeHash = async (env, emailHash, code) => toHex(await hmac(sessionSecret(env), `signin-code.v1.${emailHash}.${code}`));

function sixDigits() {
  const box = new Uint32Array(1);
  // Skip the top sliver of the range so every code is equally likely.
  do crypto.getRandomValues(box); while (box[0] >= 4294000000);
  return String(box[0] % 1000000).padStart(6, '0');
}

function codeMessage(code, host, link) {
  const text = [
    `Your sign-in code for ${host} is`,
    '',
    code,
    '',
    'It works for 10 minutes and can be used once. Type it into the page where you asked for it.',
    ...(link ? ['', `Back to the article: ${link}`] : []),
    '',
    'If you did not ask for this, you can ignore this email. Nobody can sign in without the code.',
    '',
    'Hardeep Anand',
  ].join('\n');
  const html = `<div style="font:16px/1.6 Georgia,serif;color:#12212b;max-width:520px">
<p>Your sign-in code for ${host} is</p>
<p style="font:600 30px/1.2 ui-monospace,Menlo,monospace;letter-spacing:6px;margin:18px 0">${code}</p>
<p>It works for 10 minutes and can be used once. Type it into the page where you asked for it.</p>
${link ? `<p><a href="${link}">Back to the article</a></p>` : ''}
<p style="color:#5b6b76;font-size:14px">If you did not ask for this, you can ignore this email. Nobody can sign in without the code.</p>
<p>Hardeep Anand</p>
</div>`;
  return { subject: `Your sign-in code for ${host}`, text, html };
}

// Shared checks for the two email routes. Returns { input } or { response }.
async function emailRequest(request, env) {
  if (!signInProviders(env).email) return { response: json({ error: 'Email sign-in is not set up yet.', configured: false }, 503) };
  if (!sameOrigin(request)) return { response: json({ error: 'Please sign in from this website.' }, 403) };
  if (!isJson(request)) return { response: json({ error: 'Use a JSON request.' }, 415) };
  const { value: input, problem } = await readJson(request, MAX_BYTES);
  if (problem) return { response: json({ error: 'That request could not be read.' }, problem === 'too-large' ? 413 : 400) };
  return { input };
}

export async function emailStart({ request, env }, fetcher = fetch) {
  const { input, response } = await emailRequest(request, env);
  if (response) return response;
  const email = cleanEmail(input?.email);
  if (!email) return json({ error: 'Enter a valid email address.' }, 400);
  const article = resolveArticle(input?.article);
  if (!article) return json({ error: 'Article not found.' }, 404);
  if (await rateLimited(env.ENGAGE, [{ key: `signin-rate/ip/${await visitorHash(request)}`, limit: CODES_PER_IP }], RATE_WINDOW)) {
    return json({ error: 'Please wait a little before asking for another code.' }, 429);
  }
  const emailHash = await sha256Hex(email);
  // Past the per-address limit nothing more is sent, and the answer stays the
  // same, so the reply never says anything about a particular address.
  if (await rateLimited(env.ENGAGE, [{ key: `signin-rate/email/${emailHash}`, limit: CODES_PER_EMAIL }], RATE_WINDOW)) return json({ ok: true });
  const code = sixDigits();
  const record = { hash: await codeHash(env, emailHash, code), tries: 0, expires: Date.now() + CODE_SECONDS * 1000 };
  await env.ENGAGE.put(codeKey(emailHash), JSON.stringify(record), { expirationTtl: CODE_SECONDS });
  const origin = new URL(request.url);
  const sent = await sendMail(env, { to: email, ...codeMessage(code, origin.host, `${origin.origin}${articlePath(article)}#comments`) }, fetcher);
  if (!sent) {
    // The mail service is down or its settings are wrong. That is true for
    // every address alike, so it is safe to say.
    await env.ENGAGE.delete(codeKey(emailHash));
    return json({ error: 'We could not send the code just now. Please try again in a little while, or sign in another way.' }, 502);
  }
  return json({ ok: true });
}

export async function emailVerify({ request, env }) {
  const { input, response } = await emailRequest(request, env);
  if (response) return response;
  const email = cleanEmail(input?.email);
  const code = typeof input?.code === 'string' ? input.code.replace(/\s+/g, '') : '';
  if (!email || !/^\d{6}$/.test(code)) return json({ error: 'Enter the 6-digit code from the email.' }, 400);
  if (await rateLimited(env.ENGAGE, [{ key: `signin-rate/verify/${await visitorHash(request)}`, limit: TRIES_PER_IP }], RATE_WINDOW)) {
    return json({ error: 'Please wait a little before trying again.' }, 429);
  }
  const emailHash = await sha256Hex(email);
  const key = codeKey(emailHash);
  const record = await env.ENGAGE.get(key, 'json');
  const now = Date.now();
  // No code, an expired code and a wrong code all get the same answer.
  if (!record || typeof record.hash !== 'string' || !Number.isInteger(record.tries) || record.tries >= CODE_TRIES || !(record.expires > now)) {
    if (record) await env.ENGAGE.delete(key);
    return json({ error: WRONG_CODE }, 401);
  }
  if (!sameText(await codeHash(env, emailHash, code), record.hash)) {
    const tries = record.tries + 1;
    // The fifth wrong try throws the code away.
    if (tries >= CODE_TRIES) await env.ENGAGE.delete(key);
    else await env.ENGAGE.put(key, JSON.stringify({ ...record, tries }), { expirationTtl: Math.max(60, Math.ceil((record.expires - now) / 1000)) });
    return json({ error: WRONG_CODE }, 401);
  }
  await env.ENGAGE.delete(key);   // a code works once
  const name = cleanName(input?.name);
  return withCookies(json({ ok: true, name }), [await sessionCookie(env, { provider: 'email', subject: `email:${emailHash}`, name, email })]);
}

// ---------- POST /community/signout ----------

export async function readerSignOut({ request }) {
  if (!sameOrigin(request)) return json({ error: 'Please sign out from this website.' }, 403);
  return withCookies(json({ ok: true }), [clearSessionCookie()]);
}
