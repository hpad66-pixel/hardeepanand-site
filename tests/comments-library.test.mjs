import test from 'node:test';
import assert from 'node:assert/strict';
import {listComments,postComment,readerIdentity} from '../src/server/comments.js';
import {publishedArticles} from '../src/server/articles.js';
import {readingLibrary} from '../src/lib/reading-library.js';
import {READER_SECRET} from './engagement-fakes.mjs';
test('public discussion recognizes every published essay and excludes drafts',async()=>{
 const queried=[];
 const env={READER_SESSION_SECRET:READER_SECRET,ENGAGE:{list:async({prefix})=>{queried.push(prefix);return {keys:[],list_complete:true};}}};
 const ask=(article,route='/api/comments')=>listComments({request:new Request(`https://hardeepanand.com${route}?article=${encodeURIComponent(article)}`),env});
 const published=Object.keys(publishedArticles);
 // The list is no longer five hand-picked essays: it is whatever the site has published.
 assert.deepEqual(published.sort(),readingLibrary(true).map(post=>post.slug).sort());
 for(const slug of ['vital-signs','data-governance','fifty-steps-back','adapt-dont-pivot','in-your-head','nature-already-has-the-math'])assert(published.includes(slug),`${slug} should accept comments`);
 for(const slug of published){
  for(const route of ['/api/comments','/engage/comments']){
   const response=await ask(slug,route);
   assert.equal(response.status,200);assert.deepEqual(await response.json(),{comments:[],cursor:null});
  }
  assert(queried.includes(`comments/v1/${slug}/`));
  // The page address works too and reads the same stored thread.
  queried.length=0;
  assert.equal((await ask(publishedArticles[slug])).status,200);
  assert.deepEqual(queried,[`comments/v1/${slug}/`]);
 }
 const drafts=readingLibrary(false).filter(post=>post.status!=='PUBLISHED').map(post=>post.slug);
 for(const slug of [...drafts,'governance-at-operating-speed-unpublished','not-a-published-article'])assert.equal((await ask(slug)).status,404,`${slug} must not accept comments`);
 assert.equal((await ask('vital-signs','/engage/comments')).headers.get('Cache-Control'),'no-store');
 assert.equal((await listComments({request:new Request('https://hardeepanand.com/engage/comments?article=vital-signs'),env:{ENGAGE:env.ENGAGE}})).status,503);
});
test('expanded comments retain the verified-reader boundary',async()=>{
 const env={READER_SESSION_SECRET:READER_SECRET,ACCESS_AUD:'private-studio',ENGAGE:{put:()=>{throw Error('Must not write');}}};
 const request=new Request('https://hardeepanand.com/community/comments',{method:'POST',headers:{Origin:'https://hardeepanand.com','Content-Type':'application/json'},body:JSON.stringify({article:'adapt-dont-pivot',name:'Reader',body:'Hello'})});
 assert.equal((await postComment({request,env})).status,401);
 assert.equal(await readerIdentity(request,env),null);
 assert.equal(await readerIdentity(request,{ACCESS_AUD:'private-studio'}),null);
});
