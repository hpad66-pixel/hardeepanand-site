import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('page visits are sent to a public route, not one behind the studio sign-in', async () => {
  const layout = fs.readFileSync('src/layouts/Base.astro', 'utf8');
  assert.ok(layout.includes("'/engage/visit'"), 'the page should report visits to /engage/visit');
  assert.ok(!layout.includes("'/api/analytics/event'"), '/api/* is behind sign-in on the live site, so visits sent there are never counted');
  const routes = JSON.parse(fs.readFileSync('public/_routes.json', 'utf8'));
  assert.ok(routes.include.includes('/engage/*'), '/engage/* must be routed to Functions');
  const visit = await import('../functions/engage/visit.js');
  const legacy = await import('../functions/api/analytics/event.js');
  assert.equal(typeof visit.onRequestPost, 'function');
  assert.equal(visit.onRequestPost, legacy.onRequestPost, 'both routes record a visit the same way');
});

test('a visit posted to the public route is counted', async () => {
  const { onRequestPost } = await import('../functions/engage/visit.js');
  const store = new Map();
  const env = { ENGAGE: { get: async (key, type) => { const v = store.get(key); return v == null ? null : type === 'json' ? JSON.parse(v) : v; }, put: async (key, value) => { store.set(key, value); } } };
  const request = new Request('https://hardeepanand.com/engage/visit', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://hardeepanand.com', 'cf-ipcountry': 'US', 'user-agent': 'Mozilla/5.0 test' }, body: JSON.stringify({ path: '/writing/vital-signs/', referrer: '', title: 'Vital Signs' }) });
  const response = await onRequestPost({ request, env });
  assert.ok(response.status < 300, `expected the visit to be accepted, got ${response.status}`);
  assert.ok([...store.keys()].some(key => key.startsWith('analytics:v2:visit:')), 'the visit should be written under a key of its own');
});

test('a browser driven by a script is not counted as a reader', () => {
  const layout = fs.readFileSync('src/layouts/Base.astro', 'utf8');
  const script = layout.slice(layout.indexOf("var key = 'ha-visitor-v1'") - 400, layout.indexOf("navigator.sendBeacon('/engage/visit'"));
  assert.match(script, /if \(navigator\.webdriver\) return;/, 'the visit script should stop before it reports anything');
});
