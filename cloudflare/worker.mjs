import {publicEvents} from './events.mjs';
import {makeHandler} from '../netlify/functions/recruitment.mjs';

const MAX_BODY_BYTES = 48000;
const error = (status, code) => new Response(JSON.stringify({ok:false,code}), {
  status, headers: {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
});

async function readBody(request) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0, text = '';
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) return text + decoder.decode();
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value,{stream:true});
    }
  } finally { reader.releaseLock(); }
}

export function createWorker(fetcher=globalThis.fetch) {
  return {
    async fetch(request, env) {
      const path = new URL(request.url).pathname;
      if (path === '/api/events') return publicEvents(request,env.EVENTS_DB);
      if (path !== '/api/recruitment') return env.ASSETS.fetch(request);
      const headers = Object.fromEntries(request.headers.entries());
      // Cloudflare supplies the connection address; never trust a Netlify header supplied by a client.
      headers['x-nf-client-connection-ip'] = request.headers.get('CF-Connecting-IP') || 'unknown';
      let body = '';
      if (request.method === 'POST') {
        try { body = await readBody(request); } catch { return error(400,'JSON'); }
        if (body === null) return error(413,'SIZE');
      }
      const result = await makeHandler({env,fetcher})({
        httpMethod:request.method,rawUrl:request.url,headers,body,isBase64Encoded:false
      });
      return new Response(result.body,{status:result.statusCode,headers:result.headers});
    }
  };
}
export default createWorker();
