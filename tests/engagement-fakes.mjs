// In-memory stand-ins for the Cloudflare bindings reader engagement uses, and
// for the outside services reader sign-in talks to.
// Not a test file itself: the runner only picks up *.test.mjs.
import { ACCESS_TEAM } from '../src/server/access.js';
import { sessionCookie } from '../src/server/reader-auth.js';

// Workers KV. `pageSize` caps how many keys one list call returns so tests can
// force paging with a handful of keys. A record written with `expirationTtl`
// disappears once that many seconds have passed, as it does in Cloudflare, so
// a test that moves the clock forward sees codes and rate counters run out.
export function fakeKV({ pageSize = 1000 } = {}) {
  const records = new Map();
  const calls = { get: 0, put: 0, list: 0, delete: 0 };
  const sweep = () => { for (const [name, record] of records) if (record.expiresAt && record.expiresAt <= Date.now()) records.delete(name); };
  return {
    records,
    calls,
    async get(key, type) {
      calls.get += 1;
      sweep();
      const record = records.get(key);
      if (!record) return null;
      return type === 'json' ? JSON.parse(record.value) : record.value;
    },
    async put(key, value, options = {}) {
      calls.put += 1;
      const expirationTtl = options.expirationTtl ?? null;
      if (expirationTtl !== null && !(expirationTtl >= 60)) throw new Error('KV refuses an expirationTtl under 60 seconds');
      records.set(key, { value: String(value), metadata: options.metadata ?? null, expirationTtl, ...(expirationTtl ? { expiresAt: Date.now() + expirationTtl * 1000 } : {}) });
    },
    async delete(key) {
      calls.delete += 1;
      records.delete(key);
    },
    async list({ prefix = '', limit = 1000, cursor } = {}) {
      calls.list += 1;
      sweep();
      const names = [...records.keys()].filter(name => name.startsWith(prefix)).sort();
      const start = cursor ? Number(cursor) : 0;
      const slice = names.slice(start, start + Math.min(limit, pageSize));
      const end = start + slice.length;
      const complete = end >= names.length;
      return {
        keys: slice.map(name => {
          const { metadata } = records.get(name);
          return metadata ? { name, metadata } : { name };
        }),
        list_complete: complete,
        ...(complete ? {} : { cursor: String(end) }),
      };
    },
  };
}

// R2 bucket (the private IDEAS store).
export function fakeBucket() {
  const records = new Map();
  return {
    records,
    async get(key) {
      return records.has(key) ? { json: async () => JSON.parse(records.get(key)) } : null;
    },
    async put(key, value) {
      records.set(key, String(value));
      return {};
    },
    async list({ prefix = '' } = {}) {
      return { objects: [...records.keys()].filter(key => key.startsWith(prefix)).sort().map(key => ({ key })), truncated: false };
    },
  };
}

// A genuinely signed Cloudflare Access token. Readers no longer sign in this
// way; the tests use it to prove such a token is ignored.
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
jwk.kid = 'engagement-test-key';
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');

export const READER_AUDIENCE = 'reader-only';

export async function accessToken(email, audience = READER_AUDIENCE) {
  const head = encode({ alg: 'RS256', kid: jwk.kid });
  const payload = encode({ iss: ACCESS_TEAM, aud: [audience], email, exp: Math.floor(Date.now() / 1000) + 300 });
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(`${head}.${payload}`));
  return `${head}.${payload}.${Buffer.from(signature).toString('base64url')}`;
}

// ---------- reader sign-in ----------

// Made fresh on every run, so no secret value is ever written into the repository.
export const READER_SECRET = `${crypto.randomUUID()}${crypto.randomUUID()}`;

// Settings that switch on every way to sign in. All values are throwaway test strings.
export const signInSettings = () => ({
  READER_SESSION_SECRET: READER_SECRET,
  GOOGLE_CLIENT_ID: 'test-google-client-id',
  GOOGLE_CLIENT_SECRET: `test-google-${crypto.randomUUID()}`,
  LINKEDIN_CLIENT_ID: 'test-linkedin-client-id',
  LINKEDIN_CLIENT_SECRET: `test-linkedin-${crypto.randomUUID()}`,
  RESEND_API_KEY: `test-mail-${crypto.randomUUID()}`,
  SIGNIN_FROM_EMAIL: 'Test Site <signin@example.com>',
});

// The `name=value` pair a response set for one cookie, or '' when it set none
// (a cookie being cleared has an empty value and also returns '').
export function cookieFrom(response, name) {
  for (const header of response.headers.getSetCookie()) {
    const pair = header.split(';')[0];
    if (pair.startsWith(`${name}=`) && pair.length > name.length + 1) return pair;
  }
  return '';
}

// The Cookie header of a reader who is already signed in.
export async function readerCookie(env, { provider = 'email', email = 'reader@example.com', name = 'Reader', subject = `${provider}:test-subject` } = {}) {
  return (await sessionCookie(env, { provider, subject, name, email })).split(';')[0];
}

const PROVIDER_HOSTS = {
  google: { token: 'https://oauth2.googleapis.com/token', userinfo: 'https://openidconnect.googleapis.com/v1/userinfo' },
  linkedin: { token: 'https://www.linkedin.com/oauth/v2/accessToken', userinfo: 'https://api.linkedin.com/v2/userinfo' },
};
const MAIL_ENDPOINT = 'https://api.resend.com/emails';

// A stand-in for `fetch` that plays Google, LinkedIn and the mail service, and
// refuses to reach anything else. Per provider: `profile` (what userinfo
// returns), `tokenStatus`, `tokenBody`, `profileStatus`, or `down: true` to
// fail like a broken network. `mailStatus` sets the mail service's reply.
export function fakeNetwork({ google = {}, linkedin = {}, mailStatus = 200 } = {}) {
  const calls = [];
  const mail = [];
  const settings = { google, linkedin };
  const fetcher = async (url, init = {}) => {
    const call = { url: String(url), method: init.method || 'GET', headers: new Headers(init.headers), body: typeof init.body === 'string' ? init.body : '' };
    calls.push(call);
    for (const [provider, hosts] of Object.entries(PROVIDER_HOSTS)) {
      const options = settings[provider];
      if (call.url !== hosts.token && call.url !== hosts.userinfo) continue;
      if (options.down) throw new TypeError('fetch failed');
      if (call.url === hosts.token) {
        return Response.json(options.tokenBody ?? { access_token: `${provider}-access-token`, token_type: 'Bearer', expires_in: 3600, id_token: 'not-read-by-the-site' }, { status: options.tokenStatus ?? 200 });
      }
      if (call.headers.get('Authorization') !== `Bearer ${provider}-access-token`) return Response.json({ error: 'invalid_token' }, { status: 401 });
      return Response.json(options.profile ?? { sub: `${provider}-subject-1`, name: 'Test Reader', email: 'reader@example.com', email_verified: true }, { status: options.profileStatus ?? 200 });
    }
    if (call.url === MAIL_ENDPOINT) {
      if (mailStatus === 'down') throw new TypeError('fetch failed');
      if (mailStatus === 200) mail.push({ ...JSON.parse(call.body), authorization: call.headers.get('Authorization') });
      return Response.json(mailStatus === 200 ? { id: crypto.randomUUID() } : { name: 'validation_error', message: 'MAIL-SERVICE-DETAIL' }, { status: mailStatus });
    }
    throw new Error(`Unexpected request in a test: ${call.url}`);
  };
  // The six digits in the most recent sign-in email.
  const lastCode = () => mail.at(-1).text.match(/^\d{6}$/m)[0];
  return { fetcher, calls, mail, lastCode };
}
