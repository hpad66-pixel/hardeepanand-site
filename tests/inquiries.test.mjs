import test from 'node:test';
import assert from 'node:assert/strict';
import {submitInquiry,inquiryStatus} from '../src/server/inquiries.js';
const data={id:'21a073c6-8ecb-4d91-96ca-526bf0891ffb',name:'Integration test',email:'test@example.com',company:'Example',message:'A test inquiry',consent:true,articlePath:'/writing/fifty-steps-back/'};
function setup(){const stored=new Map(),kv=new Map();return {stored,env:{IDEAS:{get:async k=>stored.has(k)?{json:async()=>JSON.parse(stored.get(k))}:null,put:async(k,v,o)=>{if(o?.onlyIf&&stored.has(k))return null;stored.set(k,v);return {etag:'test'};}},ENGAGE:{get:async k=>kv.get(k),put:async(k,v)=>kv.set(k,v)},APAS_CRM_API_KEY:'server-secret',APAS_ORGANIZATION_ID:'org-test',APAS_SITE_ID:'site-test',CF_ACCESS_CLIENT_ID:'access-id',CF_ACCESS_CLIENT_SECRET:'access-secret'}};}
const req=(body=data,origin='https://hardeepanand.com')=>new Request('https://hardeepanand.com/api/inquiries',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
test('unconfigured form and invalid submissions cannot reach CRM',async()=>{
 assert.equal((await inquiryStatus({env:{}}).json()).ready,false);
 const {env,stored}=setup();let called=0;const fetcher=()=>{called++;throw Error();};
 for(const [body,origin,status] of [[data,'https://evil.example',403],[{...data,consent:false},undefined,400],[null,undefined,400],[{...data,message:'x'.repeat(17000)},undefined,413]])assert.equal((await submitInquiry({request:req(body,origin),env},fetcher)).status,status);
 assert.equal(called,0);assert.equal(stored.size,0);
});
test('inquiries are saved before delivery, retain source and consent, and replay safely',async()=>{
 const {env,stored}=setup();let calls=0;
 const fetcher=async(url,options)=>{calls++;assert.equal(stored.size,1);assert.equal(url,'https://apascrm.com/api/v1/partner/contact-candidates');assert.equal(options.redirect,'manual');const body=JSON.parse(options.body);assert.equal(body.context.siteId,'site-test');assert.equal(body.metadata.articleUrl,'https://hardeepanand.com/writing/fifty-steps-back/');assert.equal(body.consent.recorded,true);return new Response(JSON.stringify({data:{candidateId:'candidate-test'}}),{status:202});};
 assert.equal((await submitInquiry({env,request:req()},fetcher)).status,202);
 assert.equal((await submitInquiry({env,request:req()},fetcher)).status,202);assert.equal(calls,1);
 assert.equal((await submitInquiry({env,request:req({...data,message:'changed'})},fetcher)).status,409);
});
test('CRM redirects do not produce success and saved notes can retry',async()=>{
 const {env,stored}=setup();assert.equal((await submitInquiry({env,request:req()},async()=>new Response(null,{status:302}))).status,502);assert.equal(stored.size,1);
 assert.equal((await submitInquiry({env,request:req()},async()=>new Response(JSON.stringify({data:{candidateId:'receipt'}}),{status:202}))).status,202);
});

test('academy inquiries retain learning intent and article context',async()=>{
 const {env}=setup();let payload;
 const response=await submitInquiry({env,request:req({...data,articlePath:'/climb/adapt-dont-pivot/',interest:'advisory'})},async(url,options)=>{payload=JSON.parse(options.body);return new Response(JSON.stringify({data:{candidateId:'academy-test'}}),{status:202});});
 assert.equal(response.status,202);
 assert.equal(payload.metadata.interest,'academy-learning');
 assert.equal(payload.context.campaign,'/climb/adapt-dont-pivot/');
 assert.equal(payload.metadata.message,data.message);
});

test('governance article inquiries retain the broader implementation interest',async()=>{
 const {env}=setup();let payload;
 const response=await submitInquiry({env,request:req({...data,articlePath:'/writing/governance-at-operating-speed/'})},async(url,options)=>{payload=JSON.parse(options.body);return new Response(JSON.stringify({data:{candidateId:'governance-test'}}),{status:202});});
 assert.equal(response.status,202);
 assert.equal(payload.metadata.interest,'governance-implementation');
 assert.equal(payload.context.campaign,'/writing/governance-at-operating-speed/');
 assert.equal(payload.metadata.message,data.message);
});

test('AI access article inquiries route to knowledge access',async()=>{
 const {env}=setup();let payload;
 const response=await submitInquiry({env,request:req({...data,articlePath:'/writing/the-question-missing-from-the-ai-jobs-debate/'})},async(url,options)=>{payload=JSON.parse(options.body);return new Response(JSON.stringify({data:{candidateId:'knowledge-access-test'}}),{status:202});});
 assert.equal(response.status,202);
 assert.equal(payload.metadata.interest,'knowledge-access');
 assert.equal(payload.context.campaign,'/writing/the-question-missing-from-the-ai-jobs-debate/');
});

test('vital signs inquiries route to measurement readiness',async()=>{
 const {env}=setup();let payload;
 const response=await submitInquiry({env,request:req({...data,articlePath:'/writing/vital-signs/'})},async(url,options)=>{payload=JSON.parse(options.body);return new Response(JSON.stringify({data:{candidateId:'measurement-test'}}),{status:202});});
 assert.equal(response.status,202);
 assert.equal(payload.metadata.interest,'measurement-readiness');
 assert.equal(payload.context.campaign,'/writing/vital-signs/');
});

import {submitSubscription} from '../src/server/inquiries.js';
test('reader opt-in is consented CRM staging, never claimed as an external subscription',async()=>{
 const {env}=setup();let payload,calls=0;
 const reader={...data,articlePath:'/',message:'must not override server intent'};
 const fetcher=async(url,options)=>{calls++;payload=JSON.parse(options.body);return new Response(JSON.stringify({data:{candidateId:'reader-test'}}),{status:202});};
 assert.equal((await submitSubscription({env,request:req({...reader,consent:false})},fetcher)).status,400);
 assert.equal(calls,0);
 assert.equal((await submitSubscription({env,request:req(reader)},fetcher)).status,202);
 assert.equal(payload.metadata.form,'systems-lens-reader');
 assert.equal(payload.metadata.interest,'reader-connection');
 assert.equal(payload.metadata.followStatus,'requested');
 assert.equal(payload.metadata.followChannel,'apas');
 assert.match(payload.consent.reference,/Website follow request/);
 assert.equal(payload.context.campaign,'/');
 assert(!payload.metadata.message.includes('must not override'));
 assert.equal((await submitSubscription({env,request:req(reader)},fetcher)).status,202);
 assert.equal(calls,1);
 assert.equal((await submitInquiry({env,request:req(reader)},fetcher)).status,400);
});
test('reader signups do not claim success for CRM redirects or missing credentials',async()=>{
 const {env}=setup();const reader={...data,articlePath:'/'};
 assert.equal((await submitSubscription({env:{},request:req(reader)})).status,503);
 assert.equal((await submitSubscription({env,request:req(reader)},async()=>new Response(null,{status:302}))).status,502);
});
test('newsletter stores explicit consent once per email after CRM acceptance', async()=>{
 const {env,stored}=setup();
 const reader={...data,articlePath:'/guides/data/',newsletter:'systems-lens-v1'};
 const submit=(fields={})=>submitSubscription({env,request:req({...reader,...fields})},async()=>Response.json({data:{candidateId:'test'}},{status:202}));
 for(const fields of [{consent:false},{website:'spam'},{articlePath:'/admin/'}]) assert.equal((await submit(fields)).status,400);
 assert.equal(stored.size,0);
 for(const articlePath of ['/guides/data/','/','/follow/','/guides/','/guides/stool/','/guides/audit/']){
  assert.equal((await (await submit({articlePath,id:crypto.randomUUID()})).json()).pending,true);
  env.ENGAGE.get=async()=>null;
 }
 const records=[...stored].filter(([k])=>k.startsWith('newsletter/'));
 assert.equal(records.length,1);
 assert.equal(JSON.parse(records[0][1]).source,'/guides/data/');
});
test('newsletter actions require the right private link and stale requests cannot reopen an opt-out',async()=>{
 const {env,stored}=setup();
 const reader={...data,articlePath:'/follow/',newsletter:'systems-lens-v1'};
 const post=body=>submitSubscription({env,request:req(body)},async()=>Response.json({data:{candidateId:'ok'}},{status:202}));
 assert.equal((await post(reader)).status,202);
 const key=[...stored.keys()].find(k=>k.startsWith('newsletter/'));
 const member=key.split('/')[2].split('.')[0];
 const entry=JSON.parse(stored.get(key));
 assert.equal(entry.state,'pending');
 const allow={member,action:'confirm',token:entry.confirm};
 const stop={member,action:'stop',token:entry.stop};
 assert.equal((await post({...allow,token:entry.stop})).status,400);
 assert.equal((await post({...stop,action:'other'})).status,400);
 env.IDEAS.put=async(k,v)=>{stored.set(k,v);return {etag:'new'};};
 assert.equal((await (await post(allow)).json()).state,'active');
 assert.equal((await post(allow)).status,400);
 assert.equal((await (await post(stop)).json()).state,'stopped');
 await post(reader);
 assert.equal(JSON.parse(stored.get(key)).state,'stopped');
 assert.equal((await post(allow)).status,400);
 await new Promise(r=>setTimeout(r,4));
 await post({...reader,id:crypto.randomUUID()});
 assert.equal(JSON.parse(stored.get(key)).state,'pending');
 assert.equal((await post(stop)).status,400);
});
test('a delayed CRM cannot prevent double opt-in',async()=>{
 const {env,stored}=setup();
 const reader={...data,articlePath:'/follow/',newsletter:'systems-lens-v1'};
 let background;
 const res=await submitSubscription({env,request:req(reader),waitUntil:job=>{background=job}},async()=>{throw Error('CRM offline')});
 assert.equal((await res.json()).pending,true);
 assert.equal((await background).status,502);
 assert.equal(JSON.parse([...stored].find(([key])=>key.startsWith('newsletter/'))[1]).state,'pending');
});
