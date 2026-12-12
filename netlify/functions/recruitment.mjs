import {createHmac} from 'node:crypto';
import {normalize} from '../../public/join/schema.js';
import {PRIVACY_VERSION, PRIVACY_NOTICE} from '../privacy.mjs';
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(statusCode,body)=>({statusCode,headers,body:JSON.stringify(body)});
export function configuration(env=process.env){
 const privacy=PRIVACY_NOTICE,version=env.JOIN_PRIVACY_VERSION||'';
 const goodPolicy=p=>p.length>=150&&!/\[.*?\]|\bTODO\b|UZUPEŁNIJ|REPLACE ME/i.test(p);
 const url=env.JOIN_SCRIPT_URL||'',secret=env.JOIN_SHARED_SECRET||'';
 const configured=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)&&secret.length>=32&&goodPolicy(privacy.pl)&&goodPolicy(privacy.en)&&version===PRIVACY_VERSION;
 return {enabled:env.JOIN_ENABLED==='true'&&configured,privacy:configured?privacy:{pl:'',en:''},version:configured?version:'',url,secret};
}
export function makeHandler({env=process.env,fetcher=globalThis.fetch}={}){return async event=>{
 const cfg=configuration(env);if(event.httpMethod==='GET')return json(200,{enabled:cfg.enabled,privacy:cfg.privacy,version:cfg.version});
 if(event.httpMethod!=='POST')return json(405,{ok:false,code:'METHOD'});
 if(!cfg.enabled)return json(503,{ok:false,code:'DISABLED'});
 const h=Object.fromEntries(Object.entries(event.headers||{}).map(([k,v])=>[k.toLowerCase(),v]));
 if(!String(h['content-type']||'').startsWith('application/json')||event.isBase64Encoded)return json(415,{ok:false,code:'CONTENT_TYPE'});
 if(h['sec-fetch-site']&&h['sec-fetch-site']!=='same-origin')return json(403,{ok:false,code:'ORIGIN'});
 if(h.origin){let expected;try{expected=new URL(event.rawUrl).origin}catch{expected=''}if(!expected||h.origin!==expected)return json(403,{ok:false,code:'ORIGIN'});}
 if(typeof event.body!=='string'||Buffer.byteLength(event.body)>48000)return json(413,{ok:false,code:'SIZE'});
 let raw;try{raw=JSON.parse(event.body)}catch{return json(400,{ok:false,code:'JSON'})}if(!raw||typeof raw!=='object'||Array.isArray(raw))return json(400,{ok:false,code:'JSON'});
 if(raw.websiteConfirm||!Number.isFinite(raw.elapsedMs)||raw.elapsedMs<2500)return json(400,{ok:false,code:'SPAM'});
 const {data,errors}=normalize(raw);if(errors.length)return json(422,{ok:false,code:'INVALID',errors});
 if(data.privacyVersion!==cfg.version)return json(409,{ok:false,code:'PRIVACY_CHANGED'});
 // Netlify's own client connection header, never store the raw IP.
 const ip=h['x-nf-client-connection-ip']||'unknown';
 const ipHash=createHmac('sha256',cfg.secret).update('ip:'+ip).digest('hex').slice(0,20);
 try{const response=await fetcher(cfg.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:cfg.secret,ipHash,data}),redirect:'follow',signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('upstream');const result=await response.json();if(result.ok&&result.marketingConsentRecorded===true&&typeof result.id==='string'&&/^S48-/.test(result.id))return json(200,{ok:true,id:result.id});if(result.code==='RATE_LIMIT')return json(429,{ok:false,code:'RATE_LIMIT'});if(result.code==='INVALID')return json(422,{ok:false,code:'INVALID',errors:Array.isArray(result.errors)?result.errors:[]});if(result.code==='PRIVACY_CHANGED')return json(409,{ok:false,code:'PRIVACY_CHANGED'});return json(503,{ok:false,code:'UPSTREAM'});}catch{return json(503,{ok:false,code:'UPSTREAM'});}
 }}
export const handler=makeHandler();
