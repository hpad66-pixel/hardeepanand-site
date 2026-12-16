import test from 'node:test';
import assert from 'node:assert/strict';
import {analyticsAdminRequest, analyticsEventRequest} from '../src/server/analytics.js';
import {fakeKV} from './engagement-fakes.mjs';

const OWNER = 'owner@example.com';
const VISITS = 'analytics:v2:visit:';
const today = () => new Date().toISOString().slice(0, 10);

function visit({ path = '/writing/live/', search = '', referrer = '', visitorId, userAgent, cf } = {}) {
  const request = new Request('https://hardeepanand.com/engage/visit', {
    method: 'POST',
    headers: { origin: 'https://hardeepanand.com', 'content-type': 'application/json', ...(userAgent ? { 'user-agent': userAgent } : {}) },
    body: JSON.stringify({ path, search, referrer, visitorId }),
  });
  if (cf) request.cf = cf;
  return request;
}

async function report(store, days = 1) {
  const response = await analyticsAdminRequest({ request: new Request(`https://hardeepanand.com/api/admin/analytics?days=${days}`), env: { IDEAS_OWNER_EMAIL: OWNER, ENGAGE: store } }, async () => true);
  return response.json();
}

test('a visit is stored as one small record without raw identity', async () => {
  const store = fakeKV();
  const request = visit({ search: '?utm_campaign=test', referrer: 'https://www.linkedin.com/feed/', visitorId: 'visitor-1', userAgent: 'Mobile Safari', cf: { country: 'US', region: 'Florida' } });
  const response = await analyticsEventRequest({ request, env: { ENGAGE: store } });
  assert.equal(response.status, 200);
  assert.equal(store.records.size, 1, 'one visit writes one key');
  const [[name, record]] = [...store.records];
  assert.match(name, new RegExp(`^${VISITS}${today()}:[0-9a-f-]{36}$`), 'the key holds the date and a random part, no time of day');
  assert.ok(record.expirationTtl > 0, 'the record expires on its own');
  const saved = record.metadata;
  assert.deepEqual(JSON.parse(record.value), saved, 'the value and the metadata carry the same details');
  assert.equal(saved.p, '/writing/live/');
  assert.equal(saved.c, 'US');
  assert.equal(saved.r, 'US / Florida');
  assert.equal(saved.f, 'LinkedIn');
  assert.equal(saved.g, 'test');
  assert.equal(saved.d, 'Mobile');
  assert.match(saved.v, /^[0-9a-f]{20}$/);
  assert(!JSON.stringify(record).includes('visitor-1'));
});

test('analytics admin requires owner and returns rollups', async () => {
  const store = fakeKV();
  await analyticsEventRequest({ request: visit({ visitorId: 'visitor-1', cf: { country: 'CA', region: 'Ontario' } }), env: { ENGAGE: store } });
  const denied = await analyticsAdminRequest({ request: new Request('https://hardeepanand.com/api/admin/analytics'), env: { IDEAS_OWNER_EMAIL: OWNER, ENGAGE: store } }, async () => false);
  assert.equal(denied.status, 403);
  const data = await report(store);
  assert.equal(data.totals.views, 1);
  assert.equal(data.totals.visitors, 1);
  assert.equal(data.countries[0].label, 'CA');
  assert.equal(data.regions[0].label, 'CA / Ontario');
  assert.equal(data.topPaths[0].label, '/writing/live/');
  assert.equal(data.referrers[0].label, 'Direct');
  assert.equal(data.devices[0].label, 'Desktop');
  assert.equal(data.days.at(-1).views, 1);
  assert.equal(data.complete, true);
});

test('visits that arrive at the same instant are all counted', async () => {
  // A store that takes a moment to answer, as a real one does. With one shared
  // record for the day, every request read the same total and all but one
  // visit was lost.
  const store = fakeKV();
  const pause = () => new Promise((resolve) => setTimeout(resolve, 5));
  const slow = { ...store, get: async (...a) => { await pause(); return store.get(...a); }, put: async (...a) => { await pause(); return store.put(...a); }, list: async (...a) => { await pause(); return store.list(...a); } };
  const responses = await Promise.all(Array.from({ length: 25 }, (_, index) => analyticsEventRequest({ request: visit({ visitorId: `visitor-${index % 10}` }), env: { ENGAGE: slow } })));
  assert.ok(responses.every((response) => response.status === 200));
  const data = await report(slow);
  assert.equal(data.totals.views, 25);
  assert.equal(data.totals.visitors, 10);
});

test('one write a second to the same key, the limit Cloudflare sets, loses no visit', async () => {
  const store = fakeKV();
  const lastWrite = new Map();
  const strict = { ...store, put: async (key, ...rest) => {
    if (Date.now() - (lastWrite.get(key) ?? -Infinity) < 1000) throw new Error('KV PUT failed: 429 Too Many Requests');
    lastWrite.set(key, Date.now());
    return store.put(key, ...rest);
  } };
  for (let index = 0; index < 6; index += 1) {
    const response = await analyticsEventRequest({ request: visit({ visitorId: 'same-visitor' }), env: { ENGAGE: strict } });
    assert.equal(response.status, 200);
  }
  const data = await report(strict);
  assert.equal(data.totals.views, 6);
  assert.equal(data.totals.visitors, 1);
});

test('daily records written before the change still count, alongside new visits', async () => {
  const store = fakeKV();
  const day = today();
  await store.put(`analytics:v1:day:${day}`, JSON.stringify({ schema: 1, day, views: 3, visitors: { aaa: 1, bbb: 1 }, paths: { '/writing/live/': 2, '/about/': 1 }, countries: { US: 3 }, regions: { 'US / Florida': 3 }, referrers: { Direct: 3 }, campaigns: {}, devices: { Desktop: 3 } }));
  await analyticsEventRequest({ request: visit({ visitorId: 'visitor-new', cf: { country: 'US', region: 'Florida' } }), env: { ENGAGE: store } });
  await analyticsEventRequest({ request: visit({ path: '/about/', visitorId: 'visitor-new', cf: { country: 'US', region: 'Florida' } }), env: { ENGAGE: store } });
  const data = await report(store);
  assert.equal(data.totals.views, 5);
  assert.equal(data.totals.visitors, 3);
  assert.deepEqual(data.topPaths, [{ label: '/writing/live/', value: 3 }, { label: '/about/', value: 2 }]);
  assert.deepEqual(data.countries, [{ label: 'US', value: 5 }]);
  assert.deepEqual(data.days.at(-1), { day, views: 5, visitors: 3 });
});

test('more visits than one key listing holds are all counted', async () => {
  const store = fakeKV({ pageSize: 7 });
  for (let index = 0; index < 20; index += 1) await analyticsEventRequest({ request: visit({ visitorId: `visitor-${index}` }), env: { ENGAGE: store } });
  store.calls.list = 0;
  const data = await report(store);
  assert.equal(data.totals.views, 20);
  assert.equal(data.totals.visitors, 20);
  assert.equal(store.calls.list, 3, 'twenty keys at seven a page take three listings');
});

test('only the days asked for are counted', async () => {
  const store = fakeKV();
  const day = today();
  const otherDay = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  await analyticsEventRequest({ request: visit(), env: { ENGAGE: store } });
  await store.put(`${VISITS}${otherDay}:00000000-0000-4000-8000-000000000000`, '{"p":"/old/"}', { metadata: { p: '/old/', c: 'US', r: 'US', f: 'Direct', d: 'Desktop' } });
  const oneDay = await report(store, 1);
  assert.equal(oneDay.totals.views, 1);
  assert.deepEqual(oneDay.days, [{ day, views: 1, visitors: 0 }]);
  const week = await report(store, 7);
  assert.equal(week.totals.views, 2);
  assert.equal(week.days.find((entry) => entry.day === otherDay).views, 1);
});

test('a visit too long for key metadata is still counted', async () => {
  const store = fakeKV();
  // Three-byte characters: three fields of 120 of them pass the 1024-byte limit.
  const long = '水'.repeat(200);
  const request = visit({ path: `/${long}`.slice(0, 170), search: `?utm_campaign=${encodeURIComponent(long)}`, visitorId: 'visitor-1', cf: { country: 'US', region: long } });
  const response = await analyticsEventRequest({ request, env: { ENGAGE: store } });
  assert.equal(response.status, 200);
  const [record] = [...store.records.values()];
  assert.equal(record.metadata, null, 'details over the metadata limit stay in the value');
  const data = await report(store);
  assert.equal(data.totals.views, 1);
  assert.equal(data.totals.visitors, 1);
  assert.equal(data.topPaths[0].value, 1);
  assert.equal(data.campaigns[0].value, 1);
});

test('a store that refuses the write answers 503 instead of crashing', async () => {
  const store = { put: async () => { throw new Error('KV PUT failed: 429 Too Many Requests'); } };
  const errors = [];
  const original = console.error;
  console.error = (...parts) => errors.push(parts.join(' '));
  try {
    const response = await analyticsEventRequest({ request: visit(), env: { ENGAGE: store } });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, stored: false });
  } finally {
    console.error = original;
  }
  assert.equal(errors.length, 1, 'the failure is logged');
});

test('a key listing that fails is reported, not hidden', async () => {
  const store = fakeKV();
  await analyticsEventRequest({ request: visit(), env: { ENGAGE: store } });
  const broken = { ...store, list: async () => { throw new Error('KV LIST failed'); } };
  const original = console.error;
  console.error = () => {};
  try {
    const data = await report(broken);
    assert.equal(data.complete, false);
    assert.equal(data.totals.views, 0);
  } finally {
    console.error = original;
  }
});

test('paths under the studio and the private routes are not recorded', async () => {
  const store = fakeKV();
  for (const path of ['/admin/analytics/', '/api/ideas']) {
    const response = await analyticsEventRequest({ request: visit({ path }), env: { ENGAGE: store } });
    assert.deepEqual(await response.json(), { ok: true, ignored: true });
  }
  assert.equal(store.records.size, 0);
});
