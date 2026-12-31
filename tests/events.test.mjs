import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createWorker} from '../cloudflare/worker.mjs';
import {publicEvents, publicRow} from '../cloudflare/events.mjs';
import {readFileSync} from 'node:fs';

const req=new Request("https://signal48.art/api/events?status=rozmowy");
test('only confirmed events and public columns can cross the API; status changes take immediate effect',async()=>{
 const sql=new DatabaseSync(':memory:');
 sql.exec("CREATE TABLE events (event_date, start_time, end_time, venue, city, status, notes, fee, name)");
 const insert=sql.prepare('INSERT INTO events VALUES(?,?,?,?,?,?,?,?,?)');
 for (const s of ['potwierdzony','pomysł','rozmowy','odwołany','potwierdzony?']) {
   insert.run('2027-01-16','18:00','02:00',s==='potwierdzony'?'Klub':'Tajne','Warszawa',s,'private','100','working');
 }
 insert.run('2027-01-13','20:00','','A','','potwierdzony','','','');
 insert.run('2026-12-29','20:00','','X','','potwierdzony','','','');
 insert.run(null,'20:00','','B','','potwierdzony','','','');
 const db={prepare: query=>({bind:from=>({all:()=>({results:sql.prepare(query.replace('?1','?')).all(from)})})})};
 const get=async at=>(await publicEvents(req,db,new Date(at))).json();
 assert.deepEqual((await get('2026-12-31T12:00Z')).events,[
   {date:'2027-01-13',start:'20:00',end:'',venue:'A',city:''},
   {date:'2027-01-16',start:'18:00',end:'02:00',venue:'Klub',city:'Warszawa'}]);
 assert.equal((await get('2027-01-17T00:59Z')).events.length,1);
 assert.equal((await get('2027-01-17T01:00Z')).events.length,0);
 sql.exec("UPDATE events SET status='rozmowy' WHERE status='potwierdzony'");
 assert.deepEqual(await get('2026-12-31T12:00Z'),{events:[]});
 sql.close();
});
test('unavailable database and unsupported requests fail closed',async()=>{
 const worker=createWorker();
 const res=await worker.fetch(req,{EVENTS_DB:{prepare(){throw Error('sensitive')}}});
 assert.equal(res.status,503);assert.deepEqual(await res.json(),{error:'EVENTS_UNAVAILABLE'});
 assert.equal((await worker.fetch(new Request(req.url,{method:'POST'}),{})).status,405);
});
test('invalid dates, venue or time never pollute event cards',()=>{
 const row={venue:'Venue',city:'',start_time:'26:00',event_date:'2027-02-29'};
 assert.equal(publicRow(row,'2027-01-01 10:00'),null);
 row.event_date='2027-03-01';assert.equal(publicRow(row,'2027-01-01 10:00').start,'');
 row.venue='a@example.com';assert.equal(publicRow(row,'2027-01-01 10:00'),null);
});
test('home sections, links and translations',()=>{
 const html=readFileSync('public/index.html','utf8');
 assert.deepEqual(Array.from(html.matchAll(/<section id="([^"]+)"/g),x=>x[1]),['events','instagram','artists','about','youtube','booking']);
 assert.ok(!html.split('</header>')[0].includes('facebook.com'));
 assert.ok(html.includes('facebook.com/profile.php?id=61597875425814'));
 assert.ok(html.includes('Signal48.collective@gmail.com'));
 assert.ok(!html.includes('signal48-baza'));
 const script=html.split('<script>')[1].split('</script>')[0];
 const I=Function(script.slice(script.indexOf('const I='),script.indexOf(';',script.indexOf('const I='))+1)+' return I;')();
 for (const [,key] of html.matchAll(/data-t="([^"]+)"/g)) for (const lang of ['pl','en']) assert.ok(I[lang][key],key);
});