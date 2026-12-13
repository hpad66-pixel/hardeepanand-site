const week = 7 * 86400000;
const json = (status,body) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function enroll(bucket,key,details) {
  const existing = await bucket.get(key);
  const prior = existing && await existing.json();
  if(prior){
    if(prior.id===details.id || prior.state==='active') return;
    if(prior.state==='pending' && Date.parse(prior.createdAt)+week>Date.now()) return;
    if(Date.parse(details.createdAt)<=Date.parse(prior.stoppedAt||prior.createdAt)) return;
  }
  const result = await bucket.put(key,JSON.stringify({
    ...details,state:'pending',confirm:crypto.randomUUID(),stop:crypto.randomUUID()
  }),{
    onlyIf: existing ? {etagMatches:existing.etag} : {etagDoesNotMatch:'*'},
    httpMetadata:{contentType:'application/json'}
  });
  if(!result)throw Error('Subscription changed. Retry.');
}
export async function manage(bucket,{action,member,token}) {
  const invalid=()=>json(400,{error:'This link is invalid or expired. Please request a new subscription.'});
  if(!['confirm','stop'].includes(action)||!(/^[a-f0-9]{64}$/).test(member)||typeof token!=='string'||token.length!==36)return invalid();
  const key='newsletter/v1/'+member+'.json';
  const record=await bucket.get(key);
  if(!record)return invalid();
  const entry=await record.json();
  if(entry[action]!==token)return invalid();
  if(action==='confirm'){
    if(entry.state!=='pending'||Date.parse(entry.createdAt)+week<Date.now())return invalid();
    entry.state='active';
    entry.confirmedAt=new Date().toISOString();
  }else{
    entry.state='stopped';
    entry.stoppedAt=new Date().toISOString();
    delete entry.stop;
  }
  delete entry.confirm;
  const saved=await bucket.put(key,JSON.stringify(entry),{onlyIf:{etagMatches:record.etag},httpMetadata:{contentType:'application/json'}});
  return saved?json(200,{state:entry.state}):json(409,{error:'Subscription changed. Please retry.'});
}
