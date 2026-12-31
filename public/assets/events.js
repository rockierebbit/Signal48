(() => {
  'use strict';
  const list = document.getElementById('eventList');
  const status = document.getElementById('eventStatus');
  const pl = () => document.documentElement.lang === 'pl';
  const el = (name, cls, value) => {
    const node = document.createElement(name);
    if(cls) node.className = cls;
    if(value) node.textContent = value;
    return node;
  };
  function calendar(event) {
    // Google Calendar takes local wall times when ctz is supplied.
    const {date, start, end, venue, city} = event;
    const endDay = end && end <= start ? new Date(Date.parse(date)+86400000).toISOString().slice(0,10) : date;
    const stamp = (day,t) => day.replaceAll('-','')+'T'+t.replace(':','')+'00';
    const query = new URLSearchParams({action:'TEMPLATE', text:'SIGNAL 48 — '+venue,
      dates:stamp(date,start)+'/'+stamp(endDay,end||start),ctz:'Europe/Warsaw',
      location:[venue,city].filter(Boolean).join(', '),details:'https://signal48.art/#events'});
    const link = el('a','calendar-link',pl()?'Dodaj do kalendarza ↗':'Add to calendar ↗');
    link.href = 'https://calendar.google.com/calendar/render?'+query;
    link.target='_blank'; link.rel='noopener noreferrer';
    link.setAttribute('aria-label',link.textContent+' '+venue+' '+date);
    return link;
  }
  function card(event) {
    const {date,start,end,venue,city}=event;
    const li = el('li');
    const when = el('time','event-date');
    when.dateTime = start ? date+'T'+start : date;
    const day = new Date(date+'T12:00:00Z');
    const format = opts => day.toLocaleDateString(pl()?'pl-PL':'en-GB',{...opts,timeZone:'UTC'});
    const label = el('span','',format({month:'short',year:'numeric'}));
    label.append(el('small','',format({weekday:'long'})));
    when.append(el('b','',date.slice(8)),label);
    const where = el('div','event-place');
    where.append(el('h3','',venue));
    if(city) where.append(el('span','venue-city',city));
    li.append(when,where,el('span','event-time',start ? [start,end].filter(Boolean).join('–') : (pl()?'Godzina wkrótce':'Time TBA')));
    if(start) li.append(calendar(event));
    return li;
  }
  let state='loading', data=[], busy=false;
  function paint() {
    list.hidden=!data.length;
    status.hidden=!!data.length;
    list.replaceChildren(...data.map(card));
    if(data.length) return;
    if(state==='loading') { status.textContent=pl()?'Pobieram terminy…':'Loading dates…'; return; }
    status.textContent=state==='error'
      ? (pl()?'Nie udało się pobrać terminów. ':'Dates are temporarily unavailable. ')
      : (pl()?'Kolejne daty ogłosimy wkrótce. ':'New dates coming soon. ');
    const link=el('a','',pl()?'Sprawdź Instagram ↗':'Check Instagram ↗');
    link.href='https://www.instagram.com/signal48.collective/';
    link.target='_blank';link.rel='noopener noreferrer';status.append(link);
  }
  async function load() {
    if (busy || document.hidden) return;
    busy=true;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),9000);
    try {
      const result=await fetch('/api/events',{cache:'no-store',signal:controller.signal});
      if(!result.ok) throw Error();
      const {events}=await result.json();
      if(!Array.isArray(events)) throw Error();
      if(state!=='ready'||JSON.stringify(events)!==JSON.stringify(data)){
        data=events; state='ready';paint();
      }
    } catch { state='error';data=[];paint(); }
    finally {clearTimeout(timer);busy=false;}
  }
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('visibilitychange',load);
  window.addEventListener('pageshow',e=>{if(e.persisted)load()});
  paint();load();setInterval(load,60000);
})();
