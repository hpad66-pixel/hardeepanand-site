import {keys,read,write} from './storage.mjs';
import {messages} from './mail.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [command,job,gmail]=process.argv.slice(2);
const receipt=id=>'newsletter/delivery/'+id+'.json';
const claims=path.join(process.cwd(),'.newsletter-claims');
const out=x=>console.log(JSON.stringify(x));
if(command==='sent'){
 if(!/^[a-f0-9]{64}$/.test(job)||!fs.existsSync(path.join(claims,job))||!/^[a-zA-Z0-9_-]{6,150}$/.test(gmail))throw Error('Unknown claim');
 await write(receipt(job),{gmail,sentAt:new Date().toISOString()});
 if((await read(receipt(job)))?.gmail!==gmail)throw Error('Missing receipt');
 out({recorded:true});
}else{
 const members=await keys('v1/');
 const receipts=new Set(await keys('delivery/'));
 const res=await fetch('https://hardeepanand.com/feed.json',{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('Feed unavailable '+res.status);
 const {items}=await res.json();
 if(!Array.isArray(items)||!items.length)throw Error('Invalid feed');
 const jobs=[],held=[],states={};
 for(const key of members){
  const match=key.match(/^newsletter\/v1\/([a-f0-9]{64})\.json$/);
  if(!match)continue;
  const record=await read(key);
  if(!record)throw Error('Missing member record');
  states[record.state]=(states[record.state]||0)+1;
  for(const message of messages(match[1],record,items)){
    const id=message.key;
    if(receipts.has(receipt(id)))continue;
    if(fs.existsSync(path.join(claims,id))){held.push(id);break;}
    if(command==='claim'&&job===id){
      fs.mkdirSync(claims,{recursive:true,mode:0o700});
      fs.writeFileSync(path.join(claims,id),new Date().toISOString(),{flag:'wx',mode:0o600});
      out(message);process.exit(0);
    }
    jobs.push(id);break;
  }
 }
 if(command==='claim')throw Error('Not eligible');
 out({states,jobs,held,receipts:receipts.size});
}
