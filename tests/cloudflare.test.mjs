import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorker} from '../cloudflare/worker.mjs';

const url='https://signal48.example/api/recruitment';
test('disabled by default, without any secrets',async()=>{
  const worker=createWorker(async()=>{throw Error('must not fetch')});
  const result=await worker.fetch(new Request(url),{});
  assert.equal(result.status,200);
  assert.equal((await result.json()).enabled,false);
});
test('POST is closed without credentials',async()=>{
  const result=await createWorker().fetch(new Request(url,{method:'POST',body:'{}',headers:{'content-type':'application/json'}}),{});
  assert.equal(result.status,503);
  assert.equal((await result.json()).code,'DISABLED');
});
test('oversized request is rejected without upstream access',async()=>{
  const result=await createWorker().fetch(new Request(url,{method:'POST',body:'x'.repeat(48001)}),{});
  assert.equal(result.status,413);
});
test('other requests preserve the original static response',async()=>{
  const result=await createWorker().fetch(new Request('https://signal48.example/'),{ASSETS:{fetch:async()=>new Response('homepage')}});
  assert.equal(await result.text(),'homepage');
});
