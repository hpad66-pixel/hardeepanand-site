import {createHash} from 'node:crypto';
import baseline from './baseline.json' with {type:'json'};
export const hash=s=>createHash('sha256').update(s).digest('hex');
const home='https://hardeepanand.com';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,text)=>'<a style="color:#12596a" href="'+url+'">'+text+'</a>';
export function messages(member,record,items,now=Date.now()){
 const {id,email,createdAt,confirmedAt,state,consentVersion}=record;
 if(consentVersion!=='systems-lens-v1'||hash(email)!==member||!/^[-a-z0-9._%+]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))return [];
 if(!['pending','active'].includes(state))return [];
 const action=type=>{
   if(!/^[a-f0-9-]{36}$/.test(record[type]))throw Error('Invalid preference link');
   return home+'/newsletter/#'+type+'/'+member+'/'+record[type];
 };
 const stop=link(action('stop'),'Unsubscribe');
 const mail=(kind,subject,body)=>({
  key:hash(member+'|'+id+'|'+kind),to:email,subject,
  html:'<div style="max-width:580px;margin:auto;padding:24px;color:#0b3243;font:17px/1.6 Arial,sans-serif"><div style="font:30px Georgia;border-bottom:2px solid #ae7834;padding-bottom:12px">The Systems Lens</div>'+body+'<p>Hardeep Anand</p><p style="font-size:13px;border-top:1px solid #ccc;padding-top:14px">You received this because of a signup at hardeepanand.com. '+stop+' or reply to this email for help.</p></div>'
 });
 if(state==='pending'&&Date.parse(createdAt)+7*86400000>now)return [
  mail('confirm','Confirm your email for The Systems Lens','<p>Thanks for requesting my essays on water, infrastructure and AI. Please open the link below and select <strong>Confirm subscription</strong>.</p><p>'+link(action('confirm'),'Confirm my email')+'</p><p>The link expires seven days after signup. If you didn’t request this, you can ignore this email.</p>')
 ];
 if(state!=='active'||!Number.isFinite(Date.parse(confirmedAt)))return [];
 const out=[mail('welcome','Welcome to The Systems Lens','<p>Thanks for joining me. I’ll send you new essays as I publish them.</p><p>For your next utility meeting, try this question. When a project closes, what evidence tells us the system actually improved?</p><p>'+link(home+'/writing/vital-signs/','Read the Curve Test')+' or '+link(home+'/guides/','browse the three field guides')+'.</p><p>What decision is your team working through? You can reply directly to me.</p>')];
 for(const item of items){
  if(baseline.includes(item.url)||!/^https:\/\/hardeepanand.com\/(writing|climb)\/[a-z0-9-]+\/$/.test(item.url))continue;
  if(!(Date.parse(item.date_published)<=now&&Date.parse(item.date_published)>=Date.parse(confirmedAt.slice(0,10))))continue;
  const title=item.title.replace(/\s+/g,' ').trim().slice(0,160);
  out.push(mail(item.url,'The Systems Lens | '+title,'<h1 style="font:32px Georgia">'+escape(title)+'</h1><p>'+escape(item.summary||'')+'</p><p>'+link(item.url,'Read the essay')+'</p>'));
 }
 return out;
}
