import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const component = fs.readFileSync('src/components/ArticleEngage.astro', 'utf8');
const essay = fs.readFileSync('src/pages/writing/[slug].astro', 'utf8');
const recovered = fs.readFileSync('src/pages/[...path].astro', 'utf8');

test('every article template mounts the engagement bar at the top and the response block at the end', () => {
  for (const [name, source] of [['writing/[slug]', essay], ['[...path]', recovered]]) {
    assert.match(source, /<ArticleEngage part="top"/, `${name} needs the top bar`);
    assert.match(source, /<ArticleEngage part="end"/, `${name} needs the closing block`);
    assert.doesNotMatch(source, /<ArticleResponse \/>/, `${name} should not use the old response block`);
  }
});

test('the bar offers clap, comment, LinkedIn, Facebook, copy link and print', () => {
  assert.match(component, /https:\/\/www\.linkedin\.com\/sharing\/share-offsite\/\?url=/);
  assert.match(component, /https:\/\/www\.facebook\.com\/sharer\/sharer\.php\?u=/);
  for (const hook of ['data-clap', 'data-comment-jump', 'data-copy-link', 'data-print-article', 'data-share-toggle']) {
    assert.match(component, new RegExp(hook), `${hook} is missing`);
  }
  assert.match(component, /navigator\.share/, 'phones should get the system share sheet');
  assert.match(component, /navigator\.clipboard\.writeText/, 'copy link needs the clipboard');
});

test('share links open safely and every control has a label and a full-size touch target', () => {
  const external = [...component.matchAll(/<a [^>]*target="_blank"[^>]*>/g)].map(match => match[0]);
  assert.ok(external.length >= 6);
  for (const link of external) assert.match(link, /rel="noopener noreferrer"/);
  assert.match(component, /\.engage-btn\{[^}]*min-height:44px/);
  assert.match(component, /\.engage-round\{[^}]*width:48px;height:48px/);
  for (const label of ['Clap for this article', 'Share on LinkedIn', 'Share on Facebook', 'Copy link', 'Print this article']) {
    assert.match(component, new RegExp(`aria-label="${label}"`));
  }
});

test('claps and comments talk to the public engagement routes, and comments say they are reviewed first', () => {
  assert.match(component, /\/engage\/reactions/);
  assert.match(component, /\/engage\/comments\?article=/);
  assert.match(component, /\/community\/comments/);
  assert.match(component, /Comments appear after Hardeep reads them/);
  assert.match(component, /const MAX = 10;/);
});

test('printing an article hides the engagement controls and respects reduced motion', () => {
  assert.match(component, /@media print\{[\s\S]*\.engage-top,\.engage-rail,\.engage-toast,\.engage-end,\.engage-discussion\{display:none!important\}/);
  assert.match(component, /body\.print-article/);
  assert.match(component, /prefers-reduced-motion:reduce/);
});

test('nothing on the site links to Instagram or offers an Instagram share button', () => {
  // Instagram is set aside for now, at the author's request (2026-12-16).
  const files = fs.readdirSync('src', { recursive: true }).map(name => `src/${name}`).filter(name => /\.(astro|js|mjs|ts|css|json)$/.test(name));
  assert.ok(files.length > 20, 'the scan should cover the site source');
  for (const file of files) {
    const source = fs.readFileSync(file, 'utf8');
    assert.ok(!/instagram\.com/i.test(source), `${file} links to Instagram`);
    assert.ok(!/data-share-instagram|Share on Instagram|on Instagram/i.test(source), `${file} offers or points to Instagram`);
  }
});

test('signed-out readers are offered LinkedIn, Google and an emailed code, and are told who sees their email', () => {
  const start = component.indexOf('<section class="engage-discussion"');
  const section = component.slice(start, component.indexOf('</section>', start));
  const labels = ['Continue with LinkedIn', 'Continue with Google', 'Email me a code'];
  for (const label of labels) assert.ok(section.includes(label), `${label} is missing`);
  assert.deepEqual([...labels].sort((a, b) => section.indexOf(a) - section.indexOf(b)), labels, 'LinkedIn, then Google, then email');
  assert.ok(section.includes('Hardeep sees your name and email. Your email is never shown on the site.'));
  for (const provider of ['linkedin', 'google']) {
    assert.ok(section.includes('href={`/community/login?provider=' + provider + '&article=${encodeURIComponent(article)}`}'), `${provider} link`);
  }
  assert.doesNotMatch(component, /\/community\/login\?article=/, 'the old single sign-in link is gone');

  // Each way in starts hidden and is shown only when the site says it is switched on.
  const ways = [...section.matchAll(/<(?:a|button)[^>]*data-signin-way="(\w+)"[^>]*>/g)];
  assert.deepEqual(ways.map(match => match[1]), ['linkedin', 'google', 'email']);
  for (const [tag] of ways) {
    assert.match(tag, / hidden>$/);
    assert.match(tag, /class="engage-btn"/);
  }
  assert.match(component, /way\.hidden = !providers\[way\.dataset\.signinWay!\]/);
  assert.match(component, /fetch\('\/community\/session'/);
  // The conversation and the links to it start hidden, and appear only once a way to sign in is switched on.
  assert.match(component, /<section class="engage-discussion" id="comments"[^>]* hidden>/);
  assert.equal([...component.matchAll(/<a class="engage-(?:btn|round)" href="#comments" data-comment-jump[^>]* hidden>/g)].length, 2);
  assert.match(component, /if \(showSignedOut\(session\.providers \|\| \{\}, [^;]+\)\) openDiscussion\(\);/);
  assert.match(component, /if \(session\.authenticated\) \{ showSignedIn\(session\); openDiscussion\(\); return; \}/);
  assert.doesNotMatch(component, /Comments are not open yet/);
  // Comments are fetched when the reader gets near them, not on every page view.
  assert.match(component, /new IntersectionObserver\(/);
  assert.doesNotMatch(component, /loadComments\(\)\.then/);

  // The emailed code: two steps, in place, with the right keyboards on a phone.
  assert.match(section, /<input id="signin-email" name="email" type="email" inputmode="email" autocomplete="email"/);
  assert.match(section, /<input id="signin-code"[^>]*name="code" inputmode="numeric" autocomplete="one-time-code"/);
  assert.match(component, /post\('\/community\/email\/start', \{ email, article \}\)/);
  assert.match(component, /post\('\/community\/email\/verify', \{ email: codeEmail, code: [^}]+, name: [^}]+\}\)/);
  for (const input of section.matchAll(/<(?:input|textarea) [^>]*>/g)) {
    const id = /id="([^"]+)"/.exec(input[0])[1];
    assert.ok(section.includes(`<label for="${id}">`), `${id} needs a visible label`);
  }

  // Signed in: the name, a way out, and the comment form.
  assert.match(section, /Signed in as <\/span><strong data-reader-name><\/strong>/);
  assert.match(section, /<button type="button" class="engage-link" data-signout>Sign out<\/button>/);
  assert.match(component, /fetch\('\/community\/signout', \{ method: 'POST' \}\)/);
  assert.match(section, /<form class="engage-form" data-comment-form hidden>/);
});

test('the sign-in controls announce what happens, are easy to hit and to see, and fit a small phone', () => {
  assert.match(component, /<p class="engage-status" data-signin-status role="status" aria-live="polite"><\/p>/);
  assert.match(component, /<p class="engage-status" data-comment-status role="status" aria-live="polite">/);
  assert.match(component, /\.engage-form input,\.engage-form textarea\{[^}]*min-height:44px/);
  assert.match(component, /\.engage-link\{[^}]*min-height:44px/);
  assert.match(component, /\.engage-form input:focus-visible,\.engage-form textarea:focus-visible,\.engage-link:focus-visible\{outline:2px solid var\(--accent\)/);
  assert.match(component, /\.engage-btn:focus-visible[^{]*\{outline:2px solid var\(--accent\)/);
  // Hidden really hides, even though these blocks set their own display.
  assert.match(component, /\.engage-discussion \[hidden\],\.engage-discussion\[hidden\],\.engage \[data-comment-jump\]\[hidden\]\{display:none!important\}/);
  // On a narrow screen each way to sign in takes a full row, so nothing is cut off at 320px.
  assert.match(component, /@media \(max-width:640px\)\{[\s\S]*\.engage-ways \.engage-btn\{flex:1 1 100%;justify-content:center\}/);
  assert.match(component, /\.engage-ways\{display:flex;flex-wrap:wrap/);
  // Inputs at 16px keep phones from zooming in when a field is tapped.
  assert.match(component, /\.engage-form input,\.engage-form textarea\{[^}]*font:16px/);
});

test('the local preview shows every way to sign in, clearly marked as not working', () => {
  assert.match(component, /const localPreview = import\.meta\.env\.DEV;/);
  assert.match(component, /showSignedOut\(\{ linkedin: true, google: true, email: true \}\)/);
  assert.match(component, /Preview only\. These buttons show the design\. Sign-in works on the live site\./);
  assert.match(component, /way\.setAttribute\('aria-disabled', 'true'\)/);
  // In preview nothing is sent anywhere.
  const preview = component.slice(component.indexOf('if (local) { codeEmail = email;'), component.indexOf("busy(emailForm, true); tell('Sending your code"));
  assert.ok(preview.includes('return;'), 'the preview stops before any request');
});

test('the clap count stays blank until someone has clapped', () => {
  assert.match(component, /el\.textContent = shown > 0 \? String\(shown\) : '';/);
  assert.match(component, /\.engage-count:empty\{display:none\}/);
});

test('nothing a reader sees uses a long dash', () => {
  assert.doesNotMatch(component, /[\u2013\u2014]/);
});
