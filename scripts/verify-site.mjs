import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const html=files(root).filter(f=>f.endsWith('.html'));
const problems=[];
for(const file of html){
 const content=readFileSync(file,'utf8');
 if(!file.includes('/admin/')) {
  for(const pattern of [/localhost:4399/,/onsubmit="return false/,/Placeholders\. Your real/])if(pattern.test(content))problems.push(`${file}: unfinished public behavior`);
  assert.match(content,/<title>[^<]+<\/title>/);assert.match(content,/<meta name="description"/);
 }
 const route=path.relative(root,file).replace(/index\.html$/,'');
 for(const match of content.matchAll(/(?:href|src)="([^"<>]+)"/g)){
  const value=match[1];if(/^(?:https?:|mailto:|data:|blob:|\/cdn-cgi\/)/.test(value))continue;
  const url=new URL(value,`https://hardeepanand.com/${route}`);
  let target=path.join(root,decodeURIComponent(url.pathname));
  const candidates=[target,path.join(target,'index.html')];
  candidates.push(path.resolve('functions', `.${url.pathname}.js`));
  if(target.endsWith('.html'))candidates.push(path.join(target.slice(0,-5),'index.html'));
  const found=candidates.find(c=>existsSync(c)&&!c.endsWith(path.sep));
  if(!found)problems.push(`${route}: missing ${value}`);
 }
}
const feed=JSON.parse(readFileSync(path.join(root,'feed.json'),'utf8'));
assert(feed.items.length>0);for(const item of feed.items)assert(item.content_html||item.content_text,`Feed item lacks content: ${item.url}`);
const sitemap=readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const [,url] of sitemap.matchAll(/<loc>(https:\/\/hardeepanand.com\/(?:writing|climb)\/[^/]+\/)<\/loc>/g))assert(feed.items.some(item=>item.url===url),`Published essay missing from feed: ${url}`);
assert(!sitemap.includes('/lexicon/')&&!sitemap.includes('/minute/'));
assert(!feed.items.some(item=>/\/(lexicon|minute)\//.test(item.url)));
assert.equal(new Set(feed.items.map(i=>i.id)).size,feed.items.length,'Duplicate feed IDs');
assert(!readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/admin/'));
if(problems.length){console.error(problems.join('\n'));process.exit(1);}
console.log(`Verified ${html.length} rendered pages, internal links and assets, ${feed.items.length} feed entries, and sitemap exclusions.`);

// Check the rendered public routes without contacting Eden or submitting forms.
const signupId = '3dec1d69-bb6a-40cf-a90b-e11311908a97';
const inquiryUrl = 'https://connect.hardeepanand.com/form/form-2';
for (const file of html) {
  const route = '/' + path.relative(root, file).replace(/index\.html$/, '');
  if (route.startsWith('/admin/')) continue;
  const page = readFileSync(file, 'utf8');
  if (['/', '/follow/'].includes(route) || page.includes('data-reader-signup')) {
    assert.equal(page.split(`data-eden-signup="${signupId}"`).length, 2, route);
    assert.ok(page.includes(`href="https://api.eden.so/embed/signup/${signupId}"`), route);
    assert.ok(page.includes('src="https://api.eden.so/embed/signup.js"'), route);
  }
  if (page.includes('class="apas-signature"') || route === '/writing/head-in-the-clouds-is-not-an-insult/') {
    assert.ok(page.includes(`class="apas-inquiry-link" href="${inquiryUrl}"`), route);
    assert.ok(page.includes('class="apas-email" href="mailto:hardeep@apas.ai?subject='), route);
    assert.ok(page.includes('joins The Systems Lens mailing list'), route);
  }
  if (route === '/work/') {
    assert.ok(page.includes(`href="mailto:hardeep@apas.ai?subject=${encodeURIComponent('Let’s work together')}"`), route);
  }
}
