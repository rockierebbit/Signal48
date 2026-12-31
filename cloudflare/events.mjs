// Intentionally no query parameters, arbitrary SQL, internal titles or record identifiers.
export const eventsQuery = "SELECT DISTINCT event_date, start_time, end_time, venue, city FROM events WHERE status = 'potwierdzony' AND event_date >= ?1 AND trim(venue) <> '' ORDER BY event_date, start_time, venue";
const warsaw = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
const time = v => typeof v==='string' && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(v) ? v.slice(0,5) : '';
const label = v => typeof v==='string' && !/[\u0000-\u001f@<>]/.test(v) ? v.trim().slice(0,120) : '';
export function publicRow(row, now) {
  const date = row.event_date, venue = label(row.venue), city = label(row.city);
  const start = time(row.start_time), end = start && time(row.end_time);
  if (!venue || !/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0,10) !== date) return null;
  let lastDay=date;
  if (end && end<=start) lastDay=new Date(Date.parse(date)+86400000).toISOString().slice(0,10);
  if (now >= lastDay+' '+(end || '24:00')) return null;
  return {date,start,end,venue,city};
}
export async function publicEvents(request, db, at = new Date()) {
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  if(request.method!=='GET') return new Response(null,{status:405,headers:{...headers,Allow:'GET'}});
  try {
    const now=warsaw.format(at).replace(',','');
    const from = new Date(Date.parse(now.slice(0,10))-86400000).toISOString().slice(0,10);
    const {results}=await db.prepare(eventsQuery).bind(from).all();
    const events=results.map(row=>publicRow(row,now)).filter(Boolean);
    return Response.json({events},{headers});
  } catch {
    return Response.json({error:'EVENTS_UNAVAILABLE'},{status:503,headers});
  }
}
