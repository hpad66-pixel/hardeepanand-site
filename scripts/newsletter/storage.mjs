import {execFileSync} from 'node:child_process';
const api='https://api.cloudflare.com/client/v4/accounts/b244e6a53cfdb5f8917deb5d03d69b2c/r2/buckets/hardeepanand-private-ideas/objects';
let token;
async function request(path,method='GET',data) {
  if(!token){
    const auth=JSON.parse(execFileSync(process.env.WRANGLER_BIN||'wrangler',['auth','token','--json'],{encoding:'utf8'}));
    token=auth.token;
    if(typeof token!=='string') throw Error('Wrangler login required. Fields: '+Object.keys(auth));
  }
  const res=await fetch(api+path,{method,redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+token,...(data?{'Content-Type':'application/octet-stream'}:{})},body:data?JSON.stringify(data):undefined});
  if(res.status===404&&method==='GET'&&path.startsWith('/'))return null;
  if(!res.ok)throw Error('Cloudflare object request failed '+res.status);
  return res.json();
}
export async function keys(prefix) {
  const result=[];
  let cursor;
  do {
    const qs=new URLSearchParams({prefix:'newsletter/'+prefix,...(cursor?{cursor}:{})});
    const page=await request('?'+qs);
    for(const row of page.result) result.push(row.key);
    cursor=page.result_info?.cursor;
  }while(cursor);
  return result;
}
function path(key){
 if(!/^newsletter\/(v1|delivery)\/[a-z0-9.-]+$/.test(key))throw Error('Invalid key');
 return '/'+key;
}
export const read=key=>request(path(key));
export const write=(key,data)=>{
 if(!key.startsWith('newsletter/delivery/'))throw Error('Only delivery receipts are writable');
 return request(path(key),'PUT',data);
};
