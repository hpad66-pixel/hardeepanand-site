import {enroll,manage} from './newsletter.js';
const endpoint = 'https://apascrm.com/api/v1/partner/contact-candidates';
const json = (status, data) => new Response(JSON.stringify(data), {status, headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export const configured = env => !!(env.IDEAS && env.ENGAGE && env.APAS_CRM_API_KEY && env.APAS_ORGANIZATION_ID && env.APAS_SITE_ID && env.CF_ACCESS_CLIENT_ID && env.CF_ACCESS_CLIENT_SECRET);
export function inquiryStatus({env}) { return json(200,{ready:configured(env)}); }
const interestForArticle = (articlePath, subscription) => {
  if (subscription) return 'reader-connection';
  if (articlePath === '/writing/governance-at-operating-speed/' || articlePath === '/writing/governance-must-live-inside-the-work/') return 'governance-implementation';
  if (articlePath === '/climb/adapt-dont-pivot/') return 'academy-learning';
  if (articlePath === '/writing/the-question-missing-from-the-ai-jobs-debate/') return 'knowledge-access';
  if (articlePath === '/writing/vital-signs/') return 'measurement-readiness';
  if (articlePath.startsWith('/writing/')) return 'data-readiness';
  return 'advisory';
};
export async function submitInquiry({request,env,waitUntil}, fetcher=fetch, kind='inquiry') {
  const subscription=kind==='subscription';
  if(!configured(env) && !(subscription && env.IDEAS && env.ENGAGE)) return json(503,{error:'Online delivery is unavailable. Please use the email link.'});
  if(request.headers.get('Origin')!==new URL(request.url).origin) return json(403,{error:'Please submit from this website.'});
  if(!request.headers.get('Content-Type')?.startsWith('application/json')) return json(415,{error:'Invalid submission format.'});
  const reader=request.body?.getReader(); if(!reader)return json(400,{error:'Missing note.'});
  let size=0,chunks=[];for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16000){await reader.cancel();return json(413,{error:'Please shorten your note.'});}chunks.push(value);}
  let input;try{const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}input=JSON.parse(new TextDecoder().decode(bytes));}catch{return json(400,{error:'Invalid submission.'});}
  if(!input || typeof input!=='object' || Array.isArray(input))return json(400,{error:'Invalid submission.'});
  if(subscription && input.action) return manage(env.IDEAS,input);
  if(input.website)return json(400,{error:'Unable to accept this submission.'});
  const clean=(v,max)=>typeof v==='string'&&v.trim().length<=max?v.trim():null;
  const newsletter = subscription && input.newsletter === 'systems-lens-v1';
  if(!newsletter && !configured(env))return json(503,{error:'Delivery unavailable.'});
  const allowedSource = newsletter
    ? /^\/(?:follow\/|guides\/(?:data\/|audit\/|stool\/)?)?$/.test(input.articlePath)
    : input.articlePath === '/';
  const name=clean(input.name,100),email=clean(input.email,254),company=clean(input.company||'',150),message=newsletter?'Subscribe to The Systems Lens email newsletter.':subscription?'Reader asked to be notified about new Systems Lens essays and related APAS ideas.':clean(input.message,4000),articlePath=clean(input.articlePath,200);
  if(!name||!email||(newsletter&&!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email))||!/^\S+@\S+\.\S+$/.test(email)||company===null||!message||input.consent!==true||!(subscription ? allowedSource : /^\/(writing|climb)\/[a-z0-9-]+\/$/.test(articlePath||''))||!/^\w{8}-\w{4}-4\w{3}-[89ab]\w{3}-\w{12}$/i.test(input.id||'')) return json(400,{error:'Please provide your name, email, note, and permission to respond.'});
  const submission={id:input.id,name,email,company,message,articlePath,consent:true,...(newsletter?{newsletter:input.newsletter}:{}),...(subscription?{kind}: {})};
  const key=`website-inquiries/v1/${input.id}.json`;
  const existing=await env.IDEAS.get(key);let record=existing?await existing.json():null;
  if(record && JSON.stringify(record.submission)!==JSON.stringify(submission)) return json(409,{error:'This note changed. Please reload before submitting it again.'});
  // Keep a private, deduplicated list separate from general CRM inquiries.
  // A retry after a CRM receipt can complete a failed list write.
  async function finish(createdAt) {
    if (!newsletter) return json(202,{accepted:true});
    const normalized = email.toLowerCase();
    const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(normalized));
    const keyHash = Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    await enroll(env.IDEAS,'newsletter/v1/'+keyHash+'.json',{
      name, email:normalized, source:articlePath, consentVersion:input.newsletter, createdAt, id:input.id
    });
    return json(202,{accepted:true,pending:true});
  }
  if(record?.receipt)return finish(record.createdAt);
  if(!record){
    const ip=request.headers.get('CF-Connecting-IP')||'unknown';
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip)))).map(x=>x.toString(16).padStart(2,'0')).join('');
    const rateKey=`inquiry-rate/${hash}`;const count=Number(await env.ENGAGE.get(rateKey)||0);
    if(count>=5)return json(429,{error:'Please wait a little before sending another note.'});
    await env.ENGAGE.put(rateKey,String(count+1),{expirationTtl:600});
    record={submission,createdAt:new Date().toISOString(),status:'pending'};
    const inserted=await env.IDEAS.put(key,JSON.stringify(record),{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'application/json'}});
    if(!inserted){const winner=await env.IDEAS.get(key);record=winner?await winner.json():null;if(!record)return json(503,{error:'Unable to save the note. Please retry.'});if(JSON.stringify(record.submission)!==JSON.stringify(submission))return json(409,{error:'This submission changed. Please reload before retrying.'});if(record.receipt)return finish(record.createdAt);}
  }
  // Persist consent first. CRM staging cannot block confirmation or opt-out.
  if(newsletter){
    const pending=await finish(record.createdAt);
    if(waitUntil && configured(env))waitUntil(deliver());
    return pending;
  }
  return deliver();
  async function deliver(){
  let response;
  try{response=await fetcher(endpoint,{method:'POST',redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json','Authorization':`Bearer ${env.APAS_CRM_API_KEY}`,'X-APAS-Organization-ID':env.APAS_ORGANIZATION_ID,'CF-Access-Client-Id':env.CF_ACCESS_CLIENT_ID,'CF-Access-Client-Secret':env.CF_ACCESS_CLIENT_SECRET},body:JSON.stringify({externalId:submission.id,source:'website',person:{displayName:name,email,...(company?{companyName:company}:{})},context:{siteId:env.APAS_SITE_ID,...(env.APAS_PROJECT_ID?{projectId:env.APAS_PROJECT_ID}:{}),campaign:articlePath},consent:{recorded:true,reference:(newsletter?'Systems Lens newsletter v1 opt-in to email and APAS storage of name and email: ':subscription?'Website follow request: permission for APAS to store contact details and connect about these ideas; ':'Website inquiry: permission for APAS to store this note and respond; ')+record.createdAt},metadata:{message,...(newsletter?{newsletter:'systems-lens-v1'}:{}),form:subscription?'systems-lens-reader':'systems-lens-article',...(subscription?{followStatus:'requested',followChannel:'apas'}:{}),interest:interestForArticle(articlePath,subscription),articleUrl:`https://hardeepanand.com${articlePath}`}})});}catch{return json(502,{error:'Your note is saved, but delivery is delayed. Please retry or contact us by email.'});}
  const result=await response.json().catch(()=>({}));
  if(response.status!==202||!result.data?.candidateId)return json(502,{error:'Your note is saved, but delivery is not confirmed. Please retry or contact us by email.'});
  await env.IDEAS.put(key,JSON.stringify({...record,status:'accepted',receipt:{candidateId:result.data.candidateId,acceptedAt:new Date().toISOString()}}),{httpMetadata:{contentType:'application/json'}});
  return json(202,{accepted:true});
  }
}

export const submitSubscription = (context, fetcher=fetch) => submitInquiry(context,fetcher,'subscription');
