// Reader sign-in for comments: Google, LinkedIn and a six-digit code by email.
// Google, LinkedIn and the mail service are played by fakeNetwork; nothing here
// leaves the machine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SESSION_COOKIE, SESSION_SECONDS, STATE_COOKIE,
  emailStart, emailVerify, readSession, readerCallback, readerLogin, readerSession, readerSignOut, sessionCookie, signInProviders, signToken, verifyToken,
} from '../src/server/reader-auth.js';
import { listComments, postComment, readerIdentity } from '../src/server/comments.js';
import { engagementAdminRequest } from '../src/server/engagement-admin.js';
import { sha256Hex } from '../src/server/engage-shared.js';
import { onRequest as gate } from '../functions/_middleware.js';
import { READER_AUDIENCE, READER_SECRET, accessToken, cookieFrom, fakeBucket, fakeKV, fakeNetwork, readerCookie, signInSettings } from './engagement-fakes.mjs';

const site = 'https://hardeepanand.com';
const article = 'vital-signs';
const articleComments = '/writing/vital-signs/#comments';
const articleFailed = '/writing/vital-signs/?signin=failed#comments';
const allOn = { google: true, linkedin: true, email: true };
const allOff = { google: false, linkedin: false, email: false };
const PROVIDERS = {
  google: { authorize: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', userinfo: 'https://openidconnect.googleapis.com/v1/userinfo', scope: 'openid email profile', id: 'GOOGLE_CLIENT_ID', secret: 'GOOGLE_CLIENT_SECRET' },
  linkedin: { authorize: 'https://www.linkedin.com/oauth/v2/authorization', token: 'https://www.linkedin.com/oauth/v2/accessToken', userinfo: 'https://api.linkedin.com/v2/userinfo', scope: 'openid profile email', id: 'LINKEDIN_CLIENT_ID', secret: 'LINKEDIN_CLIENT_SECRET' },
};
const SESSION_SHAPE = new RegExp(`^${SESSION_COOKIE}=v1\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+; Max-Age=${SESSION_SECONDS}; Path=/; HttpOnly; Secure; SameSite=Lax$`);

function setup(overrides = {}) {
  const kv = fakeKV();
  const bucket = fakeBucket();
  return { kv, bucket, env: { ...signInSettings(), ENGAGE: kv, IDEAS: bucket, IDEAS_OWNER_EMAIL: 'owner@example.com', ...overrides } };
}
const get = (path, headers = {}) => new Request(`${site}${path}`, { headers });
const post = (path, body, { origin = site, ip = '203.0.113.10', cookie = '', type = 'application/json' } = {}) => new Request(`${site}${path}`, {
  method: 'POST',
  headers: { ...(origin ? { Origin: origin } : {}), 'Content-Type': type, 'CF-Connecting-IP': ip, ...(cookie ? { Cookie: cookie } : {}) },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});
const session = async (env, cookie = '') => {
  const response = await readerSession({ request: get('/community/session', cookie ? { Cookie: cookie } : {}), env });
  assert.equal(response.status, 200, 'the session route always answers 200');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  return response.json();
};
// Changes one character, so the text is the same length but no longer the same.
const nudge = text => `${text[0] === 'A' ? 'B' : 'A'}${text.slice(1)}`;

// Starts a provider sign-in the way a reader's browser would.
async function begin(env, provider, slug = article) {
  const response = await readerLogin({ request: get(`/community/login?provider=${provider}&article=${slug}`), env });
  assert.equal(response.status, 302);
  return { state: new URL(response.headers.get('Location')).searchParams.get('state'), cookie: cookieFrom(response, STATE_COOKIE) };
}
// The provider sending the reader back.
const comeBack = (env, provider, { state, cookie, network = fakeNetwork(), query = 'code=one-time-code' }) => readerCallback({
  request: get(`/community/callback/${provider}?${query}&state=${encodeURIComponent(state)}`, cookie ? { Cookie: cookie } : {}),
  env,
}, network.fetcher);

const start = (env, network, email, options = {}) => emailStart({ request: post('/community/email/start', { email, article }, options), env }, network.fetcher);
const verify = (env, email, code, options = {}, name) => emailVerify({ request: post('/community/email/verify', { email, code, ...(name === undefined ? {} : { name }) }, options), env });
const otherCode = code => (code === '000000' ? '000001' : '000000');

const comment = (env, cookie, { name = 'Reader', body = 'A thoughtful note.', origin = site, ip = '203.0.113.10', headers = {} } = {}) => {
  const request = post('/community/comments', { article, ...(name === null ? {} : { name }), body }, { origin, ip, cookie });
  for (const [key, value] of Object.entries(headers)) request.headers.set(key, value);
  return postComment({ request, env });
};
const owner = async () => true;
const adminGet = env => engagementAdminRequest({ request: get('/api/admin/engagement'), env }, owner);
const moderate = (env, action, id) => engagementAdminRequest({ request: post('/api/admin/engagement', { action, article, id }), env }, owner);

// ---------- session tokens ----------

test('a session token is accepted only when it is genuine, signed with this site\'s secret and not expired', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 15, 12) });
  const { env } = setup();
  const header = await sessionCookie(env, { provider: 'google', subject: 'google:108', name: 'Asha Rao', email: 'asha@example.com' });
  assert.match(header, SESSION_SHAPE);
  assert.equal(SESSION_SECONDS, 30 * 24 * 60 * 60);
  const pair = header.split(';')[0];
  const read = (cookie, settings = env) => readSession(get('/community/session', { Cookie: cookie }), settings);
  const reader = { provider: 'google', subject: 'google:108', name: 'Asha Rao', email: 'asha@example.com' };
  assert.deepEqual(await read(pair), reader);
  assert.deepEqual(await read(`theme=dark; ${pair}; other=1`), reader, 'found among other cookies');

  // Tampering. The payload is readable by design; changing it must break the signature.
  const [version, body, signature] = pair.slice(SESSION_COOKIE.length + 1).split('.');
  const claims = JSON.parse(Buffer.from(body, 'base64url'));
  assert.deepEqual(Object.keys(claims).sort(), ['e', 'exp', 'n', 'p', 's']);
  const rewrite = change => Buffer.from(JSON.stringify({ ...claims, ...change })).toString('base64url');
  const forgeries = {
    'another reader\'s email': `${version}.${rewrite({ e: 'owner@example.com' })}.${signature}`,
    'another name': `${version}.${rewrite({ n: 'Hardeep Anand' })}.${signature}`,
    'a later expiry': `${version}.${rewrite({ exp: claims.exp + 86400 })}.${signature}`,
    'a changed signature': `${version}.${body}.${nudge(signature)}`,
    'a shortened signature': `${version}.${body}.${signature.slice(0, -1)}`,
    'no signature': `${version}.${body}.`,
    'two parts': `${version}.${body}`,
    'another version': `v2.${body}.${signature}`,
    'an unsigned payload': `${version}.${rewrite({})}.${Buffer.from('none').toString('base64url')}`,
    'nonsense': 'not-a-token',
    'nothing': '',
  };
  for (const [what, token] of Object.entries(forgeries)) assert.equal(await read(`${SESSION_COOKIE}=${token}`), null, `${what} must not sign anyone in`);

  // The right token under another secret, a short secret or no secret is worthless.
  assert.equal(await read(pair, { ...env, READER_SESSION_SECRET: `${READER_SECRET}x` }), null);
  assert.equal(await read(pair, { ...env, READER_SESSION_SECRET: 'short' }), null);
  assert.equal(await read(pair, { ...env, READER_SESSION_SECRET: undefined }), null);

  // A token signed for another purpose (the sign-in state cookie) is not a session.
  const stateToken = await signToken(READER_SECRET, 'state', claims);
  assert.ok(await verifyToken(READER_SECRET, 'state', stateToken));
  assert.equal(await verifyToken(READER_SECRET, 'session', stateToken), null);
  assert.equal(await read(`${SESSION_COOKIE}=${stateToken}`), null);

  // Thirty days, to the second.
  t.mock.timers.tick((SESSION_SECONDS - 1) * 1000);
  assert.deepEqual(await read(pair), reader);
  t.mock.timers.tick(1000);
  assert.equal(await read(pair), null, 'expired');
});

// ---------- which ways to sign in are on ----------

test('the session route always answers 200 and its provider flags follow the settings', async () => {
  const all = signInSettings();
  const kv = fakeKV();
  const { READER_SESSION_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, RESEND_API_KEY, SIGNIN_FROM_EMAIL } = all;
  assert.deepEqual(await session({ ...all, ENGAGE: kv }), { authenticated: false, providers: allOn });
  assert.deepEqual(await session({}), { authenticated: false, providers: allOff });

  // Each way on its own.
  assert.deepEqual((await session({ READER_SESSION_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET })).providers, { ...allOff, google: true });
  assert.deepEqual((await session({ READER_SESSION_SECRET, LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET })).providers, { ...allOff, linkedin: true });
  assert.deepEqual((await session({ READER_SESSION_SECRET, RESEND_API_KEY, SIGNIN_FROM_EMAIL, ENGAGE: kv })).providers, { ...allOff, email: true });

  // Half a pair of settings switches nothing on.
  assert.deepEqual((await session({ READER_SESSION_SECRET, GOOGLE_CLIENT_ID, LINKEDIN_CLIENT_SECRET, RESEND_API_KEY, ENGAGE: kv })).providers, allOff);
  assert.deepEqual((await session({ READER_SESSION_SECRET, RESEND_API_KEY, SIGNIN_FROM_EMAIL })).providers, allOff, 'email codes need storage');
  assert.deepEqual((await session({ READER_SESSION_SECRET, RESEND_API_KEY, SIGNIN_FROM_EMAIL: 'not an address', ENGAGE: kv })).providers, allOff);

  // Without the session secret, or with one too short to trust, sign-in is off altogether.
  assert.deepEqual((await session({ ...all, ENGAGE: kv, READER_SESSION_SECRET: undefined })).providers, allOff);
  assert.deepEqual((await session({ ...all, ENGAGE: kv, READER_SESSION_SECRET: 'x'.repeat(31) })).providers, allOff);
  assert.deepEqual(signInProviders({ ...all, ENGAGE: kv, READER_SESSION_SECRET: 'x'.repeat(32) }), allOn);

  // Signed in: the name and the way in, never the email.
  const env = { ...all, ENGAGE: kv };
  const cookie = await readerCookie(env, { provider: 'linkedin', name: 'Asha Rao', email: 'asha@example.com' });
  const signedIn = await readerSession({ request: get('/community/session', { Cookie: cookie }), env });
  const text = await signedIn.text();
  assert.deepEqual(JSON.parse(text), { authenticated: true, name: 'Asha Rao', provider: 'linkedin', providers: allOn });
  assert(!text.includes('asha@example.com'));
  // A reader stays signed in even if that provider is later switched off.
  assert.deepEqual(await session({ READER_SESSION_SECRET }, cookie), { authenticated: true, name: 'Asha Rao', provider: 'linkedin', providers: allOff });
});

// ---------- Google and LinkedIn ----------

test('login sends the reader to the chosen provider with a random state kept in a signed HttpOnly cookie', async () => {
  const { env } = setup();
  const states = new Set();
  for (const [provider, expected] of Object.entries(PROVIDERS)) {
    const response = await readerLogin({ request: get(`/community/login?provider=${provider}&article=${article}`), env });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    const location = response.headers.get('Location');
    const target = new URL(location);
    assert.equal(`${target.origin}${target.pathname}`, expected.authorize);
    assert.equal(target.searchParams.get('response_type'), 'code');
    assert.equal(target.searchParams.get('client_id'), env[expected.id]);
    assert.equal(target.searchParams.get('redirect_uri'), `${site}/community/callback/${provider}`);
    assert.equal(target.searchParams.get('scope'), expected.scope);
    assert(location.includes(`scope=${expected.scope.replaceAll(' ', '%20')}`));
    const state = target.searchParams.get('state');
    assert.match(state, /^[A-Za-z0-9_-]{43}$/, '32 random bytes');
    states.add(state);
    assert(!location.includes(env[expected.secret]), 'the client secret never travels through the browser');

    const cookies = response.headers.getSetCookie();
    assert.equal(cookies.length, 1);
    assert.match(cookies[0], new RegExp(`^${STATE_COOKIE}=v1\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+; Max-Age=600; Path=/community/callback; HttpOnly; Secure; SameSite=Lax$`));
    const saved = await verifyToken(READER_SECRET, 'state', cookieFrom(response, STATE_COOKIE).slice(STATE_COOKIE.length + 1));
    assert.equal(saved.s, state);
    assert.equal(saved.p, provider);
    assert.equal(saved.a, article);
  }
  states.add((await begin(env, 'google')).state);
  assert.equal(states.size, 3, 'a new state every time');

  // Without a provider the older link still works: straight back to the comments.
  const plain = await readerLogin({ request: get('/community/login?article=adapt-dont-pivot'), env });
  assert.equal(plain.status, 303);
  assert.equal(plain.headers.get('Location'), '/climb/adapt-dont-pivot/#comments');
  assert.equal(plain.headers.getSetCookie().length, 0);

  // A provider that is not switched on, or not a provider at all, goes back to the article.
  const { GOOGLE_CLIENT_SECRET, ...withoutGoogle } = env;
  for (const [settings, provider] of [[withoutGoogle, 'google'], [env, 'email'], [env, 'facebook'], [env, 'constructor'], [{ ...env, READER_SESSION_SECRET: '' }, 'linkedin']]) {
    const response = await readerLogin({ request: get(`/community/login?provider=${provider}&article=${article}`), env: settings });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('Location'), articleFailed);
    assert.equal(response.headers.getSetCookie().length, 0);
  }
});

test('a callback whose state does not match the signed cookie is rejected before the provider is contacted', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 15, 12) });
  const { env } = setup();
  const network = fakeNetwork();
  const mine = await begin(env, 'google');
  const someoneElse = await begin(env, 'google');
  const stateValue = mine.cookie.slice(STATE_COOKIE.length + 1);
  const rejected = async (attempt, location, provider = 'google') => {
    const response = await comeBack(env, provider, { ...attempt, network });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('Location'), location);
    assert.equal(cookieFrom(response, SESSION_COOKIE), '', 'no session');
    assert(response.headers.getSetCookie().some(value => value.startsWith(`${STATE_COOKIE}=; Max-Age=0;`)), 'the used state cookie is cleared');
  };

  // The cookie is genuine, so the reader goes back to their article with the failure flag.
  await rejected({ state: someoneElse.state, cookie: mine.cookie }, articleFailed);
  await rejected({ state: nudge(mine.state), cookie: mine.cookie }, articleFailed);
  await rejected({ state: `${mine.state}x`, cookie: mine.cookie }, articleFailed);
  await rejected({ state: '', cookie: mine.cookie }, articleFailed);
  // A state cookie made for Google is no use at the LinkedIn callback.
  await rejected({ state: mine.state, cookie: mine.cookie }, articleFailed, 'linkedin');
  // No cookie, or one that has been altered: nothing in it can be trusted, so the reader goes home.
  await rejected({ state: mine.state, cookie: '' }, '/');
  await rejected({ state: mine.state, cookie: `${STATE_COOKIE}=${stateValue.slice(0, -1)}` }, '/');
  await rejected({ state: mine.state, cookie: `${STATE_COOKIE}=${nudge(stateValue)}` }, '/');
  // A session cookie cannot stand in for the state cookie.
  const sessionValue = (await readerCookie(env)).slice(SESSION_COOKIE.length + 1);
  await rejected({ state: mine.state, cookie: `${STATE_COOKIE}=${sessionValue}` }, '/');
  assert.equal(network.calls.length, 0, 'no code was exchanged for any of these');

  // The same request with the matching state goes through, so it was the state that stopped the others.
  const accepted = await comeBack(env, 'google', { ...mine, network });
  assert.equal(accepted.headers.get('Location'), articleComments);
  assert.notEqual(cookieFrom(accepted, SESSION_COOKIE), '');
  assert.equal(network.calls.length, 2);

  // A sign-in left open for more than ten minutes has to start again.
  const slow = await begin(env, 'google');
  t.mock.timers.tick(601 * 1000);
  await rejected(slow, '/');
});

test('a successful Google or LinkedIn sign-in sets the session cookie and returns to the article', async () => {
  for (const [provider, expected] of Object.entries(PROVIDERS)) {
    const { env } = setup();
    const network = fakeNetwork({ [provider]: { profile: { sub: 'subject-1087', name: '  Asha\n Rao ', given_name: 'Asha', family_name: 'Rao', email: 'Asha.Rao@Example.com', email_verified: true, picture: 'https://example.com/a.jpg' } } });
    const { state, cookie } = await begin(env, provider, 'adapt-dont-pivot');
    const response = await comeBack(env, provider, { state, cookie, network, query: 'code=one-time%2Fcode' });

    assert.equal(response.status, 302);
    assert.equal(response.headers.get('Location'), '/climb/adapt-dont-pivot/#comments');
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    const cookies = response.headers.getSetCookie();
    assert.equal(cookies.length, 2);
    assert.match(cookies.find(value => value.startsWith(`${SESSION_COOKIE}=`)), SESSION_SHAPE);
    assert(cookies.some(value => value.startsWith(`${STATE_COOKIE}=; Max-Age=0; Path=/community/callback;`)));

    // The code was exchanged by the server, with the client secret, then the profile was read.
    assert.equal(network.calls.length, 2);
    const [exchange, profile] = network.calls;
    assert.equal(exchange.url, expected.token);
    assert.equal(exchange.method, 'POST');
    assert.equal(exchange.headers.get('Content-Type'), 'application/x-www-form-urlencoded');
    assert.deepEqual(Object.fromEntries(new URLSearchParams(exchange.body)), {
      grant_type: 'authorization_code', code: 'one-time/code', redirect_uri: `${site}/community/callback/${provider}`, client_id: env[expected.id], client_secret: env[expected.secret],
    });
    assert.equal(profile.url, expected.userinfo);
    assert.equal(profile.headers.get('Authorization'), `Bearer ${provider}-access-token`);

    // The cookie signs the reader in, under a stable id, with a tidy name and a lower-cased email.
    const pair = cookieFrom(response, SESSION_COOKIE);
    assert.deepEqual(await session(env, pair), { authenticated: true, name: 'Asha Rao', provider, providers: allOn });
    assert.deepEqual(await readSession(get('/', { Cookie: pair }), env), { provider, subject: `${provider}:subject-1087`, name: 'Asha Rao', email: 'asha.rao@example.com' });
    assert.equal((await comment(env, pair)).status, 201);
  }

  // A profile with no single name still gets one from its parts.
  const { env } = setup();
  const network = fakeNetwork({ linkedin: { profile: { sub: 'subject-2', given_name: 'Asha', family_name: 'Rao', email: 'asha@example.com', email_verified: true } } });
  const response = await comeBack(env, 'linkedin', { ...await begin(env, 'linkedin'), network });
  assert.equal((await session(env, cookieFrom(response, SESSION_COOKIE))).name, 'Asha Rao');
});

test('any failure at the provider returns the reader to the article with a plain flag, no session and none of the provider\'s words', async () => {
  const good = { sub: 'subject-1', name: 'Asha Rao', email: 'asha@example.com', email_verified: true };
  const failures = {
    'the code is refused': { tokenStatus: 400, tokenBody: { error: 'invalid_grant', error_description: 'PROVIDER-DETAIL' } },
    'no access token comes back': { tokenBody: { token_type: 'Bearer' } },
    'the token reply is not JSON': { tokenBody: 'PROVIDER-DETAIL' },
    'the profile cannot be read': { profileStatus: 500, profile: { error: 'PROVIDER-DETAIL' } },
    'the profile has no email': { profile: { ...good, email: undefined } },
    'the email is not one address': { profile: { ...good, email: 'asha@example.com, owner@example.com' } },
    'the email is not confirmed': { profile: { ...good, email_verified: false } },
    'the profile has no id': { profile: { ...good, sub: '' } },
    'the provider cannot be reached': { down: true },
  };
  for (const provider of ['google', 'linkedin']) {
    for (const [what, options] of Object.entries(failures)) {
      const { env } = setup();
      const response = await comeBack(env, provider, { ...await begin(env, provider), network: fakeNetwork({ [provider]: options }) });
      assert.equal(response.status, 302, what);
      assert.equal(response.headers.get('Location'), articleFailed, what);
      assert.equal(cookieFrom(response, SESSION_COOKIE), '', what);
      assert.equal(await response.text(), '', what);
      assert(!JSON.stringify([...response.headers]).includes('PROVIDER-DETAIL'), what);
    }
    // The reader pressed Cancel at the provider: no code comes back.
    const { env } = setup();
    const network = fakeNetwork();
    const cancelled = await comeBack(env, provider, { ...await begin(env, provider), network, query: 'error=access_denied&error_description=PROVIDER-DETAIL' });
    assert.equal(cancelled.headers.get('Location'), articleFailed);
    assert.equal(cookieFrom(cancelled, SESSION_COOKIE), '');
    assert.equal(network.calls.length, 0);
  }
});

test('return addresses come only from the published article list; anything else falls back to the home page', async () => {
  const { env } = setup();
  const elsewhere = ['https://evil.example/', '//evil.example', '/\\evil.example', 'evil.example', 'writing/vital-signs/../../evil', 'writing/vital-signs?next=//evil.example', '/writing/vital-signs/#@evil.example', 'not-a-published-article', '%2F%2Fevil.example', ''];
  for (const attempt of elsewhere) {
    for (const provider of ['', 'provider=google&', 'provider=linkedin&']) {
      const response = await readerLogin({ request: get(`/community/login?${provider}article=${encodeURIComponent(attempt)}`), env });
      assert.equal(response.headers.get('Location'), '/', `${attempt || '(nothing)'} must go home`);
      assert.equal(response.headers.getSetCookie().length, 0, 'and no sign-in is started');
    }
  }

  // Even a state cookie signed by this site cannot carry another address.
  const exp = Math.floor(Date.now() / 1000) + 600;
  for (const attempt of elsewhere) {
    const cookie = `${STATE_COOKIE}=${await signToken(READER_SECRET, 'state', { p: 'google', s: 'the-state', a: attempt, exp })}`;
    const signedIn = await comeBack(env, 'google', { state: 'the-state', cookie });
    assert.equal(signedIn.headers.get('Location'), '/');
    assert.notEqual(cookieFrom(signedIn, SESSION_COOKIE), '');
    const failed = await comeBack(env, 'google', { state: 'another-state', cookie });
    assert.equal(failed.headers.get('Location'), '/');
  }

  // The callback takes no return address from its own query string.
  const response = await comeBack(env, 'google', { ...await begin(env, 'google'), query: 'code=one-time-code&article=https://evil.example/&return=https://evil.example/&redirect_uri=//evil.example&next=//evil.example' });
  assert.equal(response.headers.get('Location'), articleComments);
});

// ---------- the emailed code ----------

test('an emailed six-digit code signs the reader in, and only a keyed hash of it is stored', async () => {
  const { env, kv } = setup();
  const network = fakeNetwork();
  const started = await start(env, network, '  Reader@Example.com ');
  assert.equal(started.status, 200);
  assert.deepEqual(await started.json(), { ok: true });
  assert.equal(started.headers.getSetCookie().length, 0);

  // One email, through the mail service, from the configured sender.
  assert.equal(network.calls.length, 1);
  assert.equal(network.calls[0].url, 'https://api.resend.com/emails');
  assert.equal(network.calls[0].method, 'POST');
  const [message] = network.mail;
  assert.equal(message.authorization, `Bearer ${env.RESEND_API_KEY}`);
  assert.equal(message.from, env.SIGNIN_FROM_EMAIL);
  assert.deepEqual(message.to, ['reader@example.com']);
  assert.match(message.subject, /sign-in code/i);
  const code = network.lastCode();
  assert.match(code, /^\d{6}$/);
  assert(message.html.includes(code));
  assert(message.text.includes(`${site}${articleComments}`), 'the email links back to the article');
  assert.doesNotMatch(`${message.subject}${message.text}${message.html}`, /[\u2013\u2014]/, 'no long dashes in what readers see');

  // Storage holds a hash under a hash: neither the code nor the address.
  const keys = [...kv.records.keys()].filter(name => name.startsWith('signin-code/'));
  assert.deepEqual(keys, [`signin-code/v1/${await sha256Hex('reader@example.com')}`]);
  const stored = kv.records.get(keys[0]);
  assert.equal(stored.expirationTtl, 600, 'ten minutes');
  const record = JSON.parse(stored.value);
  assert.deepEqual(Object.keys(record).sort(), ['expires', 'hash', 'tries']);
  assert.equal(record.tries, 0);
  assert.match(record.hash, /^[0-9a-f]{64}$/);
  assert.notEqual(record.hash, await sha256Hex(code), 'the hash is keyed, so the six digits cannot simply be tried offline');
  assert(!JSON.stringify([...kv.records]).toLowerCase().includes('reader@example.com'));
  assert([...kv.records.keys()].every(name => /^signin-(code\/v1|rate\/(ip|email))\/[0-9a-f]{64}$/.test(name)));

  // The code, typed with a space in the middle, signs the reader in.
  const verified = await verify(env, 'READER@example.com', `${code.slice(0, 3)} ${code.slice(3)}`, {}, '  Asha   Rao ');
  assert.equal(verified.status, 200);
  assert.deepEqual(await verified.json(), { ok: true, name: 'Asha Rao' });
  assert.equal(verified.headers.getSetCookie().length, 1);
  assert.match(verified.headers.getSetCookie()[0], SESSION_SHAPE);
  const pair = cookieFrom(verified, SESSION_COOKIE);
  assert.deepEqual(await session(env, pair), { authenticated: true, name: 'Asha Rao', provider: 'email', providers: allOn });
  assert.deepEqual(await readSession(get('/', { Cookie: pair }), env), { provider: 'email', subject: `email:${await sha256Hex('reader@example.com')}`, name: 'Asha Rao', email: 'reader@example.com' });

  // A code works once.
  assert.equal(kv.records.has(keys[0]), false);
  assert.equal((await verify(env, 'reader@example.com', code)).status, 401);

  // The name is optional.
  await start(env, network, 'quiet@example.com');
  const unnamed = await verify(env, 'quiet@example.com', network.lastCode());
  assert.deepEqual(await unnamed.json(), { ok: true, name: '' });
  assert.deepEqual(await session(env, cookieFrom(unnamed, SESSION_COOKIE)), { authenticated: true, name: '', provider: 'email', providers: allOn });
});

test('a wrong code is refused, five wrong tries burn the code, and a code stops working after ten minutes', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 15, 12) });
  const { env, kv } = setup();
  const network = fakeNetwork();
  const refused = async (response, why) => {
    assert.equal(response.status, 401, why);
    assert.equal(cookieFrom(response, SESSION_COOKIE), '', why);
    assert.equal(response.headers.getSetCookie().length, 0, why);
    return (await response.json()).error;
  };
  const codeKey = async email => `signin-code/v1/${await sha256Hex(email)}`;

  // Wrong, then right.
  await start(env, network, 'one@example.com');
  const first = network.lastCode();
  const message = await refused(await verify(env, 'one@example.com', otherCode(first)), 'wrong code');
  assert.match(message, /did not work/);
  assert.equal(JSON.parse(kv.records.get(await codeKey('one@example.com')).value).tries, 1);
  // Somebody else's code is a wrong code too.
  await start(env, network, 'other@example.com');
  const theirs = network.lastCode();
  if (theirs !== first) await refused(await verify(env, 'one@example.com', theirs), 'another address\'s code');
  assert.equal((await verify(env, 'one@example.com', first)).status, 200, 'the right code still works after wrong tries');

  // Five wrong tries and the code is gone, even for the right digits.
  await start(env, network, 'two@example.com');
  const second = network.lastCode();
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    await refused(await verify(env, 'two@example.com', otherCode(second)), `wrong try ${attempt}`);
    assert.equal(JSON.parse(kv.records.get(await codeKey('two@example.com')).value).tries, attempt);
  }
  await refused(await verify(env, 'two@example.com', otherCode(second)), 'wrong try 5');
  assert.equal(kv.records.has(await codeKey('two@example.com')), false, 'burned');
  const burned = await refused(await verify(env, 'two@example.com', second), 'the right code after five wrong tries');
  // Four wrong tries leave one more chance.
  await start(env, network, 'four@example.com');
  const fourth = network.lastCode();
  for (let attempt = 1; attempt <= 4; attempt += 1) await refused(await verify(env, 'four@example.com', otherCode(fourth)), 'wrong');
  assert.equal((await verify(env, 'four@example.com', fourth)).status, 200);

  // Ten minutes, to the second.
  await start(env, network, 'late@example.com');
  const late = network.lastCode();
  await start(env, network, 'intime@example.com');
  const inTime = network.lastCode();
  t.mock.timers.tick(599 * 1000);
  assert.equal((await verify(env, 'intime@example.com', inTime, { ip: '203.0.113.50' })).status, 200);
  t.mock.timers.tick(1000);
  const expired = await refused(await verify(env, 'late@example.com', late, { ip: '203.0.113.50' }), 'expired');
  // Storage that is slow to drop the record does not keep the code alive.
  kv.records.set(await codeKey('stale@example.com'), { value: JSON.stringify({ hash: 'a'.repeat(64), tries: 0, expires: Date.now() - 1 }), metadata: null, expirationTtl: null });
  await refused(await verify(env, 'stale@example.com', '123456', { ip: '203.0.113.50' }), 'expired but still stored');
  assert.equal(kv.records.has(await codeKey('stale@example.com')), false);

  // Wrong, burned, expired and never-asked-for all read the same.
  const never = await refused(await verify(env, 'nobody@example.com', '123456', { ip: '203.0.113.50' }), 'no code was ever sent');
  assert.deepEqual(new Set([message, burned, expired, never]).size, 1);

  // Anything that is not six digits is turned away before it counts as a try.
  await start(env, network, 'shape@example.com', { ip: '203.0.113.51' });
  for (const bad of ['12345', '1234567', 'abcdef', '', 123456, null]) {
    const response = await verify(env, 'shape@example.com', bad, { ip: '203.0.113.51' });
    assert.equal(response.status, 400);
  }
  assert.equal((await verify(env, 'not-an-address', '123456', { ip: '203.0.113.51' })).status, 400);
  assert.equal(JSON.parse(kv.records.get(await codeKey('shape@example.com')).value).tries, 0);
});

test('asking for codes and trying them is rate limited per address and per IP address', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 15, 12) });

  // Per address: three emails in ten minutes, however many networks ask.
  const perAddress = setup();
  const mailbox = fakeNetwork();
  for (let attempt = 1; attempt <= 3; attempt += 1) assert.equal((await start(perAddress.env, mailbox, 'busy@example.com', { ip: `198.51.100.${attempt}` })).status, 200);
  assert.equal(mailbox.mail.length, 3);
  const third = mailbox.lastCode();
  const fourth = await start(perAddress.env, mailbox, 'busy@example.com', { ip: '198.51.100.4' });
  assert.equal(fourth.status, 200);
  assert.deepEqual(await fourth.json(), { ok: true }, 'the answer does not change');
  assert.equal(mailbox.mail.length, 3, 'but no fourth email goes out');
  assert.equal((await verify(perAddress.env, 'busy@example.com', third)).status, 200, 'and the last code sent still works');
  // Another address is not held back by the first.
  assert.equal((await start(perAddress.env, mailbox, 'calm@example.com', { ip: '198.51.100.4' })).status, 200);
  assert.equal(mailbox.mail.length, 4);
  // Ten quiet minutes later the address can ask again.
  t.mock.timers.tick(601 * 1000);
  await start(perAddress.env, mailbox, 'busy@example.com', { ip: '198.51.100.5' });
  assert.equal(mailbox.mail.length, 5);

  // Per IP address: ten requests in ten minutes, whatever addresses they name.
  const perIp = setup();
  const outbox = fakeNetwork();
  for (let reader = 0; reader < 10; reader += 1) assert.equal((await start(perIp.env, outbox, `reader${reader}@example.com`, { ip: '192.0.2.7' })).status, 200);
  const limited = await start(perIp.env, outbox, 'reader10@example.com', { ip: '192.0.2.7' });
  assert.equal(limited.status, 429);
  assert.match((await limited.json()).error, /wait/i);
  assert.equal(outbox.mail.length, 10);
  assert.equal((await start(perIp.env, outbox, 'reader10@example.com', { ip: '192.0.2.8' })).status, 200);
  // A request that is turned away for its shape does not use up the allowance.
  const strict = setup();
  for (let attempt = 0; attempt < 15; attempt += 1) assert.equal((await start(strict.env, outbox, 'not-an-address', { ip: '192.0.2.9' })).status, 400);
  assert.equal((await start(strict.env, outbox, 'fine@example.com', { ip: '192.0.2.9' })).status, 200);

  // The counters are hashes that expire; no address or IP is written down.
  const rateKeys = [...perIp.kv.records.keys()].filter(name => name.startsWith('signin-rate/'));
  assert(rateKeys.length > 0);
  assert(rateKeys.every(name => /^signin-rate\/(ip|email)\/[0-9a-f]{64}$/.test(name)));
  assert(rateKeys.every(name => perIp.kv.records.get(name).expirationTtl === 600));

  // Trying codes: thirty tries from one IP address in ten minutes.
  const guessing = setup();
  for (let attempt = 0; attempt < 30; attempt += 1) assert.equal((await verify(guessing.env, `victim${attempt}@example.com`, '123456', { ip: '192.0.2.20' })).status, 401);
  const stopped = await verify(guessing.env, 'victim30@example.com', '123456', { ip: '192.0.2.20' });
  assert.equal(stopped.status, 429);
  assert.match((await stopped.json()).error, /wait/i);
});

test('the reply to "email me a code" is identical for an address the site knows and one it has never seen', async () => {
  const { env, kv } = setup();
  const network = fakeNetwork();
  // "Known": this reader has signed in before and has a comment on file.
  await start(env, network, 'regular@example.com', { ip: '203.0.113.1' });
  const earlier = await verify(env, 'regular@example.com', network.lastCode(), { ip: '203.0.113.1' }, 'Regular Reader');
  assert.equal((await comment(env, cookieFrom(earlier, SESSION_COOKIE), { ip: '203.0.113.1' })).status, 201);
  assert([...kv.records.keys()].some(name => name.startsWith('comments/v1/')));

  const snapshot = async response => ({ status: response.status, headers: [...response.headers].sort(), body: await response.text() });
  const known = await snapshot(await start(env, network, 'regular@example.com', { ip: '203.0.113.2' }));
  const unknown = await snapshot(await start(env, network, 'never-seen-before@example.com', { ip: '203.0.113.3' }));
  assert.equal(known.status, 200);
  assert.equal(known.body, '{"ok":true}');
  assert.deepEqual(unknown, known);

  // Still identical with a code already waiting, and once the address is past its limit.
  const waiting = await snapshot(await start(env, network, 'never-seen-before@example.com', { ip: '203.0.113.4' }));
  assert.deepEqual(waiting, known);
  await start(env, network, 'regular@example.com', { ip: '203.0.113.5' });
  const sentSoFar = network.mail.length;
  const pastLimit = await snapshot(await start(env, network, 'regular@example.com', { ip: '203.0.113.6' }));
  assert.equal(network.mail.length, sentSoFar);
  assert.deepEqual(pastLimit, known);
});

test('the email routes say plainly when they cannot help: not set up, another website, a bad request, or mail that cannot be sent', async () => {
  const { env, kv } = setup();
  const network = fakeNetwork();

  // Not set up: 503, and nothing is sent or stored.
  for (const missing of ['RESEND_API_KEY', 'SIGNIN_FROM_EMAIL', 'READER_SESSION_SECRET', 'ENGAGE']) {
    const settings = { ...env, [missing]: undefined };
    for (const response of [await start(settings, network, 'reader@example.com'), await verify(settings, 'reader@example.com', '123456')]) {
      assert.equal(response.status, 503, missing);
      assert.deepEqual(await response.json(), { error: 'Email sign-in is not set up yet.', configured: false });
    }
  }
  // Google and LinkedIn alone do not switch the email routes on.
  const { RESEND_API_KEY, SIGNIN_FROM_EMAIL, ...oauthOnly } = env;
  assert.equal((await start(oauthOnly, network, 'reader@example.com')).status, 503);

  // Every POST must come from this website.
  for (const origin of ['https://evil.example', 'https://hardeepanand.com.evil.example', 'null', '']) {
    assert.equal((await start(env, network, 'reader@example.com', { origin })).status, 403);
    assert.equal((await verify(env, 'reader@example.com', '123456', { origin })).status, 403);
    assert.equal((await readerSignOut({ request: post('/community/signout', {}, { origin }) })).status, 403);
  }

  // Requests that cannot be used.
  assert.equal((await emailStart({ request: post('/community/email/start', 'email=reader@example.com', { type: 'application/x-www-form-urlencoded' }), env }, network.fetcher)).status, 415);
  assert.equal((await emailStart({ request: post('/community/email/start', '{not json'), env }, network.fetcher)).status, 400);
  assert.equal((await emailStart({ request: post('/community/email/start', { email: 'reader@example.com', article, padding: 'x'.repeat(3000) }), env }, network.fetcher)).status, 413);
  for (const email of ['', 'reader', 'reader@', '@example.com', 'reader@example', 'two@example.com, three@example.com', 'reader@exam ple.com', 'line\nbreak@example.com', `${'x'.repeat(250)}@example.com`, 42, null, ['reader@example.com']]) {
    const response = await start(env, network, email);
    assert.equal(response.status, 400, `${email} is not an address`);
    assert.match((await response.json()).error, /valid email/);
  }
  assert.equal((await emailStart({ request: post('/community/email/start', { email: 'reader@example.com', article: 'not-a-published-article' }), env }, network.fetcher)).status, 404);
  assert.equal(network.calls.length, 0);
  assert.equal([...kv.records.keys()].filter(name => name.startsWith('signin-code/')).length, 0);

  // The mail service refuses or cannot be reached: say so in our own words, and leave no code behind.
  for (const mailStatus of [403, 422, 500, 'down']) {
    const broken = fakeNetwork({ mailStatus });
    const response = await start(env, broken, `reader-${mailStatus}@example.com`);
    assert.equal(broken.calls.length, 1);
    assert.equal(response.status, 502);
    const text = await response.text();
    assert.match(text, /could not send the code/);
    assert(!text.includes('MAIL-SERVICE-DETAIL'));
    assert.equal([...kv.records.keys()].filter(name => name.startsWith('signin-code/')).length, 0);
  }
});

// ---------- signing out ----------

test('signing out clears the session cookie', async () => {
  const { env } = setup();
  const cookie = await readerCookie(env, { name: 'Asha Rao' });
  const response = await readerSignOut({ request: post('/community/signout', {}, { cookie }), env });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.deepEqual(response.headers.getSetCookie(), [`${SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`]);
  // It works even when sign-in has since been switched off, so nobody is left stuck signed in.
  assert.equal((await readerSignOut({ request: post('/community/signout', {}), env: {} })).status, 200);
});

// ---------- comments ----------

test('posting a comment needs the site\'s own session; a Cloudflare Access token no longer counts', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 15, 12) });
  const { env, kv } = setup();
  const stored = () => [...kv.records.keys()].filter(name => name.startsWith('comments/v1/'));
  const cookie = await readerCookie(env, { provider: 'google', email: 'Asha@Example.com', name: 'Asha Rao' });

  assert.equal((await comment(env, '')).status, 401, 'no cookie');
  // A genuine Access token for the old reader application, with the old setting still present.
  const reached = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Access must not be asked about a reader'); });
  const viaAccess = await comment({ ...env, COMMENTS_ACCESS_AUD: READER_AUDIENCE }, '', { headers: { 'Cf-Access-Jwt-Assertion': await accessToken('reader@example.com'), 'Cf-Access-Authenticated-User-Email': 'reader@example.com' } });
  assert.equal(viaAccess.status, 401);
  assert.equal(reached.mock.callCount(), 0);
  assert.equal(await readerIdentity(get('/', { 'Cf-Access-Jwt-Assertion': await accessToken('reader@example.com') }), { ...env, COMMENTS_ACCESS_AUD: READER_AUDIENCE }), null);

  const value = cookie.slice(SESSION_COOKIE.length + 1);
  assert.equal((await comment(env, `${SESSION_COOKIE}=${nudge(value)}`)).status, 401, 'altered cookie');
  assert.equal((await comment(env, `${SESSION_COOKIE}=${value.slice(0, -2)}`)).status, 401, 'cut-off cookie');
  assert.equal((await comment({ ...env, READER_SESSION_SECRET: `${READER_SECRET}-rotated` }, cookie)).status, 401, 'signed with a secret that has been replaced');
  assert.equal((await comment(env, cookie, { origin: 'https://evil.example' })).status, 403, 'another website');
  assert.deepEqual(stored(), []);

  // Signed in: saved for review with the name, the way in, the author hash and the private email.
  const response = await comment(env, cookie, { name: 'Asha R.', body: 'Worth measuring.' });
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.deepEqual(Object.keys(result.comment).sort(), ['body', 'createdAt', 'id', 'name']);
  const record = JSON.parse(kv.records.get(stored()[0]).value);
  assert.deepEqual(record, { id: result.comment.id, name: 'Asha R.', body: 'Worth measuring.', createdAt: result.comment.createdAt, author: await sha256Hex('asha@example.com'), status: 'pending', provider: 'google', email: 'asha@example.com' });

  // The name is the reader's to edit; left blank, the one from sign-in is used.
  assert.equal((await (await comment(env, cookie, { name: null })).json()).comment.name, 'Asha Rao');
  assert.equal((await (await comment(env, cookie, { name: '   ' })).json()).comment.name, 'Asha Rao');
  const unnamed = await readerCookie(env, { email: 'quiet@example.com', name: '' });
  assert.equal((await comment(env, unnamed, { name: null })).status, 400, 'no name anywhere');
  assert.equal((await comment(env, unnamed, { name: 'Quiet Reader' })).status, 201);

  // After thirty days the reader signs in again.
  t.mock.timers.tick(SESSION_SECONDS * 1000);
  assert.equal((await comment(env, cookie)).status, 401, 'expired session');

  // Comments are open only when storage and the session secret are both present.
  for (const settings of [{ ...env, READER_SESSION_SECRET: undefined }, { ...env, ENGAGE: undefined }, { ENGAGE: kv, COMMENTS_ACCESS_AUD: READER_AUDIENCE }]) {
    assert.equal((await comment(settings, cookie)).status, 503);
    assert.equal((await listComments({ request: get(`/engage/comments?article=${article}`), env: settings })).status, 503);
  }
  assert.equal((await listComments({ request: get(`/engage/comments?article=${article}`), env: { ENGAGE: kv, READER_SESSION_SECRET: READER_SECRET } })).status, 200, 'no provider is needed just to read');
});

test('a commenter\'s email never appears in any public reply, and the owner sees it', async () => {
  const { env, kv } = setup();
  const email = 'private.reader@example.com';
  const authorHash = await sha256Hex(email);
  const cookie = await readerCookie(env, { provider: 'linkedin', email, name: 'Asha Rao', subject: 'linkedin:subject-77' });
  const publicReplies = [];

  const posted = await comment(env, cookie, { name: null, body: 'First comment.' });
  assert.equal(posted.status, 201);
  publicReplies.push(await posted.clone().text());
  const { comment: first } = await posted.json();
  const second = (await (await comment(env, cookie, { name: null, body: 'Second comment.' })).json()).comment;
  const third = (await (await comment(env, cookie, { name: null, body: 'Third comment.' })).json()).comment;
  // The email is on file with each comment, for the owner.
  for (const name of [...kv.records.keys()].filter(key => key.startsWith('comments/v1/'))) assert.equal(JSON.parse(kv.records.get(name).value).email, email);

  // One approved, one hidden, one still waiting: every public route, in every state.
  assert.equal((await moderate(env, 'approve', first.id)).status, 200);
  assert.equal((await moderate(env, 'approve', second.id)).status, 200);
  assert.equal((await moderate(env, 'hide', second.id)).status, 200);
  for (const route of ['/engage/comments', '/api/comments']) {
    for (const name of [article, `writing/${article}`, `/writing/${article}/`]) {
      const response = await listComments({ request: get(`${route}?article=${encodeURIComponent(name)}`), env });
      assert.equal(response.status, 200);
      const text = await response.text();
      publicReplies.push(text);
      const data = JSON.parse(text);
      assert.deepEqual(data.comments, [{ id: first.id, name: 'Asha Rao', body: 'First comment.', createdAt: first.createdAt }]);
      assert.deepEqual(Object.keys(data.comments[0]).sort(), ['body', 'createdAt', 'id', 'name']);
    }
  }
  // Replies about comments carry no private field of any kind.
  assert.equal(publicReplies.length, 7);
  for (const text of publicReplies) assert.doesNotMatch(text, /"(email|author|provider|e|s)"\s*:/, 'no private field at all');
  // What the reader's own browser is told about them carries no email either.
  publicReplies.push(await (await readerSession({ request: get('/community/session', { Cookie: cookie }), env })).text());
  publicReplies.push(await (await readerSignOut({ request: post('/community/signout', {}, { cookie }), env })).text());
  for (const text of publicReplies) {
    const reply = text.toLowerCase();
    assert(!reply.includes(email), 'the email must never be in a public reply');
    assert(!reply.includes('private.reader'), 'nor any part of it');
    assert(!reply.includes('example.com'));
    assert(!reply.includes(authorHash), 'nor the code that stands for it');
    assert(!reply.includes('subject-77'));
  }

  // The owner sees the email and how the reader signed in, on every comment.
  const data = await (await adminGet(env)).json();
  assert.deepEqual(data.comments.map(entry => entry.status).sort(), ['approved', 'hidden', 'pending']);
  for (const entry of data.comments) {
    assert.equal(entry.email, email);
    assert.equal(entry.provider, 'linkedin');
    assert(!('author' in entry));
  }
  assert.equal(data.comments.find(entry => entry.id === third.id).name, 'Asha Rao');
  // The owner API is the only route that returns it, and only to the owner.
  const stranger = await engagementAdminRequest({ request: get('/api/admin/engagement'), env }, async () => false);
  assert.equal(stranger.status, 403);
  assert(!(await stranger.text()).includes(email));

  // A comment saved before the site had its own sign-in has neither field and still works.
  const at = Date.UTC(2026, 5, 1);
  const legacyId = `${String(9999999999999 - at).padStart(13, '0')}-${crypto.randomUUID()}`;
  kv.records.set(`comments/v1/${article}/${legacyId}`, { value: JSON.stringify({ id: legacyId, name: 'Early reader', body: 'From before.', createdAt: new Date(at).toISOString(), author: 'a'.repeat(64) }), metadata: null, expirationTtl: null });
  const legacy = (await (await adminGet(env)).json()).comments.find(entry => entry.id === legacyId);
  assert.deepEqual(legacy, { id: legacyId, article, path: '/writing/vital-signs/', name: 'Early reader', body: 'From before.', createdAt: new Date(at).toISOString(), status: 'approved', provider: null, email: null });
  const shown = await (await listComments({ request: get(`/engage/comments?article=${article}`), env })).json();
  assert.deepEqual(shown.comments.map(entry => entry.id).sort(), [first.id, legacyId].sort());
});

// ---------- wiring ----------

test('every sign-in route is a thin Pages Function, open to the public and bundled for Cloudflare', async () => {
  const routes = {
    'functions/community/session.js': ['onRequestGet'],
    'functions/community/login.js': ['onRequestGet'],
    'functions/community/callback/google.js': ['onRequestGet'],
    'functions/community/callback/linkedin.js': ['onRequestGet'],
    'functions/community/email/start.js': ['onRequestPost'],
    'functions/community/email/verify.js': ['onRequestPost'],
    'functions/community/signout.js': ['onRequestPost'],
    'functions/community/comments.js': ['onRequestPost'],
  };
  for (const [file, handlers] of Object.entries(routes)) {
    const module = await import(new URL(`../${file}`, import.meta.url));
    assert.deepEqual(Object.keys(module), handlers, file);
    assert(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').split('\n').filter(Boolean).length <= 4, `${file} should only hand the request on`);
  }
  // The handlers answer through the real route files.
  const { env } = setup();
  const { onRequestGet: sessionRoute } = await import('../functions/community/session.js');
  assert.deepEqual(await (await sessionRoute({ request: get('/community/session'), env })).json(), { authenticated: false, providers: allOn });
  const { onRequestGet: googleRoute } = await import('../functions/community/callback/google.js');
  assert.equal((await googleRoute({ request: get('/community/callback/google?code=x&state=y'), env })).headers.get('Location'), '/');

  // /community/* reaches Functions and is not behind the studio sign-in.
  const served = JSON.parse(readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));
  assert(served.include.includes('/community/*'));
  let reached = 0;
  const next = async () => { reached += 1; return new Response('ok'); };
  for (const path of ['/community/session', '/community/login', '/community/callback/google', '/community/callback/linkedin', '/community/email/start', '/community/email/verify', '/community/signout']) {
    assert.equal((await gate({ request: get(path), env: {}, next })).status, 200, path);
  }
  assert.equal(reached, 7);

  const { build } = await import('esbuild');
  const bundled = await build({
    entryPoints: Object.keys(routes),
    absWorkingDir: new URL('..', import.meta.url).pathname, outdir: 'out', bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent',
  });
  assert.equal(bundled.outputFiles.length, Object.keys(routes).length);
});

test('the owner page shows how each reader signed in and their email, as plain text', () => {
  const page = readFileSync(new URL('../src/pages/admin/engagement/index.astro', import.meta.url), 'utf8');
  assert.match(page, /if \(comment\.provider\) who\.append\(`signed in with \$\{providerNames\[comment\.provider\] \|\| comment\.provider\}`\)/);
  assert.match(page, /const mail = el\('a', comment\.email\);/);
  assert.match(page, /The email shows on this page only, never on the site\./);
  assert.doesNotMatch(page, /innerHTML|insertAdjacentHTML/, 'reader text is never placed as HTML');
});

test('no sign-in secret is written into the project settings file', () => {
  const settings = readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
  for (const name of ['READER_SESSION_SECRET', 'GOOGLE_CLIENT_SECRET', 'LINKEDIN_CLIENT_SECRET', 'RESEND_API_KEY']) assert(!settings.includes(name), `${name} belongs in Cloudflare as an encrypted secret`);
  assert(!settings.includes('COMMENTS_ACCESS_AUD'), 'the old reader sign-in setting is no longer used');
});
