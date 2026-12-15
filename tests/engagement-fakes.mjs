// In-memory stand-ins for the Cloudflare bindings reader engagement uses.
// Not a test file itself: the runner only picks up *.test.mjs.
import { ACCESS_TEAM } from '../src/server/access.js';

// Workers KV. `pageSize` caps how many keys one list call returns so tests can
// force paging with a handful of keys.
export function fakeKV({ pageSize = 1000 } = {}) {
  const records = new Map();
  const calls = { get: 0, put: 0, list: 0, delete: 0 };
  return {
    records,
    calls,
    async get(key, type) {
      calls.get += 1;
      const record = records.get(key);
      if (!record) return null;
      return type === 'json' ? JSON.parse(record.value) : record.value;
    },
    async put(key, value, options = {}) {
      calls.put += 1;
      records.set(key, { value: String(value), metadata: options.metadata ?? null, expirationTtl: options.expirationTtl ?? null });
    },
    async delete(key) {
      calls.delete += 1;
      records.delete(key);
    },
    async list({ prefix = '', limit = 1000, cursor } = {}) {
      calls.list += 1;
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

// A signed Cloudflare Access token for a reader, plus the certificate fetcher that verifies it.
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey);
jwk.kid = 'engagement-test-key';
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');

export const READER_AUDIENCE = 'reader-only';
export const accessCerts = async () => Response.json({ keys: [jwk] });

export async function accessToken(email, audience = READER_AUDIENCE) {
  const head = encode({ alg: 'RS256', kid: jwk.kid });
  const payload = encode({ iss: ACCESS_TEAM, aud: [audience], email, exp: Math.floor(Date.now() / 1000) + 300 });
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(`${head}.${payload}`));
  return `${head}.${payload}.${Buffer.from(signature).toString('base64url')}`;
}
