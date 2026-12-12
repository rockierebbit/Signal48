export const roles = [
 ['dj','DJ','DJ'],['producer','Producent muzyczny','Music producer'],['live','Live performer','Live performer'],['organizer','Organizator wydarzeń','Event organizer'],['promoter','Promotor','Promoter'],['marketing','Marketing i social media','Marketing & social media'],['photo','Fotograf / operator wideo','Photographer / videographer'],['design','Grafik / designer','Graphic designer'],['tech','Technika sceniczna i nagłośnienie','Stage & sound technician'],['partners','Współpraca z klubami i partnerami','Club & partner relations'],['other','Inne','Other']
];
export const genres = ['Techno','Peak Time / Driving Techno','Hypnotic Techno','Hard Techno','Hard Trance','Neo Rave','Tech Trance','Acid Techno','Psy-Techno','Melodic Techno','House','Deep House','Tech House','Progressive House','Other'];
export const engagement = [['active','Tak, chcę aktywnie współtworzyć kolektyw.','Yes, I want to actively build the collective.'],['projects','Tak, mogę pomagać przy wybranych projektach.','Yes, I can help on selected projects.'],['artist','Interesuje mnie przede wszystkim działalność artystyczna i granie.','I am primarily interested in artistic activity and playing.']];
export const yesNo = [['yes','Tak','Yes'],['no','Nie','No'],['learning','W trakcie nauki / planuję','Learning / planning to']];
export const hours = [['0','0 h','0 h'],['1-2','1–2 h','1–2 h'],['3-5','3–5 h','3–5 h'],['6-10','6–10 h','6–10 h'],['11+','11+ h','11+ h'],['variable','Zależnie od projektu','Depends on the project']];
export const statuses=['NEW','TO REVIEW','SHORTLIST','CONTACTED','INTERVIEW','ACCEPTED – ARTIST','ACCEPTED – ORGANIZATIONAL TEAM','RESERVE','REJECTED','INACTIVE'];
export const artistRole = r => r.some(v=>['dj','producer','live'].includes(v));
export const fields = [
 ['name','Imię i nazwisko','Full name','text',120],['alias','Pseudonim artystyczny','Artist name','text',100],['city','Miasto','City','text',120],['email','Adres e-mail','Email address','email',254],['phone','Telefon / WhatsApp','Phone / WhatsApp','tel',50],['roleOther','Inna rola – jaka?','Other role – please specify','text',120],
 ['genreOther','Inne gatunki','Other genres','text',200],['soundcloud','SoundCloud','SoundCloud','url',1000],['instagram','Instagram','Instagram','url',1000],['youtube','YouTube','YouTube','url',1000],['mixcloud','Mixcloud','Mixcloud','url',1000],['facebook','Facebook','Facebook','url',1000],['tiktok','TikTok','TikTok','url',1000],['spotify','Spotify','Spotify','url',1000],['beatport','Beatport','Beatport','url',1000],['website','Strona internetowa','Website','url',1000],['otherLinks','Inne linki (np. Spotify, Beatport, Mixcloud, WWW)','Other links (Spotify, Beatport, Mixcloud, website)','textarea',2000],['experience','Doświadczenie artystyczne i klubowe','Artistic and club experience','textarea',2000],
 ['equipment','Jaki sprzęt posiadasz?','What equipment do you own?','textarea',2000],['skills','Dodatkowe umiejętności','Additional skills','textarea',2000],['firstMonth','Czym możesz się zająć w pierwszym miesiącu?','What can you take responsibility for in the first month?','textarea',2000],['expectations','Czego oczekujesz od kolektywu?','What do you expect from the collective?','textarea',2000],['contribution','Co konkretnie możesz wnieść do kolektywu?','What specifically can you contribute?','textarea',2000],['eventExperience','Czy masz doświadczenie w organizacji wydarzeń?','Do you have event organization experience?','textarea',2000],['contacts','Czy masz kontakty do klubów, promotorów lub partnerów? (bez prywatnych danych osób trzecich)','Do you have club, promoter or partner contacts? (no private third-party details)','textarea',1500],['motivation','Dlaczego chcesz dołączyć do SIGNAL 48?','Why do you want to join SIGNAL 48?','textarea',2000]
];
export function normalize(raw){
 const d={}, errors=[];
 const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max+1):'';
 for(const [key,,,type,max] of fields){d[key]=str(raw[key],max);if(d[key].length>max)errors.push(key);}
 d.email=d.email.toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))errors.push('email');
 const options=(v,allowed)=>Array.isArray(v)?[...new Set(v.filter(x=>allowed.includes(x)))]:[];
 d.roles=options(raw.roles,roles.map(x=>x[0]));d.genres=options(raw.genres,genres);
 if(!d.roles.length)errors.push('roles');if(d.roles.includes('other')&&!d.roleOther)errors.push('roleOther');if(!d.roles.includes('other'))d.roleOther='';
 for(const k of ['name','alias','city','phone','instagram','experience','equipment','skills','eventExperience','contacts','contribution','firstMonth','motivation','expectations'])if(!d[k])errors.push(k);
 if(d.phone&&(!/^\+?[0-9().\s-]+$/.test(d.phone)||!/^\d{7,15}$/.test(d.phone.replace(/\D/g,''))))errors.push('phone');
 if(!d.genres.length)errors.push('genres');if(d.genres.includes('Other')&&!d.genreOther)errors.push('genreOther');
 d.produces=str(raw.produces,20);d.engagement=str(raw.engagement,20);d.hours=str(raw.hours,20);
 if(artistRole(d.roles)){for(const k of ['soundcloud'])if(!d[k])errors.push(k);if(!yesNo.some(x=>x[0]===d.produces))errors.push('produces');}
 else {for(const k of ['soundcloud','produces'])d[k]='';}
 if(!d.genres.includes('Other'))d.genreOther='';
 for(const [key,,,type] of fields)if(type==='url'&&d[key]&&!validURL(d[key]))errors.push(key);
 for(const [k,host] of [['soundcloud','soundcloud.com'],['instagram','instagram.com']])if(d[k]&&validURL(d[k])){const h=new URL(d[k]).hostname.toLowerCase();if(h!==host&&!h.endsWith('.'+host))errors.push(k);}
 if(d.otherLinks&&!d.otherLinks.split(/\s+/).every(validURL))errors.push('otherLinks');
 if(!engagement.some(x=>x[0]===d.engagement))errors.push('engagement');if(!hours.some(x=>x[0]===d.hours))errors.push('hours');
 d.lang=raw.lang==='en'?'en':'pl';d.privacyAccepted=raw.privacyAccepted===true;if(!d.privacyAccepted)errors.push('privacyAccepted');d.privacyVersion=str(raw.privacyVersion,100);
 d.marketingEmailConsent=raw.marketingEmailConsent===true;
 d.requestId=str(raw.requestId,40);if(!/^[a-f0-9-]{36}$/i.test(d.requestId))errors.push('requestId');
 for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','referrer'])d[k]=str(raw[k],300).slice(0,300);
 return {data:d,errors:[...new Set(errors)]};
}
function validURL(v){try{let u=new URL(v);return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password}catch{return false}}
