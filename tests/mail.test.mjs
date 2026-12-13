import test from 'node:test';
import assert from 'node:assert/strict';
import {hash,messages} from '../scripts/newsletter/mail.mjs';
const email='reader@example.com';
const m=hash(email);
const user={email,id:crypto.randomUUID(),createdAt:new Date().toISOString(),confirm:crypto.randomUUID(),stop:crypto.randomUUID(),consentVersion:'systems-lens-v1',state:'pending'};
const active={...user,state:'active',confirmedAt:user.createdAt};
const article={url:'https://hardeepanand.com/writing/test-article/',title:'A <test>',summary:'Escaped & private',date_published:user.createdAt};
test('opt-outs, expired or unauthorized requests never yield mail',()=>{
 for(const record of [{...user,state:'stopped',stop:undefined},{...user,consentVersion:'other'},{...user,createdAt:'2026-01-01T00:00:00Z'}])assert.deepEqual(messages(m,record,[article]),[]);
 assert.equal(messages(m,user,[article]).length,1);
 assert.match(messages(m,user,[])[0].html,/#confirm/);
});
test('only new public essays, one welcome and deterministic receipts',()=>{
 const mails=messages(m,active,[article,{...article,url:'https://hardeepanand.com/writing/vital-signs/'},{...article,date_published:'2000-01-01'},{...article,url:'https://example.com/'}]);
 assert.equal(mails.length,2);
 assert.equal(mails[0].key,messages(m,active,[])[0].key);
 assert.match(mails[1].html,/&lt;test&gt;/);
 assert.ok(mails.every(mail=>mail.html.includes('#stop/')&&!mail.html.includes('#confirm/')));
});
