(() => {
"use strict";
const blobUrl = id => window.yaffleFiles ? window.yaffleFiles.url(id) : undefined;
window.addEventListener("yaffle:files", () => { render(); if (itemDetailId && sheet.open) itemDetail(itemDetailId); });

/* ---------- helpers ---------- */
function h(tag, attrs, ...kids){
  const el = document.createElement(tag);
  if (attrs) for (const [k,v] of Object.entries(attrs)){
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'svg') el.innerHTML = v;           // only our own static icons
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(9)){
    if (k == null || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LOGO = '<svg viewBox="24 24 208 208"><path fill="currentColor" fill-rule="evenodd" d="M84 24H172C201.76 24 232 54.24 232 84V172C232 201.76 201.76 232 172 232H84C54.24 232 24 201.76 24 172V84C24 54.24 54.24 24 84 24ZM67 57H85A10 10 0 0 1 95 67V85A10 10 0 0 1 85 95H67A10 10 0 0 1 57 85V67A10 10 0 0 1 67 57ZM119 57H137A10 10 0 0 1 147 67V85A10 10 0 0 1 137 95H119A10 10 0 0 1 109 85V67A10 10 0 0 1 119 57ZM171 57H189A10 10 0 0 1 199 67V85A10 10 0 0 1 189 95H171A10 10 0 0 1 161 85V67A10 10 0 0 1 171 57ZM67 109H85A10 10 0 0 1 95 119V137A10 10 0 0 1 85 147H67A10 10 0 0 1 57 137V119A10 10 0 0 1 67 109ZM128 148.85C110.75 137.35 103.85 125.85 105 116.65C106.15 107.45 114.2 102.85 119.95 102.85C124.55 102.85 126.85 106.3 128 109.75C129.15 106.3 131.45 102.85 136.05 102.85C141.8 102.85 149.85 107.45 151 116.65C152.15 125.85 145.25 137.35 128 148.85ZM171 109H189A10 10 0 0 1 199 119V137A10 10 0 0 1 189 147H171A10 10 0 0 1 161 137V119A10 10 0 0 1 171 109ZM67 161H85A10 10 0 0 1 95 171V189A10 10 0 0 1 85 199H67A10 10 0 0 1 57 189V171A10 10 0 0 1 67 161ZM119 161H137A10 10 0 0 1 147 171V189A10 10 0 0 1 137 199H119A10 10 0 0 1 109 189V171A10 10 0 0 1 119 161ZM171 161H189A10 10 0 0 1 199 171V189A10 10 0 0 1 189 199H171A10 10 0 0 1 161 189V171A10 10 0 0 1 171 161Z"></path></svg>';
const ICONS = {
  home:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/></svg>',
  users:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.6-3.600 3-5.500 6.500-5.500s5.900 1.900 6.500 5.500M16 5a3.300 3.300 0 0 1 0 6.200M18.500 14.500c1.700.8 2.700 2.500 3 5"/></svg>',
  useradd:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.6-3.600 3-5.500 6.500-5.500s5.900 1.900 6.500 5.500M19 8v6M16 11h6"/></svg>',
  back:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  edit:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>',
  search:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  share:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 7.500 12 3.500l4 4M5 13v5.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V13"/></svg>',
  camera:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3"/></svg>',
  send:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  flight:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
  ferry:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 3v3M7.500 10.500V6h9v4.500"/><path d="M5 17.500 3.500 12.500 12 9.500l8.500 3-1.500 5"/><path d="M3 20.500c1.500 0 1.500-1 3-1s1.500 1 3 1 1.500-1 3-1 1.500 1 3 1 1.500-1 3-1 1.500 1 3 1"/></svg>',
  bus:'<svg width="20" height="20" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="14" rx="3"/><path d="M5 12h14M12 4v8M8 18v2M16 18v2"/><circle cx="8.500" cy="15" r=".8"/><circle cx="15.500" cy="15" r=".8"/></svg>',
  car:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/><path d="M5 12h14"/></svg>',
  taxi:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M10 4h4v3"/><path d="M5 16V12l2-5h10l2 5v4"/><path d="M3 16h18v2H3z"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/></svg>',
  parking:'<svg width="20" height="20" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/></svg>',
  stay:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>',
  food:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 3c-2 0-3 2-3 5s1 4 3 4v9"/></svg>',
  activity:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  other:'<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="6" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18" cy="12" r="1.3"/></svg>',
  idea:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 5c-2.5 4.5-9.5 9-9.5 9z"/></svg>',
  heart:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 20s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 5c-2.5 4.5-9.5 9-9.5 9z"/></svg>',
  cup:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/></svg>',
  bag:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  museum:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M3 9 12 4l9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/></svg>',
  train:'<svg width="20" height="20" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 11h12"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/><path d="m8 21 2-4M16 21l-2-4"/></svg>',
  moon:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  clip:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.5 3.5 0 0 1 5 5L10.5 18a2 2 0 0 1-3-3L15 7.5"/></svg>',
  chat:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/></svg>',
  cheers:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M8 3h5l-1 7a3 3 0 0 1-3 0L8 3zM10.5 10.5V18M8 18h5M14 6h5l-1 7a3 3 0 0 1-3 0"/><path d="M16.5 13.5V20M14 20h5"/></svg>',
  gift:'<svg width="20" height="20" viewBox="0 0 24 24"><rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M3.5 13h17M12 9v11M12 9c-2-4-6-4-6-1.5S9.5 9 12 9zm0 0c2-4 6-4 6-1.5S14.5 9 12 9z"/></svg>',
  cal:'<svg width="20" height="20" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  pin:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  plus:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  map:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
  grid:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="4" y="4" width="7" height="9" rx="2"/><rect x="13" y="4" width="7" height="5" rx="2"/><rect x="4" y="15" width="7" height="5" rx="2"/><rect x="13" y="11" width="7" height="9" rx="2"/></svg>'
};
const KINDS = [
  ['flight','Fly'],['ferry','Ferje'],['train','Tog'],['bus','Buss'],['car','Bil'],['taxi','Taxi'],['parking','Parkering'],['stay','Overnatting'],['food','Mat'],['activity','Aktivitet'],['other','Annet']
];
const KIND_LABEL = Object.fromEntries(KINDS);
/* ---------- transport ---------- */
const ROUTES = ['flight', 'ferry', 'train', 'bus'];   // har avgang og ankomst
const TRAVEL = [...ROUTES, 'car', 'taxi', 'parking'];
const isTravel = k => TRAVEL.includes(k);
const hasArrival = k => isTravel(k) && k !== 'parking';
// Ruter kan komme fram en annen dag. På bil betyr sluttdatoen at leien varer, så den teller ikke.
const arrivesLater = i => ROUTES.includes(i.kind) && isoDate(i.date) && isoDate(i.endDate) && i.endDate > i.date;
// Klokkeslett, og det som skal stå etter: «08:00–11:15», eller «14:00» og «fremme søn 14. kl. 10:00».
// short: uten ankomsttid, for planen viser ankomsten på dagen den skjer
function whenOf(i, short){
  const later = isoDate(i.endDate) && i.endDate !== i.date, end = hasArrival(i.kind) ? i.endTime || '' : '';
  const day = later ? dayLabel(i.endDate, true).toLowerCase() + (end && !(short && arrivesLater(i)) ? ' kl. ' + end : '') : '';
  return {time: i.time && end && !later ? i.time + '–' + end : i.time || '',
    note: later ? (arrivesLater(i) ? 'fremme ' : 'til ') + day : end && !i.time ? 'fremme ' + end : ''};
}
const CUR = {NOK:'kr', PLN:'zł', EUR:'€'};

const CATS = {
  'Mat':      {bg:'#ddeb84', ink:'#8e2547', icon:'food'},
  'Kafé':     {bg:'#f9c6d2', ink:'#8e2547', icon:'cup'},
  'Shopping': {bg:'#c23f66', ink:'#ffffff', icon:'bag'},
  'Museum':   {bg:'#8e2547', ink:'#f9c6d2', icon:'museum'},
  'Se':       {bg:'#f9e4ea', ink:'#a9335a', icon:'activity'},
  'Utflukt':  {bg:'#cfe3ec', ink:'#2a0e18', icon:'train'},
  'Kveld':    {bg:'#2a0e18', ink:'#ddeb84', icon:'moon'},
  'Annet':    {bg:'#f3e6ea', ink:'#6e5660', icon:'other'}
};
function catOf(name){ const k = Object.keys(CATS).find(c => c.toLowerCase() === String(name||'').trim().toLowerCase()); return k ? [k, CATS[k]] : [name ? String(name) : 'Annet', CATS.Annet]; }
function catStyle(c){ return '--c-bg:' + c.bg + ';--c-ink:' + c.ink + ';'; }
const WD = ['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'];
const MON = ['jan.','feb.','mars','april','mai','juni','juli','aug.','sep.','okt.','nov.','des.'];
const MONL = ['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'];
const nf = new Intl.NumberFormat('nb-NO', {maximumFractionDigits:0});
const cap = s => s ? s[0].toUpperCase()+s.slice(1) : s;
const isoDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const D = iso => new Date(iso + 'T12:00:00Z');
function dayLabel(iso, short){
  const d = D(iso); const w = WD[d.getUTCDay()];
  return short ? cap(w.slice(0,3)) + ' ' + d.getUTCDate() + '.' : cap(w) + ' ' + d.getUTCDate() + '. ' + MON[d.getUTCMonth()];
}
function money(n, cur){ return nf.format(n) + ' ' + (CUR[cur] || cur || 'kr'); }
const PALETTE = ['#c23f66','#8e2547','#4f6b16','#2a0e18','#a34d2f','#35687c','#6b4a9c','#1f6b52'];
function hashColor(s){ let x=0; for (const c of String(s)) x = (x*31 + c.charCodeAt(0)) | 0; return PALETTE[Math.abs(x) % PALETTE.length]; }

const sheet = document.getElementById('sheet');
const sheetBody = document.getElementById('sheetBody');
/* ---------- state ---------- */
const S = {
  db:null, user:null, assets:null, me:null, canWrite:true,
  trip:null, items:[], ideas:[], members:{}, profiles:{},
  packing:[], personal:{}, prep:{}, loaded:{trip:false, items:false, ideas:false, members:false}, confirmed:false, timedOut:false, noDb:false,
  view: (h => h === 'papirer' ? 'penger' : ['plan','ideer','pakk','penger','hjem','chat','venner'].includes(h) ? h : 'plan')(location.hash.slice(1)),
  tripId: null, trips:[], profileDocs:{}, memberDocs:{}, tripMembers:{}, homeTab:'next',
  filter:'all', boardMode:'tavle', rsvp:{}, chat:{}, chatSubs:{}, bring:{}, polls:{}, tripItems:{}, friends:null, groups:null, pending:new Set(), joined:false, skipNick:false, flash:new Set(), prevAllIn:null
};
try { S.skipNick = sessionStorage.getItem('yaffle-skip-nick') === '1'; } catch(e){}

function nameOf(uid){
  if (!uid) return 'Claude';
  return (S.members[uid] && S.members[uid].nick) || (S.profileDocs[uid] && S.profileDocs[uid].nick) || (S.profiles[uid] && S.profiles[uid].name) || 'Noen';
}
function colorOf(uid){ return (S.profiles[uid] && S.profiles[uid].color) || hashColor(uid); }
function face(uid, sm, big){
  const n = nameOf(uid);
  const photo = (S.members[uid] && S.members[uid].photo) || (S.profileDocs[uid] && S.profileDocs[uid].photo);
  const src = photo ? blobUrl(photo) : null;
  const cls = 'face' + (sm ? ' sm' : '') + (big ? ' big' : '');
  if (src) return h('img', {class:cls, src, alt:n, title:n});
  return h('span', {class:cls, style:'background:' + colorOf(uid), title:n, role:'img', 'aria-label':n}, n.trim()[0] ? n.trim()[0].toUpperCase() : '?');
}
function groupSize(){ return Math.max(1, Number(S.trip && S.trip.groupSize) || Object.keys(S.members).length || 1); }
function memberIds(){ return Object.keys(S.members); }
function heartsOf(idea){ return Object.entries(idea.hearts || {}).filter(([,v]) => v === true).map(([k]) => k); }
function isAllIn(idea){ const n = heartsOf(idea).length; return groupSize() > 1 && n >= groupSize(); }

function tripDays(){
  const t = S.trip; if (!t || !isoDate(t.start) || !isoDate(t.end)) return [];
  const out = []; let d = D(t.start); const e = D(t.end);
  while (d <= e && out.length < 31){ out.push(d.toISOString().slice(0,10)); d = new Date(d.getTime() + 864e5); }
  return out;
}

let toastTimer;
function toast(msg){
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = h('div', {class:'toast', role:'status'}, msg); document.body.append(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 4200);
}

async function write(path, fn){
  if (!S.db){ toast('Logg inn for å gjøre endringer.'); return false; }
  if (S.pending.has(path)) return false;
  S.pending.add(path);
  try { await fn(); return true; }
  catch(e){
    const code = e && e.code;
    if (code === 'unavailable'){
      await sleep(400 + Math.random()*700);
      try { await fn(); return true; } catch(e2){ toast('Fikk ikke lagret. Prøv igjen om litt.'); }
    } else if (code === 'invalid_argument'){
      S.canWrite = false; toast('Du kan se turen, men ikke endre den. Be den som administrerer turen om å legge til e-posten din.'); render();
    } else if (code === 'quota_exceeded'){ toast('Lagringsplassen er full. Slett noe før du legger til mer.'); }
    else if (code === 'revoked'){ S.canWrite = false; render(); }
    else toast('Fikk ikke lagret. Prøv igjen.');
    return false;
  } finally { S.pending.delete(path); }
}

/* ---------- boot ---------- */
render();
(async () => {
  const c = window.claude;
  if (!c || !c.use){ S.noDb = true; render(); return; }
  const [db, user, assets] = await Promise.all([c.use('db'), c.use('user'), c.use('assets')]);
  S.db = db; S.user = user; S.assets = assets;
  if (!db){ S.noDb = true; render(); return; }
  if (user){
    try { S.me = await user.id(); } catch(e){}
    try { const w = await user.can('data.write'); if (w === false) S.canWrite = false; } catch(e){}
  }
  const timer = setTimeout(() => { if (!S.confirmed){ S.timedOut = true; render(); } }, 10000);
  const done = (key, snap) => {
    S.loaded[key] = true;
    if (snap && snap.metadata && !snap.metadata.fromCache && Object.values(S.loaded).every(Boolean)){ S.confirmed = true; S.timedOut = false; clearTimeout(timer); }
  };
  const onErr = key => e => { S.loaded[key] = true; clearTimeout(timer); if (e && e.code !== 'revoked') toast('Mistet kontakten med turen. Last inn siden på nytt.'); render(); };

  // Hvilken tur: ?tur=ID i adressen, ellers den du så på sist
  const q = new URLSearchParams(location.search).get('tur');
  let tid = q; try { if (q) localStorage.setItem('yaffle-trip', q); else tid = localStorage.getItem('yaffle-trip'); } catch(e){}
  S.rdb = db; S.tripId = tid || null;
  if (window.yaffleNotice) setTimeout(() => toast(window.yaffleNotice), 300);

  db.collection('trips').onSnapshot(s => {
    S.trips = s.docs.map(d => ({id:d.id, ...d.data()}));
    for (const t of S.trips) if (!(t.id in S.tripMembers)){
      S.tripMembers[t.id] = [];
      db.collection('trips/' + t.id + '/members').onSnapshot(m => { S.tripMembers[t.id] = m.docs.map(d => d.id); render(); }, () => {});
      if (!isTreff(t)) db.collection('trips/' + t.id + '/items').onSnapshot(r => { S.tripItems[t.id] = r.docs.map(d => ({id:d.id, ...d.data()})); render(); }, () => {});
      if (isTreff(t)) db.collection('trips/' + t.id + '/rsvp').onSnapshot(r => { S.rsvp[t.id] = Object.fromEntries(r.docs.map(d => [d.id, (d.data() || {}).answer])); render(); }, () => {});
      if (isTreff(t)) db.collection('trips/' + t.id + '/polls').onSnapshot(r => { S.polls[t.id] = r.docs.map(d => ({id:d.id, ...d.data()})); if (pollViews[t.id]) pollViews[t.id](); }, () => {});
      if (isTreff(t)) db.collection('trips/' + t.id + '/bring').onSnapshot(r => { S.bring[t.id] = r.docs.map(d => ({id:d.id, ...d.data()})); if (bringViews[t.id]) bringViews[t.id](); render(); }, () => {});
    }
    S.loaded.trips = true; render();
  }, () => { S.loaded.trips = true; render(); });
  db.collection('profiles').onSnapshot(s => { S.profileDocs = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); S.loaded.profiles = true; mergeMembers(); render(); }, () => {});

  if (!S.tripId){ if (!HOME_VIEWS.includes(S.view)) S.view = 'hjem'; for (const k of ['trip','items','ideas','members']) S.loaded[k] = true; S.confirmed = true; clearTimeout(timer); render(); return; }
  const base = 'trips/' + S.tripId + '/';
  S.db = { doc: p => p === 'trip/main' ? db.doc('trips/' + S.tripId) : db.doc(base + p), collection: p => db.collection(base + p) };
  window.yaffleTrip = S.tripId;

  S.db.doc('trip/main').onSnapshot(s => {
    S.trip = s.exists ? s.data() : null; done('trip', s);
    // Et treff har ingen egen planside: vis forsiden og åpne treffet
    if (isTreff(S.trip) && !S.treffOpened){ S.treffOpened = true; S.view = 'hjem'; try { localStorage.removeItem('yaffle-trip'); } catch(_){} const id = S.tripId; setTimeout(() => { const t = S.trips.find(x => x.id === id); if (t) openTreff(t); }, 400); }
    render();
  }, onErr('trip'));
  S.db.collection('items').onSnapshot(s => { S.items = s.docs.map(d => ({id:d.id, ...d.data()})); done('items', s); render(); if (itemDetailId && sheet.open) itemDetail(itemDetailId); }, onErr('items'));
  S.db.collection('ideas').onSnapshot(s => {
    S.ideas = s.docs.map(d => ({id:d.id, ...d.data()}));
    const now = new Set(S.ideas.filter(isAllIn).map(i => i.id));
    if (S.prevAllIn) for (const id of now) if (!S.prevAllIn.has(id)) S.flash.add(id);
    S.prevAllIn = now;
    done('ideas', s); render();
    if (detailId && sheet.open) ideaDetail(detailId);
  }, onErr('ideas'));
  S.db.collection('packing').onSnapshot(s => { S.packing = s.docs.map(d => ({id:d.id, ...d.data()})); render(); }, () => {});
  S.db.collection('personal').onSnapshot(s => { S.personal = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); render(); }, () => {});
  S.db.collection('prep').onSnapshot(s => { S.prep = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); render(); }, () => {});
  S.db.collection('members').onSnapshot(s => {
    S.memberDocs = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
    mergeMembers(); done('members', s); refreshProfiles(); render();
  }, onErr('members'));
})();

function mergeMembers(){
  S.members = Object.fromEntries(Object.keys(S.memberDocs).map(id => [id, {...S.memberDocs[id], ...(S.profileDocs[id] || {})}]));
}
async function saveProfile(patch){
  if (!S.me || !S.rdb) return false;
  const ref = S.rdb.doc('profiles/' + S.me);
  return write('profiles/' + S.me, () => S.profileDocs[S.me] ? ref.update(patch) : ref.set({...patch}));
}
async function maybeJoin(){
  return;
  S.joined = true;
  let nick = '';
  try { const me = await S.user.me(); nick = me.name ? me.name.split(' ')[0] : ''; } catch(e){}
  await write('members/' + S.me, () => S.db.doc('members/' + S.me).set({nick, joinedAt: Date.now()}));
}

let profileKey = '';
async function refreshProfiles(){
  if (!S.user) return;
  const ids = new Set(memberIds());
  S.ideas.forEach(i => { if (i.addedBy) ids.add(i.addedBy); heartsOf(i).forEach(x => ids.add(x)); });
  S.items.forEach(i => { if (i.paidBy) ids.add(i.paidBy); });
  if (S.me) ids.add(S.me);
  const list = [...ids].sort(); if (!list.length) return;
  try {
    const ps = await S.user.profiles(list);
    const key = list.map(id => id + ':' + (ps[id] && ps[id].name) + (ps[id] && ps[id].color)).join('|');
    if (key !== profileKey){ profileKey = key; S.profiles = ps; render(); }
  } catch(e){}
}

window.addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  if (['plan','ideer','pakk','penger','hjem','chat','venner'].includes(v) && v !== S.view){ S.view = v; render(); }
});
function go(v){ S.view = v; try { history.replaceState(null, '', '#' + v); } catch(e){ location.hash = v; } render(); }

/* ---------- render ---------- */
function render(){
  const app = document.getElementById('app');
  const y = window.scrollY;
  const keep = {}; app.querySelectorAll('input[id]').forEach(el => { if (el.value) keep[el.id] = el.value; });
  const focusId = document.activeElement && app.contains(document.activeElement) ? document.activeElement.id : null;
  app.replaceChildren(...[...view()].flat(9).filter(k => k != null && k !== false));
  for (const [id, v] of Object.entries(keep)){ const el = document.getElementById(id); if (el && !el.value) el.value = v; }
  if (focusId){ const el = document.getElementById(focusId); if (el) el.focus({preventScroll:true}); }
  window.scrollTo(0, y);
  S.flash.clear();
}


function view(){
  const loading = S.db && !S.loaded.trip;
  if (S.noDb) return [topBar(), h('div', {class:'empty', style:'margin-top:40px'}, h('h3', null, 'Turen vises ikke her'), h('p', null, 'Får ikke kontakt med databasen. Sjekk innstillingene i src/config.js.'))];
  if (loading && !S.timedOut) return [window.yaffleLoader ? window.yaffleLoader() : h('p', {class:'muted'}, 'Henter turen …')];
  if (S.db && !S.loaded.trip && S.timedOut) return [topBar(), h('div', {class:'notice'}, 'Får ikke kontakt med turen akkurat nå. Sjekk nettet, så prøver siden igjen av seg selv.')];

  if (S.me && S.canWrite && S.loaded.profiles && !S.skipNick && !(S.profileDocs[S.me] && S.profileDocs[S.me].nick)) return [topBar(), onboard()];
  if (S.view === 'chat') return [...chatListView(), bottomNav()];
  if (S.view === 'venner') return [friendsView(), bottomNav()];
  if (S.view === 'hjem' || !S.tripId) return [topBar(), ...homeView(), bottomNav()];

  if (!S.trip) return [topBar(), h('div', {class:'onboard'},
    h('h2', null, 'Fant ikke turen'),
    h('p', null, 'Enten finnes den ikke, eller så er du ikke med på den. Be om en invitasjonslenke fra noen i gjengen.'),
    h('button', {class:'btn dark', onclick:() => goHome()}, 'Til turene dine')
  )];

  const out = [hero()];
  if (S.timedOut) out.push(h('div', {class:'notice'}, 'Får ikke kontakt akkurat nå, så det du ser kan være utdatert.'));
  if (!S.canWrite) out.push(h('div', {class:'notice'}, 'Du kan se turen, men ikke endre den. Be den som administrerer turen om å legge til e-posten din.'));
  out.push(...tabs());
  if (S.view === 'plan') out.push(...planView());
  else if (S.view === 'ideer') out.push(...boardView());
  else if (S.view === 'pakk') out.push(...packView());
  else if (S.view === 'penger') out.push(...moneyView());
  if (S.canWrite && S.view === 'plan') out.push(h('div', {class:'addbar'}, h('button', {type:'button', class:'btn primary', onclick:() => ideaSheet(null)}, h('span', {svg:ICONS.plus, style:'display:inline-flex'}), 'Legg til sted')));
  return out;
}

// Toppen: hele «Yay, waffles»-logoen. Med Veiskille vises symbolet og navnet som før.
function topBar(){
  return h('div', {class:'top'},
    h('a', {class:'brand', href:'#hjem', 'aria-label':'Yaffle, til forsiden', onclick: e => { e.preventDefault(); goHome(); }},
      h('span', {class:'brandmark', 'aria-hidden':'true', svg:LOGO}), h('span', {class:'wordmark', 'aria-hidden':'true'}, 'Yaffle')),
    S.me ? h('button', {class:'mebtn', 'aria-label':'Din profil', onclick:() => meSheet()}, face(S.me, false, true)) : null
  );
}
const HOME_VIEWS = ['hjem', 'chat', 'venner'];
function bottomNav(){
  const unread = S.trips.reduce((n, t) => n + unreadChat(t.id), 0);
  const item = (id, label, icon, badge) => h('button', {type:'button', class:'bn-item', 'aria-current': S.view === id ? 'page' : null, onclick:() => { if (S.view !== id){ go(id); window.scrollTo(0, 0); } }},
    h('span', {class:'bn-ic', svg:icon, 'aria-hidden':'true'}), label, badge ? h('b', {class:'chatbadge', 'aria-label':badge + ' uleste'}, badge) : null);
  return h('div', {class:'bottomnav'},
    h('nav', {class:'bn', 'aria-label':'Hovedmeny'}, item('hjem', 'Hjem', ICONS.home), item('chat', 'Chat', ICONS.chat, unread), item('venner', 'Venner', ICONS.users)),
    h('button', {type:'button', class:'bn-add', 'aria-label':'Lag noe nytt', onclick:() => createSheet(), svg:ICONS.plus}));
}


function resizeImage(file, max){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height); const out = Math.min(max, side);
      const c = document.createElement('canvas'); c.width = out; c.height = out;
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('load')); };
    img.src = url;
  });
}

function meSheet(){
  const me = S.profileDocs[S.me] || S.members[S.me] || {};
  const nick = h('input', {class:'input', id:'me-nick', value: me.nick || '', maxlength:'24', placeholder:'Navnet ditt'});
  const pic = h('div', {class:'me-pic'}, face(S.me, false, true));
  const input = h('input', {type:'file', accept:'image/*', onchange: async ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
    if (!S.assets){ toast('Du kan ikke laste opp bilder.'); return; }
    toast('Laster opp bildet …');
    try {
      const blob = await resizeImage(f, 512);
      const r = await S.assets.upload(blob, {type:'image/jpeg', folder:'profiles/' + S.me});
      const ok = await saveProfile({photo: r.id});
      if (ok){ toast('Profilbildet er lagret'); meSheet(); }
    } catch(e){ toast('Fikk ikke brukt bildet. Prøv et annet (iPhone-bilder: ta et skjermbilde).'); }
  }});
  openSheet(
    h('h2', null, 'Din profil'),
    h('div', {class:'me-top'}, pic, h('label', {class:'attach'}, input, h('span', {svg:ICONS.clip, style:'display:inline-flex'}), me.photo ? 'Bytt bilde' : 'Last opp bilde')),
    h('form', {class:'form', style:'margin-top:16px', onsubmit: async e => {
      e.preventDefault(); const v = nick.value.trim(); if (!v) return nick.focus();
      const ok = await saveProfile({nick: v});
      if (ok) toast('Navnet er lagret');
    }}, field('Navn', 'me-nick', nick), h('div', {class:'actions'}, h('span'), h('button', {class:'btn primary', type:'submit'}, 'Lagre navn'))),
    h('div', {class:'field', style:'margin-top:18px'}, h('label', null, 'Kalender'),
      h('button', {class:'btn ghost', type:'button', onclick:() => calendarSheet()}, 'Vis Yaffle i kalenderen min')),
    h('div', {class:'me-links'},
      window.yaffleChangePassword ? h('button', {class:'btn ghost', type:'button', onclick:() => { sheet.close(); window.yaffleChangePassword(); }}, 'Bytt passord') : null,
      window.yaffleSignOut ? h('button', {class:'btn danger', type:'button', onclick:() => window.yaffleSignOut()}, 'Logg ut') : null)
  );
}

function coverImg(src, fallback, cls){
  return h('img', {class:cls || 'cover', src: src || fallback, alt:'', referrerpolicy:'no-referrer', onerror: e => { if (!e.target.dataset.fb){ e.target.dataset.fb = '1'; e.target.src = fallback; } }});
}
const HUS = '/brand/cover-hus.svg', VAFFEL = '/brand/cover-vaffel.svg';
function hero(){
  const t = S.trip, days = tripDays(), cd = countdown(), ids = memberIds();
  const n = S.tripId ? (subscribeChat(S.tripId), unreadChat(S.tripId)) : 0;
  const round = (icon, label, fn, badge) => h('button', {type:'button', class:'roundbtn', 'aria-label':label, onclick:fn}, h('span', {svg:icon, style:'display:inline-flex', 'aria-hidden':'true'}), badge ? h('b', {class:'chatbadge'}, badge) : null);
  return h('header', {class:'triphead'},
    h('div', {class:'tripcover'}, coverImg(tripCover(t), HUS),
      h('div', {class:'tripcover-bar'}, round(ICONS.back, 'Tilbake til turene', () => goHome()),
        h('span', null,
          round(ICONS.chat, n ? 'Chat, ' + n + ' nye meldinger' : 'Chat', () => chatSheet(S.tripId, t.title), n),
          round(ICONS.useradd, 'Inviter flere', () => inviteSheet()),
          S.canWrite ? round(ICONS.edit, 'Endre turdetaljer', () => tripSheet()) : null))),
    h('div', {class:'tripname'},
      h('div', null, h('h1', null, t.title || 'Turen'),
        h('p', null, [days.length ? dateSpan(days[0], days[days.length - 1]) : 'Datoer ikke satt', cd.pill].filter(Boolean).join(', '))),
      ids.length ? h('button', {class:'stack-btn', 'aria-label':'Se gjengen', onclick:() => crewSheet()}, h('span', {class:'faces'}, ids.slice(0, 5).map(id => face(id, true)))) : null)
  );
}
// 12.–15. mars, eller 30. april – 2. mai
function dateSpan(from, to){
  const a = D(from), b = D(to || from);
  if (from === (to || from)) return a.getUTCDate() + '. ' + MONL[a.getUTCMonth()];
  return a.getUTCMonth() === b.getUTCMonth() ? a.getUTCDate() + '.–' + b.getUTCDate() + '. ' + MONL[b.getUTCMonth()] : a.getUTCDate() + '. ' + MONL[a.getUTCMonth()] + ' – ' + b.getUTCDate() + '. ' + MONL[b.getUTCMonth()];
}

// Datoene under turnavnet: TOR 19. — SØN 22. NOVEMBER

function crewSheet(){
  const ids = memberIds().slice().sort((a, b) => (a === S.me ? -1 : b === S.me ? 1 : nameOf(a).localeCompare(nameOf(b), 'nb')));
  const missing = Math.max(0, groupSize() - ids.length);
  openSheet(h('h2', null, 'Gjengen'),
    h('div', {class:'crew-row', style:'margin-bottom:20px'},
      ids.map(id => h('div', {class:'crew-person'}, face(id, false, true), h('span', null, id === S.me ? nameOf(id) + ' (deg)' : nameOf(id)))),
      Array.from({length:missing}, () => h('div', {class:'crew-person'}, h('span', {class:'face big ghost', 'aria-hidden':'true'}, '?'), h('span', {class:'muted'}, 'Ikke logget inn')))),
    h('div', {style:'display:flex;flex-wrap:wrap;gap:10px'},
      S.tripId ? h('button', {class:'btn primary', onclick:() => inviteSheet()}, 'Inviter flere') : null,
      S.me ? h('button', {class:'btn ghost', onclick:() => meSheet()}, 'Endre profilen din') : null));
}

function countdown(){
  const days = tripDays(); if (!days.length) return {big:'Snart', small:''};
  const now = new Date(); const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12));
  const diff = Math.round((D(days[0]) - today) / 864e5);
  const left = Math.round((D(days[days.length-1]) - today) / 864e5);
  if (diff > 1) return {big: diff + ' dager', small:'til dere drar til ' + (S.trip.title || 'turen'), pill:'om ' + diff + ' dager', daysTo:diff};
  if (diff === 1) return {big:'I morgen!', small:'Pakk sekken', pill:'i morgen!', live:true, daysTo:1};
  if (left >= 0) return {big:'Dag ' + (1 - diff) + ' av ' + days.length, small:'God tur!', pill:'dag ' + (1 - diff) + ' av ' + days.length, live:true};
  return {big:'Hjemme igjen', small:'Håper det var en fin tur', pill:'hjemme igjen'};
}


/* ---------- penger ---------- */
// Kurser til NOK hentes fra Frankfurter (ECB-kurser). Reserven brukes hvis den ikke svarer.
const FALLBACK_RATES = {NOK:1, PLN:2.5, EUR:11.7};
const FX = {rates:{...FALLBACK_RATES}, date:null, live:false, loading:false};
function loadRates(){
  if (FX.loading || FX.live) return; FX.loading = true;
  fetch('https://api.frankfurter.app/latest?from=NOK&to=PLN,EUR')
    .then(r => r.ok ? r.json() : null)
    .then(j => { if (!j || !j.rates) return; for (const [k, v] of Object.entries(j.rates)) if (v > 0) FX.rates[k] = 1 / v; FX.date = j.date; FX.live = true; render(); })
    .catch(() => {}).finally(() => { FX.loading = false; });
}
const toNok = (amount, cur) => amount * (FX.rates[cur || 'NOK'] || 1);

function moneyView(){
  loadRates();
  const costs = S.items.filter(i => Number(i.cost) > 0)
    .map(i => ({i, nok: toNok(Number(i.cost), i.currency)}))
    .sort((a, b) => b.nok - a.nok);
  if (!costs.length) return [h('div', {class:'empty'}, h('h3', null, 'Ingen priser ennå'), h('p', null, 'Legg inn pris på bookingene i planen, så ser du her hva turen koster.'))];

  const total = costs.reduce((a, c) => a + c.nok, 0);
  const otherPapers = S.items.filter(i => !(Number(i.cost) > 0) && (i.attachments || []).length);
  const n = groupSize();
  const byKind = {};
  for (const c of costs){ const k = c.i.kind || 'other'; byKind[k] = (byKind[k] || 0) + c.nok; }
  const kinds = Object.entries(byKind).sort((a, b) => b[1] - a[1]);
  const foreign = [...new Set(costs.map(c => c.i.currency).filter(c => c && c !== 'NOK'))];
  const rateLine = foreign.map(c => '1 ' + (CUR[c] || c) + ' = ' + FX.rates[c].toFixed(2).replace('.', ',') + ' kr').join(' · ');

  return [
    h('section', {class:'moneycard', style:'margin-bottom:24px'},
      h('div', {class:'kicker'}, 'Hele turen'),
      h('div', {class:'moneybig'}, money(Math.round(total), 'NOK')),
      h('div', {class:'moneysub'}, 'ca. ', h('b', null, money(Math.round(total / n), 'NOK')), ' per person når dere er ' + n),
      foreign.length ? h('div', {class:'muted', style:'font-size:13px'}, rateLine + (FX.live ? ' (kurs ' + FX.date.split('-').reverse().join('.') + ')' : ' (omtrentlig kurs)')) : null
    ),
    h('section', {class:'moneysection'}, h('h3', null, 'Fordelt på'),
      h('div', {class:'stack'}, kinds.map(([k, v]) => h('div', {class:'kindrow'},
        h('div', {class:'tile ' + k, svg: ICONS[k] || ICONS.other, 'aria-hidden':'true', style:'width:36px;height:36px;border-radius:11px'}),
        h('div', {style:'flex:1;min-width:0'},
          h('div', {style:'display:flex;justify-content:space-between;gap:8px'}, h('b', null, KIND_LABEL[k] || 'Annet'), h('b', {style:'font-variant-numeric:tabular-nums'}, money(Math.round(v), 'NOK'))),
          h('div', {class:'bar', style:'margin:6px 0 0'}, h('span', {style:'width:' + (v / total * 100) + '%'}))))))),
    h('section', {class:'moneysection'}, h('h3', null, 'Alle kostnader'),
      h('div', {class:'stack'}, costs.map(({i, nok}) => h('div', {class:'payrow'},
        h('div', null, h('b', null, i.title), h('span', {class:'muted'}, isoDate(i.date) ? ' · ' + dayLabel(i.date, true) : '')),
        h('div', {style:'text-align:right;font-variant-numeric:tabular-nums;margin-left:auto'},
          h('b', null, money(Math.round(nok), 'NOK')),
          h('div', {class:'muted', style:'font-size:13px'}, (i.currency && i.currency !== 'NOK' ? money(Number(i.cost), i.currency) + ' · ' : '') + money(Math.round(nok / n), 'NOK') + ' hver')),
        (i.attachments || []).length ? h('div', {class:'files', style:'width:100%'}, i.attachments.map(fileChip)) : null)))),
    otherPapers.length ? h('section', {class:'moneysection'}, h('h3', null, 'Andre papirer'),
      h('div', {class:'stack'}, otherPapers.map(i => h('div', {class:'payrow'},
        h('div', null, h('b', null, i.title), h('span', {class:'muted'}, isoDate(i.date) ? ' · ' + dayLabel(i.date, true) : '')),
        h('div', {class:'files', style:'width:100%'}, i.attachments.map(fileChip)))))) : null
  ];
}

function tabs(){
  const nIdeas = S.ideas.filter(i => !isoDate(i.day) || !tripDays().includes(i.day)).length;
  const t = (id, label, n) => h('button', {class:'tab', role:'tab', 'aria-selected': String(S.view === id), onclick:() => go(id)}, label, n ? h('sup', null, n) : null);
  return [h('nav', {class:'tabs', role:'tablist', 'aria-label':'Visning'}, t('plan','Plan'), t('ideer','Steder', nIdeas), t('pakk','Pakk', packLeft() || null), t('penger','Penger'))];
}

/* ---------- plan ---------- */
function sortKey(x){ return (x.time || '') + '|' + String(x.order != null ? x.order : 999).padStart(4,'0') + '|' + (x.createdAt || 0); }

function planView(){
  const days = tripDays();
  const stays = S.items.filter(i => i.kind === 'stay' && isoDate(i.date) && isoDate(i.endDate));
  const now = new Date(); const todayIso = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
  const cols = days.map(day => {
    // Bookinger uten klokkeslett (f.eks. taxi) plasseres foran neste booking med klokkeslett, etter rekkefølgen de ble lagt inn
    const dayItems = S.items.filter(i => i.date === day).sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || (a.createdAt || 0) - (b.createdAt || 0));
    const landed = S.items.filter(i => arrivesLater(i) && i.endDate === day).map(i => i.endTime || '00:00').sort().pop();
    const eff = new Map();
    dayItems.forEach((it, k) => {
      if (it.time){ eff.set(it, it.time + '|1'); return; }
      const next = dayItems.slice(k + 1).find(x => x.time), prev = dayItems.slice(0, k).reverse().find(x => x.time);
      eff.set(it, next ? next.time + '|0' : prev ? prev.time + '|2' : landed ? landed + '|2' : '00:00|0');
    });
    const key = e => (e.type === 'item' ? eff.get(e.x) : e.type === 'arrival' ? (e.x.endTime || '00:00') + '|0' : (e.x.time ? e.x.time + '|1' : '99:99|9')) + '|' + String(e.x.order != null ? e.x.order : 999).padStart(4,'0') + '|' + (e.x.createdAt || 0);
    const entries = [
      ...dayItems.map(i => ({type:'item', x:i})),
      ...S.items.filter(i => arrivesLater(i) && i.endDate === day).map(i => ({type:'arrival', x:i})),
      ...S.ideas.filter(i => i.day === day).map(i => ({type:'idea', x:i}))
    ].sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
    const sleeping = stays.filter(s => s.date < day && s.endDate > day);
    const d = D(day), where = placesOn(day);
    return h('section', {class:'pday' + (day === todayIso ? ' today' : ''), id:'dag-' + day, 'aria-label':dayLabel(day)},
      h('div', {class:'pday-head'},
        h('h2', null, d.getUTCDate() + '. ' + MONL[d.getUTCMonth()] + ' ', h('span', null, WD[d.getUTCDay()]), day === todayIso ? h('em', null, 'I dag') : null),
        S.canWrite ? h('button', {type:'button', class:'roundbtn soft', 'aria-label':'Legg til ' + dayLabel(day).toLowerCase(), onclick:() => addToDaySheet(day), svg:ICONS.plus}) : null),
      where.length ? h('p', {class:'pday-where'}, where.join(' → ')) : null,
      weatherLine(day),
      entries.map((e, k) => e.type === 'item' ? itemRow(e.x, onTheWay(e) && k > 0 && onTheWay(entries[k - 1])) : e.type === 'arrival' ? arrivalRow(e.x) : plannedIdeaRow(e.x)),
      !entries.length ? h('p', {class:'muted pday-empty'}, 'Ingen planer ennå') : null,
      sleeping.map(s => h('p', {class:'sleep'}, h('span', {svg:ICONS.stay, 'aria-hidden':'true'}), 'Dere bor på ' + s.title)));
  });
  const loose = S.items.filter(i => !days.includes(i.date));
  if (loose.length) cols.push(h('section', {class:'pday'},
    h('div', {class:'pday-head'}, h('h2', null, 'Uten dato ', h('span', null, 'utenfor turdatoene'))),
    loose.sort((a,b) => sortKey(a) < sortKey(b) ? -1 : 1).map(i => itemRow(i))));
  if (!cols.length) return [h('div', {class:'empty'}, h('h3', null, 'Ingen datoer ennå'), h('p', null, 'Legg inn når turen starter og slutter, så får hver dag sin egen plan.'), S.canWrite ? h('button', {class:'btn primary', style:'margin-top:14px', onclick:() => tripSheet()}, 'Velg datoer') : null)];
  const jump = day => { const el = document.getElementById('dag-' + day); if (el) el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'}); };
  const chips = h('div', {class:'daypick', role:'group', 'aria-label':'Gå til dag'},
    days.map(d => h('button', {type:'button', class: d === todayIso ? 'today' : null, 'aria-label':dayLabel(d), onclick:() => jump(d)}, h('span', null, WD[D(d).getUTCDay()].slice(0, 3)), h('b', null, D(d).getUTCDate() + '.'))));
  if (!S.jumpedToday && days.includes(todayIso) && todayIso !== days[0]){ S.jumpedToday = true; setTimeout(() => jump(todayIso), 60); }
  return [days.length > 1 ? chips : null, prepCard(), h('div', {class:'pdays'}, cols)];
}
// Transport som kommer rett etter hverandre bindes sammen med en strek, så reisen leses som én
const onTheWay = e => e.type === 'arrival' || (e.type === 'item' && isTravel(e.x.kind));
function arrivalRow(i){
  return h('button', {type:'button', class:'row', onclick:() => itemDetail(i.id)}, itemThumb(i),
    h('span', {class:'row-txt'}, h('b', null, i.title || KIND_LABEL[i.kind]), h('small', null, i.endTime ? h('strong', null, i.endTime) : null, 'Fremme')));
}
function itemRow(i, joined){
  const kind = i.kind || 'other', atts = (i.attachments || []).length;
  const st = i.booked === 'no' ? ['todo', 'Må bookes'] : i.pay === 'unpaid' ? ['todo', 'Ikke betalt'] : i.booked === 'yes' ? ['ok', 'Booket'] : null;
  const w = whenOf(i, true), label = KIND_LABEL[kind] || 'Annet';
  // «Ferje Kristiansand → Hirtshals» trenger ikke «Ferje» en gang til under
  const said = isTravel(kind) && w.time && String(i.title || '').toLowerCase().startsWith(label.toLowerCase());
  return h('button', {type:'button', class:'row' + (joined ? ' joined' : ''), onclick:() => itemDetail(i.id)},
    itemThumb(i),
    h('span', {class:'row-txt'}, h('b', null, i.title || KIND_LABEL[kind] || 'Uten navn'),
      h('small', null, w.time ? h('strong', null, w.time) : null, w.note ? cap(w.note) : said ? null : label, atts ? h('span', {class:'row-att', svg:ICONS.clip, 'aria-label':atts + ' vedlegg'}) : null)),
    st ? h('span', {class:'pill ' + st[0]}, st[1]) : null);
}
// Bookinger viser bildet sitt hvis de har et, ellers ikonet for typen
function itemThumb(i){
  const img = ideaImage(i);
  return h('span', {class:'row-ic', 'aria-hidden':'true'}, h('span', {svg:ICONS[i.kind] || ICONS.other, style:'display:inline-flex'}),
    img ? h('img', {src:img.src, alt:'', loading:'lazy', referrerpolicy:'no-referrer', onerror: e => e.target.remove()}) : null);
}
function ideaThumb(i, cls){
  const img = ideaImage(i), c = catOf(i.category)[1];
  return h('span', {class:'thumbimg' + (cls ? ' ' + cls : ''), style:catStyle(c), 'aria-hidden':'true'}, h('span', {svg:ICONS[c.icon] || ICONS.other, style:'display:inline-flex'}),
    img ? h('img', {src:img.src, alt:'', loading:'lazy', referrerpolicy:'no-referrer', onerror: e => e.target.remove()}) : null);
}
function plannedIdeaRow(i){
  const who = heartsOf(i);
  return h('button', {type:'button', class:'row', onclick:() => ideaDetail(i.id)}, ideaThumb(i),
    h('span', {class:'row-txt'}, h('b', null, i.title || 'Sted'), h('small', null, i.time ? h('strong', null, i.time) : null, catOf(i.category)[0])),
    who.length ? h('span', {class:'faces'}, who.slice(0, 4).map(id => face(id, true))) : null);
}
let itemDetailId = null;
function itemDetail(id){
  const i = S.items.find(x => x.id === id);
  if (!i){ if (itemDetailId && sheet.open) sheet.close(); return; }
  const img = ideaImage(i);
  const hero = img ? h('div', {class:'detail-hero itemhero'}, h('img', {src:img.src, alt:'', referrerpolicy:'no-referrer', onerror: e => e.target.parentNode.remove()}),
    img.credit ? h('a', {class:'credit', href:img.page, target:'_blank', rel:'noopener'}, 'Foto: ' + img.credit) : null) : null;
  openSheet(h('div', {class:'itemdetail' + (hero ? ' hasimg' : '')}, hero, itemCard(i)));
  itemDetailId = id;
}
sheet.addEventListener('close', () => { itemDetailId = null; });
function addToDaySheet(day){
  const opt = (icon, t, d, fn) => h('button', {type:'button', class:'typecard', onclick:fn}, h('span', {class:'typeicon', svg:icon, 'aria-hidden':'true'}), h('span', {class:'typetxt'}, h('b', null, t), h('span', null, d)));
  openSheet(h('h2', null, dayLabel(day)), h('div', {class:'typegrid'},
    opt(ICONS.pin, 'Et sted', 'Restaurant, kafé, museum eller noe dere vil se', () => ideaSheet(null, {day})),
    opt(ICONS.flight, 'En booking', 'Fly, ferje, tog, overnatting eller billetter, med kvittering', () => itemSheet(null, day))));
}

/* ---------- før dere reiser: apper og ting å ordne ---------- */
// Steder vi vet hvilke apper som brukes. Sjekket nov. 2026.
const PLACE_TIPS = [
  {match:/gda[nń]sk|sopot|gdynia|tr[oó]jmiasto|warszawa|warsaw|krak[oó]w|wroc[lł]aw|pozna[nń]|polen|poland/i, country:'Polen', tips:[
    {key:'ride-pl', title:'Bolt eller Uber', note:'Begge kjører i Gdańsk og Sopot, og Bolt er ofte billigst. FreeNow bestiller vanlige taxier. Legg inn betalingskort før dere drar.', group:'Apper'},
    {key:'transit-pl', title:'Jakdojade', note:'Rutetider og billetter for buss, trikk og SKM-toget mellom Gdańsk og Sopot, på engelsk.', group:'Apper'},
    {key:'money-pl', title:'Betal i zloty', note:'Polen bruker zloty (PLN). Kort fungerer nesten overalt. Velg å betale i PLN, ikke NOK, når terminalen spør, så slipper dere dårlig kurs.', group:'Ordne'}
  ]}
];
const AIRLINES = [
  ['Ryanair', /ryanair|\bFR\d{2,4}\b/i], ['Norwegian', /norwegian|\bDY\d{2,4}\b/i], ['SAS', /\bSAS\b|\bSK\d{2,4}\b/], ['Widerøe', /wider[oø]e|\bWF\d{2,4}\b/i],
  ['Wizz Air', /wizz|\bW6\d{2,4}\b/i], ['easyJet', /easyjet|\bU2\d{2,4}\b/i], ['KLM', /\bKLM\b|\bKL\d{2,4}\b/], ['Lufthansa', /lufthansa|\bLH\d{2,4}\b/i]
];
function prepList(){
  const out = [];
  const flights = S.items.filter(i => i.kind === 'flight');
  const seen = new Set();
  for (const f of flights){
    const txt = (f.title || '') + ' ' + (f.details || '');
    for (const [name, re] of AIRLINES){
      if (!re.test(txt) || seen.has(name)) continue;
      seen.add(name);
      const reserved = flights.some(x => /sete|seat/i.test(x.details || ''));
      if (name === 'Ryanair'){
        out.push({key:'app-ryanair', title:'Ryanair-appen', note:'Boardingkortet finnes bare i appen. Utskrift og PDF godtas ikke.', group:'Apper'});
        out.push({key:'checkin-ryanair', title:'Sjekk inn hos Ryanair', note: reserved
          ? 'Dere har kjøpt seter, så innsjekk er åpen fra 60 dager før. Den stenger 2 timer før avgang, og etter det koster det penger på flyplassen.'
          : 'Uten kjøpt sete åpner innsjekk 24 timer før avgang og stenger 2 timer før. Etter det koster det penger på flyplassen.', group:'Ordne'});
      } else {
        out.push({key:'app-' + name.toLowerCase().replace(/\W/g,''), title: name + '-appen', note:'Ha boardingkortet i appen, og sjekk inn så snart det åpner.', group:'Apper'});
      }
    }
  }
  const where = [(S.trip && S.trip.title) || '', ...tripFolders().map(f => f.name), ...S.items.filter(i => i.kind === 'stay').map(i => (i.title || '') + ' ' + (i.place || ''))].join(' ');
  for (const p of PLACE_TIPS) if (p.match.test(where)) out.push(...p.tips);
  out.push({key:'maps-offline', title:'Kart uten nett', note:'Last ned området i Google Maps eller Apple Maps, så finner dere fram selv uten dekning.', group:'Apper'});
  out.push({key:'id', title:'Pass eller nasjonalt ID-kort', note:'Sjekk at det ikke går ut før dere er hjemme igjen.', group:'Ordne'});
  out.push({key:'ehic', title:'Europeisk helsetrygdkort', note:'Gratis på helsenorge.no. Gir rett til nødvendig helsehjelp i EU/EØS.', group:'Ordne'});
  out.push({key:'insurance', title:'Reiseforsikring', note:'Sjekk at den gjelder, ofte via bank eller kredittkort.', group:'Ordne'});
  const hidden = new Set((S.trip && S.trip.prepHidden) || []);
  const edits = (S.trip && S.trip.prepEdits) || {};
  const extra = ((S.trip && S.trip.prepExtra) || []).map(x => ({key:'x-' + x.id, title:x.text, note:x.note || '', group:'Egne', own:true, id:x.id}));
  return [...out.filter(t => !hidden.has(t.key)).map(t => edits[t.key] ? {...t, title: edits[t.key].title || t.title, note: edits[t.key].note != null ? edits[t.key].note : t.note, edited:true} : t), ...extra];
}
function prepDone(uid, key){ const d = S.prep[uid] && S.prep[uid].done; return !!(d && d[key]); }
async function togglePrep(key){
  if (!S.me) return;
  const on = !prepDone(S.me, key);
  const path = 'prep/' + S.me;
  await write(path, () => S.prep[S.me] ? S.db.doc(path).update({done:{[key]: on ? Date.now() : null}}) : S.db.doc(path).set({done:{[key]: Date.now()}}));
}
function prepCard(){
  const days = tripDays();
  if (!days.length || !S.me) return null;
  const now = new Date(); const today = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
  if (today > days[0]) return null;
  const list = prepList(); if (!list.length) return null;
  const mine = list.filter(t => prepDone(S.me, t.key)).length;
  const all = mine === list.length;
  return h('button', {class:'prepcard' + (all ? ' done' : ''), onclick:() => prepSheet()},
    h('span', {class:'prepcard-ring', style:'--p:' + Math.round(mine / list.length * 100)}, h('b', null, mine), h('small', null, '/' + list.length)),
    h('span', {class:'prepcard-txt'}, h('b', null, all ? 'Du er klar til å reise' : 'Før dere reiser'),
      h('span', null, all ? 'Alt på sjekklisten er huket av.' : 'Apper å laste ned og ting å ordne')),
    h('span', {class:'prepcard-go', 'aria-hidden':'true'}, '›'));
}
function prepSheet(){
  let editing = null;
  const saveEdit = async (t, title, note) => {
    const tr = S.trip || {};
    if (!title){ toast('Punktet må ha et navn.'); return; }
    const patch = t.own
      ? {prepExtra: (tr.prepExtra || []).map(x => x.id === t.id ? {...x, text:title, note} : x)}
      : {prepEdits: {[t.key]: {title, note}}};
    await write('trip/main', () => S.db.doc('trip/main').update(patch));
    editing = null; draw();
  };
  const draw = () => {
    const list = prepList();
    const ids = memberIds();
    const groups = ['Apper', 'Ordne', 'Egne'].map(g => [g, list.filter(t => t.group === g)]).filter(([, l]) => l.length);
    const row = t => {
      if (editing === t.key){
        const ti = h('input', {class:'input', value:t.title, maxlength:'80', 'aria-label':'Navn på punktet'});
        const no = h('textarea', {class:'input', maxlength:'300', rows:'3', 'aria-label':'Beskrivelse', placeholder:'Beskrivelse (valgfritt)'}); no.value = t.note || '';
        setTimeout(() => ti.focus(), 30);
        ti.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); saveEdit(t, ti.value.trim(), no.value.trim()); } });
        return h('div', {class:'prep-row editing'}, h('div', {class:'prep-body', style:'display:grid;gap:8px'}, ti, no,
          h('div', {style:'display:flex;gap:8px;justify-content:flex-end;align-items:center'},
            t.edited ? h('button', {class:'linkbtn', type:'button', style:'margin-right:auto;font-size:13px', onclick: async () => {
              await write('trip/main', () => S.db.doc('trip/main').update({prepEdits: {[t.key]: null}})); editing = null; draw(); }}, 'Tilbake til forslaget') : null,
            h('button', {class:'btn ghost', type:'button', onclick:() => { editing = null; draw(); }}, 'Avbryt'),
            h('button', {class:'btn primary', type:'button', onclick:() => saveEdit(t, ti.value.trim(), no.value.trim())}, 'Lagre'))));
      }
      const done = prepDone(S.me, t.key);
      const who = ids.filter(id => prepDone(id, t.key));
      let armed = false;
      const rm = S.canWrite ? h('button', {class:'check-del', type:'button', 'aria-label':'Fjern ' + t.title + ' fra listen', onclick: async e => {
        e.stopPropagation();
        if (!armed){ armed = true; rm.textContent = 'Fjern?'; rm.classList.add('armed'); setTimeout(() => { armed = false; rm.textContent = '×'; rm.classList.remove('armed'); }, 3000); return; }
        const tr = S.trip || {};
        const patch = t.own ? {prepExtra: (tr.prepExtra || []).filter(x => x.id !== t.id)} : {prepHidden: [...new Set([...(tr.prepHidden || []), t.key])]};
        await write('trip/main', () => S.db.doc('trip/main').update(patch)); draw();
      }}, '×') : null;
      return h('div', {class:'prep-row' + (done ? ' on' : '')},
        h('button', {class:'prep-check', role:'checkbox', 'aria-checked': String(done), 'aria-label': t.title, onclick: async () => { await togglePrep(t.key); draw(); }}, done ? '✓' : ''),
        h('div', {class:'prep-body'}, S.canWrite ? h('button', {class:'prep-title', type:'button', title:'Endre', onclick:() => { editing = t.key; draw(); }}, t.title, h('span', {class:'prep-edit', 'aria-hidden':'true'}, 'Endre')) : h('b', null, t.title), t.note ? h('p', null, t.note) : null,
          ids.length > 1 ? h('div', {class:'prep-who'}, who.length ? h('span', {class:'faces'}, who.map(id => face(id, true))) : null, h('small', null, !who.length ? 'Ingen har huket av ennå' : who.length === ids.length ? 'Alle har ordnet det' : who.map(nameOf).join(', '))) : null),
        rm);
    };
    const inp = h('input', {class:'input', placeholder:'Legg til eget punkt', maxlength:'80', 'aria-label':'Nytt punkt'});
    const add = async () => {
      const v = inp.value.trim(); if (!v) return inp.focus();
      const tr = S.trip || {};
      await write('trip/main', () => S.db.doc('trip/main').update({prepExtra: [...(tr.prepExtra || []), {id: Date.now().toString(36), text:v}]})); draw();
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); add(); } });
    body.replaceChildren(...[
      h('p', {class:'muted', style:'margin:0 0 4px'}, 'Hver av dere huker av sin egen liste, så dere ser hvem som er klar. Forslagene bygger på bookingene og hvor dere skal.'),
      groups.map(([g, l]) => [h('div', {class:'section-label'}, g === 'Apper' ? 'Last ned' : g === 'Ordne' ? 'Ordne før avreise' : 'Egne punkter'), h('div', {class:'prep-list'}, l.map(row))]).flat(),
      S.canWrite ? h('div', {class:'quickadd', style:'margin-top:14px'}, inp, h('button', {class:'btn dark', type:'button', onclick:add}, 'Legg til')) : null,
      S.canWrite && ((S.trip && S.trip.prepHidden) || []).length ? h('button', {class:'linkbtn', type:'button', style:'font-size:13px;margin-top:6px', onclick: async () => { await write('trip/main', () => S.db.doc('trip/main').update({prepHidden: []})); draw(); }}, 'Vis forslag jeg har fjernet') : null
    ].flat(9).filter(x => x != null && x !== false)
    );
  };
  const body = h('div', {class:'form'});
  draw();
  openSheet(h('h2', null, 'Før dere reiser'), body);
}

function bookedPill(i){
  if (i.booked === 'na' || !i.booked) return null;
  const ok = i.booked === 'yes';
  return h('button', {class:'pill ' + (ok ? 'ok' : 'todo'), disabled: !S.canWrite, 'aria-label': (ok ? 'Booket' : 'Må bookes') + '. Trykk for å endre.',
    onclick:() => write('items/' + i.id, () => S.db.doc('items/' + i.id).update({booked: ok ? 'no' : 'yes'}))},
    h('span', {class:'dot'}), ok ? 'Booket' : 'Må bookes');
}
function payPill(i){
  if (i.pay === 'na' || !i.pay) return null;
  const map = {paid:['ok', 'Betalt' + (i.paidBy ? ' av ' + nameOf(i.paidBy) : '')], unpaid:['todo','Ikke betalt'], unknown:['unknown','Betalt?']};
  const [cls, label] = map[i.pay] || map.unknown;
  const next = i.pay === 'paid' ? {pay:'unpaid', paidBy:null} : {pay:'paid', paidBy: S.me || null};
  return h('button', {class:'pill ' + cls, disabled: !S.canWrite, 'aria-label': label + '. Trykk for å endre.',
    onclick:() => write('items/' + i.id, () => S.db.doc('items/' + i.id).update(next))},
    h('span', {class:'dot'}), label);
}

function fileChip(a){
  const src = blobUrl(a.id);
  const isImg = /^image\//.test(a.type || '');
  if (isImg) return h('button', {class:'file', onclick:() => lightbox(a)}, h('img', {src, alt:''}), h('span', null, a.name || 'Bilde'));
  return h('a', {class:'file', href:src, target:'_blank', rel:'noopener'}, h('span', {class:'ph'}, 'PDF'), h('span', null, a.name || 'Fil'));
}

// Avgang og ankomst side om side, når begge er kjent
function routeTimes(i){
  const later = isoDate(i.endDate) && i.endDate !== i.date;
  if (!hasArrival(i.kind) || !i.time || !(i.endTime || later)) return null;
  const route = ROUTES.includes(i.kind);
  const end = (label, day, time) => h('span', null, h('small', null, label), h('b', null, time || dayLabel(day, true)), later && time ? h('small', null, dayLabel(day, true)) : null);
  return h('div', {class:'routetimes'}, end(route ? 'Avgang' : 'Fra', i.date, i.time), h('i', {'aria-hidden':'true'}), end(route ? 'Ankomst' : 'Til', later ? i.endDate : i.date, i.endTime));
}
function itemCard(i){
  const kind = i.kind || 'other';
  const times = routeTimes(i), w = whenOf(i), range = isTravel(kind) ? (w.note ? cap(w.note) : null) : isoDate(i.endDate) && i.endDate !== i.date ? dayLabel(i.date, true) + ' – ' + dayLabel(i.endDate, true) : null;
  const cost = Number(i.cost) > 0 ? money(Number(i.cost), i.currency) : null;
  const atts = i.attachments || [];
  const input = h('input', {type:'file', accept:'image/*,application/pdf', multiple:true, onchange: ev => { const f = [...ev.target.files]; ev.target.value = ''; attach(i, f); }});
  return h('article', {class:'card'},
    h('div', {class:'tile ' + kind, svg: ICONS[kind] || ICONS.other, 'aria-hidden':'true'}),
    h('div', {class:'body-col'},
      h('div', {class:'kicker'}, w.time && !times ? h('span', {class:'time'}, w.time) : null, h('span', null, KIND_LABEL[kind] || 'Annet'), range && !times ? h('span', null, range) : null),
      h('h3', null, i.title || 'Uten navn'),
      i.details ? h('p', {class:'details'}, i.details) : null,
      isTravel(kind) && i.place ? h('a', {class:'cardlink', href:'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(i.place), target:'_blank', rel:'noopener'}, 'Finn veien til ' + i.place + ' ↗') : null,
      safeUrl(i.link) ? h('a', {class:'cardlink', href:safeUrl(i.link), target:'_blank', rel:'noopener'}, 'Åpne lenke ↗') : null,
      (i.ref || cost) ? h('div', {class:'meta'},
        i.ref ? h('span', null, 'Ref ', h('button', {class:'refbtn', title:'Kopier', onclick: async () => { try { await navigator.clipboard.writeText(i.ref); toast('Kopiert: ' + i.ref); } catch(e){ toast('Kunne ikke kopiere. Ref: ' + i.ref); } }}, i.ref)) : null,
        cost ? h('span', null, h('b', null, cost), groupSize() > 1 ? ' · ' + money(Math.round(Number(i.cost) / groupSize()), i.currency) + ' hver' : '') : null
      ) : null
    ),
    S.canWrite ? h('button', {class:'iconbtn edit', onclick:() => itemSheet(i)}, 'Endre') : h('span'),
    times,
    (bookedPill(i) || payPill(i) || (inPoland() && (i.kind === 'taxi' || i.kind === 'stay'))) ? h('div', {class:'pills'}, bookedPill(i), payPill(i),
      inPoland() && (i.kind === 'taxi' || i.kind === 'stay') ? h('button', {class:'pill neutral', onclick:() => taxiScreen(/→\s*flyplass/i.test(i.title || '') ? 'airport' : 'home')}, h('span', {svg:ICONS.taxi, style:'display:inline-flex'}), 'Vis taxisjåføren') : null) : null,
    (atts.length || S.assets) ? h('div', {class:'files'},
      atts.map(fileChip),
      S.assets && S.canWrite ? h('label', {class:'attach'}, h('span', {svg:ICONS.clip, style:'display:inline-flex'}), atts.length ? 'Legg ved mer' : 'Legg ved kvittering', input) : null
    ) : null
  );
}


/* ---------- board ---------- */
function safeUrl(u){ if (!u) return null; try { const x = new URL(u.includes('://') ? u : 'https://' + u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch(e){ return null; } }


function detailHeart(i){
  const who = heartsOf(i), mine = !!(S.me && who.includes(S.me));
  return h('div', {class:'hearts'},
    h('button', {type:'button', class:'heart', 'aria-pressed': String(mine), disabled: !S.canWrite || !S.me, onclick:() => write('ideas/' + i.id, () => S.db.doc('ideas/' + i.id).update({hearts:{[S.me]: !mine}}))},
      h('span', {svg:ICONS.heart, style:'display:inline-flex'}), mine ? 'Du vil' : 'Jeg vil'),
    who.length ? h('span', {class:'faces'}, who.slice(0, 6).map(id => face(id, true))) : null, h('span', {class:'muted'}, who.length + ' av ' + groupSize()));
}
async function moveIdea(i, day){
  await write('ideas/' + i.id, () => S.db.doc('ideas/' + i.id).update({day: day || null}));
  if (day) toast('Lagt til ' + dayLabel(day).toLowerCase());
}


/* ---------- steder (mapper) på idétavla ---------- */
function tripFolders(){ return (S.trip && Array.isArray(S.trip.folders)) ? S.trip.folders : []; }
function folderName(id){ const f = tripFolders().find(x => x.id === id); return f ? f.name : ''; }
// Et sted kan ha egne datoer (en etappe av turen)
function folderDays(f){ if (!f || !isoDate(f.start)) return []; const end = isoDate(f.end) ? f.end : f.start; return tripDays().filter(d => d >= f.start && d <= end); }
function folderRange(f){
  if (!f || !isoDate(f.start)) return '';
  const a = D(f.start), b = D(isoDate(f.end) ? f.end : f.start);
  if (f.start === (f.end || f.start)) return a.getUTCDate() + '.';
  return a.getUTCMonth() === b.getUTCMonth() ? a.getUTCDate() + '.–' + b.getUTCDate() + '.' : a.getUTCDate() + '. ' + MON[a.getUTCMonth()] + '–' + b.getUTCDate() + '. ' + MON[b.getUTCMonth()];
}
function placesOn(day){ return tripFolders().filter(f => folderDays(f).includes(day)).map(f => f.name); }
// Dagene en idé kan flyttes til: stedets dager hvis stedet har datoer, ellers hele turen
function daysFor(i){ const f = i && tripFolders().find(x => x.id === i.folder); const fd = folderDays(f); return fd.length ? fd : tripDays(); }
async function saveFolders(list){ return write('trip/main', () => S.db.doc('trip/main').update({folders: list})); }
function folderRow(folders){
  const count = id => S.ideas.filter(i => id ? i.folder === id : true).length;
  const chip = (id, label, sub) => h('button', {class:'folder-chip', 'aria-pressed': String((S.folder || null) === id), onclick:() => { S.folder = id; mapFitted = false; render(); }},
    label, h('small', null, sub || count(id)));
  if (!folders.length && !S.canWrite) return null;
  return h('div', {class:'folder-row', role:'group', 'aria-label':'Områder'},
    chip(null, folders.length ? 'Alle' : 'Alle'),
    folders.map(f => chip(f.id, f.name, folderRange(f))),
    S.canWrite ? h('button', {class:'folder-chip add', 'aria-label': folders.length ? 'Legg til eller endre områder' : 'Legg til sted', title:'Områder på turen', onclick:() => foldersSheet()},
      h('span', {svg:ICONS.plus || '', style:'display:inline-flex'}), null) : null);
}
function foldersSheet(){
  let list = tripFolders().map(f => ({...f}));
  const body = h('div', {class:'form'});
  const draw = () => {
    body.replaceChildren(
      h('p', {class:'muted', style:'margin:0'}, 'Skal dere til flere byer? Lag et område for hver. Med datoer vises området i planen, og stedene foreslås bare for de dagene.'),
      list.length ? h('div', {class:'stack'}, list.map((f, k) => {
        const inp = h('input', {class:'input', value:f.name, maxlength:'30', 'aria-label':'Navn på sted', oninput: e => { list[k].name = e.target.value; }});
        const t = S.trip || {};
        const dIn = (key, label) => h('input', {class:'input', type:'date', value:f[key] || '', min:t.start || null, max:t.end || null, 'aria-label':label + ' ' + (f.name || ''), onchange: e => { list[k][key] = e.target.value; }});
        let armed = false;
        const del = h('button', {class:'check-del', type:'button', 'aria-label':'Fjern ' + f.name, onclick: () => {
          if (!armed){ armed = true; del.textContent = 'Fjern?'; del.classList.add('armed'); setTimeout(() => { armed = false; del.textContent = '×'; del.classList.remove('armed'); }, 3000); return; }
          list.splice(k, 1); draw();
        }}, '×');
        return h('div', {class:'leg-edit'}, h('div', {style:'display:flex;gap:8px;align-items:center'}, inp, del),
          h('div', {class:'row2'}, h('label', {class:'leg-date'}, h('span', null, 'Fra'), dIn('start', 'Fra')), h('label', {class:'leg-date'}, h('span', null, 'Til'), dIn('end', 'Til'))));
      })) : null,
      (() => {
        const inp = h('input', {class:'input', placeholder:'Nytt område, f.eks. Malmö', maxlength:'30', 'aria-label':'Nytt sted'});
        const add = () => { const v = inp.value.trim(); if (!v) return inp.focus(); list.push({id:'f' + Date.now().toString(36), name:v}); draw(); setTimeout(() => { const n = body.querySelector('input[aria-label="Nytt sted"]'); if (n) n.focus(); }, 30); };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); add(); } });
        return h('div', {class:'quickadd'}, inp, h('button', {class:'btn dark', type:'button', onclick:add}, 'Legg til'));
      })(),
      h('p', {class:'muted', style:'margin:0;font-size:13px'}, 'Fjerner du et område, blir stedene liggende under «Alle».'),
      h('div', {class:'actions'}, h('span'), h('button', {class:'btn primary', type:'button', onclick: async () => {
        const bad = list.find(f => isoDate(f.start) && isoDate(f.end) && f.end < f.start);
        if (bad){ toast('«Til» må være etter «Fra» for ' + (bad.name || 'stedet') + '.'); return; }
        const clean = list.map(f => ({id:f.id, name:String(f.name || '').trim(), start: isoDate(f.start) ? f.start : '', end: isoDate(f.end) ? f.end : ''})).filter(f => f.name);
        if (await saveFolders(clean)){ sheet.close(); toast('Områdene er lagret'); }
      }}, 'Lagre'))
    );
  };
  draw();
  openSheet(h('h2', null, 'Områder på turen'), body);
}

function boardView(){
  const days = tripDays();
  const planned = i => isoDate(i.day) && days.includes(i.day);
  const folders = tripFolders();
  if (S.folder && !folders.some(f => f.id === S.folder)) S.folder = null;
  const inFolder = S.ideas.filter(i => !S.folder || i.folder === S.folder);
  let list = inFolder.slice();
  if (S.filter === 'open') list = list.filter(i => !planned(i));
  if (S.filter === 'planned') list = list.filter(planned);
  const when = i => planned(i) ? i.day + ' ' + (i.time || '99:99') : '';
  list.sort((a, b) => S.filter === 'planned'
    ? (when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : 0)
    : heartsOf(b).length - heartsOf(a).length || (a.createdAt || 0) - (b.createdAt || 0));
  const seg = (id, label) => h('button', {type:'button', class:'fchip', 'aria-pressed': String(S.filter === id), onclick:() => { S.filter = id; render(); }}, label);
  const isMap = S.boardMode === 'kart';
  const out = [
    S.canWrite ? h('button', {type:'button', class:'searchadd', onclick:() => ideaSheet(null)}, h('span', {svg:ICONS.search, 'aria-hidden':'true'}), h('span', null, 'Søk sted eller lim inn lenke'), h('i', {svg:ICONS.plus, 'aria-hidden':'true'})) : null,
    folders.length ? folderRow(folders) : null,
    h('div', {class:'filterrow'}, h('div', {role:'group', 'aria-label':'Filter'}, seg('all','Alle'), seg('open','Uten dag'), seg('planned','Planlagt')),
      h('button', {type:'button', class:'linkbtn', onclick:() => { S.boardMode = isMap ? 'tavle' : 'kart'; render(); }}, isMap ? 'Vis liste' : 'Vis kart'))
  ];
  if (isMap) return [...out, ...mapView(list)];
  if (!list.length) return [...out, h('div', {class:'empty'}, h('h3', null, S.ideas.length ? 'Ingen steder her' : 'Ingen steder ennå'),
    h('p', null, S.ideas.length ? 'Prøv et annet filter.' : 'Søk opp en restaurant, en kafé eller noe dere vil se. Gjengen gir hjerte til favorittene sine.'))];
  return [...out, h('div', {class:'placelist'}, list.map(ideaCard))];
}

// Kort for valgt sted: bilde, datoer og antall idéer


/* ---------- bilder: opplastet > bildelenke > Wikipedia ---------- */
const wikiCache = new Map();
try { const saved = JSON.parse(sessionStorage.getItem('yaffle-wiki') || '{}'); for (const [k, v] of Object.entries(saved)) wikiCache.set(k, v); } catch(e){}
function parseWiki(v){
  if (!v) return null;
  const m = String(v).match(/^https?:\/\/([a-z-]+)\.(?:m\.)?wikipedia\.org\/wiki\/([^?#]+)/i);
  if (m) return m[1] + ':' + decodeURIComponent(m[2]).replace(/_/g, ' ');
  return /^[a-z-]{2,3}:.+/.test(v) ? v : null;
}
function wikiImage(key){
  if (!key) return null;
  if (wikiCache.has(key)) return wikiCache.get(key);
  wikiCache.set(key, null);
  const i = key.indexOf(':'); const lang = key.slice(0, i); const title = key.slice(i + 1).replace(/ /g, '_');
  fetch('https://' + lang + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
    .then(r => r.ok ? r.json() : null)
    .then(j => {
      const t = j && (j.thumbnail || j.originalimage);
      if (!t || !t.source) return;
      const src = j.thumbnail ? j.thumbnail.source.replace(/\/\d+px-/, '/800px-') : j.originalimage.source;
      const page = (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || ('https://' + lang + '.wikipedia.org/wiki/' + title);
      wikiCache.set(key, {src, page});
      try { sessionStorage.setItem('yaffle-wiki', JSON.stringify(Object.fromEntries([...wikiCache].filter(([, v]) => v)))); } catch(e){}
      render(); if (detailId && sheet.open) ideaDetail(detailId);
    }).catch(() => {});
  return null;
}
function ideaImage(i){
  if (i.photo){ const src = blobUrl(i.photo); return src ? {src} : null; }
  const u = safeUrl(i.photoUrl);
  if (u && !parseWiki(u)) return {src:u, credit:new URL(u).hostname.replace(/^www\./,''), page:u};
  const w = wikiImage(parseWiki(i.wiki) || parseWiki(i.photoUrl));
  return w ? {src:w.src, credit:'Wikipedia', page:w.page} : null;
}


function ideaCard(i){
  const planned = isoDate(i.day) && tripDays().includes(i.day);
  const who = heartsOf(i), mine = !!(S.me && who.includes(S.me));
  const area = !S.folder && i.folder ? folderName(i.folder) : '';
  return h('article', {class:'place' + (S.flash.has(i.id) ? ' flash' : '')},
    h('button', {type:'button', class:'place-main', onclick:() => ideaDetail(i.id)}, ideaThumb(i, 'big'),
      h('span', {class:'row-txt'}, h('b', null, i.title || 'Sted'), h('small', null, [catOf(i.category)[0], area].filter(Boolean).join(', ')),
        planned ? h('span', {class:'daytag'}, dayLabel(i.day, true) + (i.time ? ' ' + i.time : '')) : S.canWrite ? h('span', {class:'pickday'}, 'Velg dag') : null)),
    h('button', {type:'button', class:'heart', 'aria-pressed': String(mine), disabled: !S.canWrite || !S.me,
      'aria-label': (mine ? 'Fjern hjertet ditt fra ' : 'Gi hjerte til ') + (i.title || 'stedet') + ', ' + who.length + ' av ' + groupSize(),
      onclick:() => write('ideas/' + i.id, () => S.db.doc('ideas/' + i.id).update({hearts:{[S.me]: !mine}}))}, h('span', {svg:ICONS.heart, style:'display:inline-flex'}), who.length));
}

let detailId = null;
function ideaDetail(id){
  const i = S.ideas.find(x => x.id === id); if (!i){ if (sheet.open && detailId) sheet.close(); return; }
  const days = tripDays(); const [cname, c] = catOf(i.category);
  const planned = isoDate(i.day) && days.includes(i.day);
  const url = safeUrl(i.link);
  const time = h('input', {class:'input', type:'time', id:'d-time', value:i.time || '', style:'max-width:160px', disabled: !S.canWrite,
    onchange: e => write('ideas/' + i.id, () => S.db.doc('ideas/' + i.id).update({time: e.target.value || ''}))});
  openSheet(
    (() => { const img = ideaImage(i); return h('div', {class:'detail-hero', style:catStyle(c) + 'position:relative'}, img ? [h('img', {src:img.src, alt:'', referrerpolicy:'no-referrer'}),
        img.credit ? h('a', {href:img.page, target:'_blank', rel:'noopener', style:'position:absolute;right:10px;bottom:10px;font-size:11px;font-weight:600;background:rgba(0,0,0,.55);color:#fff;padding:3px 8px;border-radius:99px;text-decoration:none'}, 'Foto: ' + img.credit) : null]
      : h('div', {class:'art', style:'background:var(--c-bg)'}, h('span', {svg: ICONS[c.icon] || ICONS.other, style:'display:inline-flex'}))); })(),
    h('div', {style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px'},
      h('span', {class:'cat-chip', style:catStyle(c)}, cname), isAllIn(i) ? h('span', {class:'allin-badge'}, 'Alle er med!') : null),
    h('h2', null, i.title || 'Sted'),
    i.note ? h('p', {class:'details', style:'font-size:16px;margin:0 0 10px'}, i.note) : h('p', {class:'muted', style:'margin:0 0 10px'}, 'Ingen beskrivelse ennå.'),
    url ? h('p', {style:'margin:0 0 6px'}, h('a', {href:url, target:'_blank', rel:'noopener', style:'color:var(--ink);font-weight:600'}, 'Åpne ' + new URL(url).hostname.replace(/^www\./,'') + ' ↗')) : null,
    hasPos(i) ? h('p', {style:'margin:0 0 6px'}, h('a', {href:'https://www.google.com/maps/search/?api=1&query=' + i.lat + ',' + i.lng, target:'_blank', rel:'noopener', style:'color:var(--ink);font-weight:600'}, 'Veibeskrivelse' + (i.place ? ' til ' + i.place : '') + ' ↗')) : null,
    h('div', {class:'section-label'}, 'Hvem vil?'),
    detailHeart(i),
    h('div', {class:'section-label'}, planned ? 'Planlagt ' + dayLabel(i.day).toLowerCase() : 'Velg dag'),
    days.length ? h('div', {class:'daychips', role:'group', 'aria-label':'Velg dag'},
      [...new Set([...daysFor(i), ...(planned ? [i.day] : [])])].sort().map(d => h('button', {'aria-pressed': String(i.day === d), disabled: !S.canWrite, onclick:() => moveIdea(i, i.day === d ? null : d)}, dayLabel(d, true))),
      planned && S.canWrite ? h('button', {onclick:() => moveIdea(i, null)}, 'Ingen dag') : null
    ) : h('p', {class:'muted'}, 'Legg inn datoer for turen først.'),
    planned ? h('div', {class:'field', style:'margin-top:12px'}, h('label', {for:'d-time'}, 'Klokkeslett (valgfritt)'), time) : null,
    h('div', {class:'actions', style:'margin-top:22px'},
      h('span', {class:'muted', style:'font-size:13px'}, i.addedBy ? 'Lagt til av ' + nameOf(i.addedBy) : 'Forslag fra Claude'),
      S.canWrite ? h('button', {class:'btn ghost', onclick:() => ideaSheet(i)}, 'Endre') : null)
  );
  detailId = id;
}
sheet.addEventListener('close', () => { detailId = null; });


/* ---------- kart (Leaflet + OpenStreetMap) ---------- */
let L_ready = null, mapEl = null, map = null, markerLayer = null, mapFitted = false, placing = null;
function loadLeaflet(){
  if (L_ready) return L_ready;
  L_ready = new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.append(css);
    const js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; js.onload = () => res(window.L); js.onerror = rej; document.head.append(js);
  });
  return L_ready;
}
const hasPos = x => Number.isFinite(Number(x.lat)) && Number.isFinite(Number(x.lng)) && x.lat !== null && x.lng !== null && x.lat !== '' ;
let mapLayers = null;
function walkMin(a, b){
  // Luftlinje × 1,3 for gater, 80 m i minuttet
  const dy = (a[0] - b[0]) * 111320, dx = (a[1] - b[1]) * 111320 * Math.cos(a[0] * Math.PI / 180);
  return Math.max(1, Math.round(Math.hypot(dx, dy) * 1.3 / 80));
}
// Bookinger som er et sted (konsert, middag) vises på kartet sammen med stedene. Transport gjør det ikke.
const PIN_CAT = {food:'Mat', activity:'Se', other:'Annet'};
function bookingPins(){
  return S.items.filter(i => i.kind === 'food' || i.kind === 'activity' || (i.kind === 'other' && hasPos(i))).map(i => ({...i, day:i.date, category:PIN_CAT[i.kind], label:KIND_LABEL[i.kind], booking:true}));
}
function mapView(list){
  const pins = bookingPins(), all = [...S.ideas, ...pins];
  if (!S.folder) list = [...list, ...pins.filter(i => S.filter === 'all' || (S.filter === 'planned') === !!isoDate(i.day))];
  if (!mapEl){ mapEl = h('div', {class:'mapbox', role:'region', 'aria-label':'Kart over stedene'}); }
  const days = tripDays();
  if (S.mapDay && !days.includes(S.mapDay)) S.mapDay = null;
  const dayIdeas = S.mapDay ? all.filter(i => i.day === S.mapDay && hasPos(i)).sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : 1) : null;
  const shown = dayIdeas || list.filter(hasPos);
  const missing = (dayIdeas ? all.filter(i => i.day === S.mapDay) : list).filter(i => !hasPos(i));
  const stays = S.items.filter(i => i.kind === 'stay' && hasPos(i));
  locateStays();
  loadLeaflet().then(L => {
    if (!map){
      map = L.map(mapEl, {scrollWheelZoom:false, zoomControl:false, attributionControl:true});
      const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
      const ck = window.yaffleCartoKey;
      if (ck){
        // CARTO Voyager / Dark Matter (gratis nøkkel, opptil 5 mill. fliser i måneden)
        L.tileLayer('https://basemaps.cartocdn.com/rastertiles/' + (dark ? 'dark_all' : 'voyager') + '/{z}/{x}/{y}.png?key=' + encodeURIComponent(ck), {maxZoom:20,
          attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'}).addTo(map);
      } else {
        // OpenStreetMap-fliser (gratis, uten nøkkel), gjort lyse og grå med CSS-filter
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, className: dark ? 'tiles-mono dark' : 'tiles-mono',
          attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
      }
      L.control.zoom({position:'topright'}).addTo(map);
      mapLayers = {lines:L.layerGroup().addTo(map), marks:L.layerGroup().addTo(map)};
      markerLayer = mapLayers.marks;
      map.setView([54.349, 18.653], 14); nearTrip().then(p => { if (p && !mapFitted) map.setView([p.lat, p.lng], 12); });
      const labels = () => mapEl.classList.toggle('show-labels', map.getZoom() >= 16 || !!S.mapDay);
      map.on('zoomend', labels); labels();
      map.on('click', async e => {
        if (!placing) return;
        const id = placing; placing = null; mapEl.classList.remove('placing');
        const ok = await write('items/' + id, () => S.db.doc('items/' + id).update({lat: e.latlng.lat, lng: e.latlng.lng}));
        if (ok) toast('Overnattingen er satt på kartet');
        render();
      });
    }
    mapLayers.lines.clearLayers(); mapLayers.marks.clearLayers();
    mapEl.classList.toggle('show-labels', map.getZoom() >= 16 || !!S.mapDay);
    const pts = [];
    const callout = (title, sub, cls) => { const el = document.createElement('span'); el.className = 'callout-in' + (cls ? ' ' + cls : '');
      const col = document.createElement('span'); col.className = 'callout-txt';
      const t = document.createElement('b'); t.textContent = title; col.append(t);
      if (sub){ const s2 = document.createElement('small'); s2.textContent = sub; col.append(s2); }
      el.append(col);
      const ch = document.createElement('i'); ch.textContent = '›'; el.append(ch); return el; };
    const home = stays[0] ? [Number(stays[0].lat), Number(stays[0].lng)] : null;
    for (const st of stays){
      const m = L.marker([Number(st.lat), Number(st.lng)], {icon: L.divIcon({className:'', html:'<span class="pinb pinb-home"><span class="pinb-face">' + ICONS.stay + '</span></span>', iconSize:[46, 54], iconAnchor:[23, 52]}), title:'Her bor dere: ' + st.title, keyboard:true, zIndexOffset:1000});
      m.bindTooltip(callout('Her bor dere'), {permanent:true, direction:'right', offset:[8, -28], className:'callout callout-home'});
      m.on('click', () => itemSheet(st)); mapLayers.marks.addLayer(m); pts.push([Number(st.lat), Number(st.lng)]);
    }
    shown.forEach((i, k) => {
      const [cat, c] = catOf(i.category), cname = i.label || cat;
      // Bildenål: rund miniatyr med hvit kant og liten spiss, eller kategorifarge med ikon uten bilde
      const img = ideaImage(i);
      const esc = v => String(v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
      const face2 = img ? '<img src="' + esc(img.src) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
      const num = dayIdeas ? '<em>' + (k + 1) + '</em>' : '';
      const html = '<span class="pinb' + (img ? ' has-img' : '') + '" style="' + catStyle(c) + '"><span class="pinb-face">' + (ICONS[c.icon] || ICONS.other) + face2 + '</span>' + num + '</span>';
      const m = L.marker([Number(i.lat), Number(i.lng)], {icon: L.divIcon({className:'', html, iconSize:[46, 54], iconAnchor:[23, 52]}), title:i.title + ' (' + cname + ')', keyboard:true, riseOnHover:true});
      m.bindTooltip(callout(i.title, (dayIdeas && i.time ? i.time + ' · ' : '') + cname), {permanent:true, direction:'right', offset:[8, -28], className:'callout'});
      m.on('click', () => i.booking ? itemDetail(i.id) : ideaDetail(i.id)); mapLayers.marks.addLayer(m); pts.push([Number(i.lat), Number(i.lng)]);
    });
    // Dagsrute: fra der dere bor, gjennom dagens idéer i tidsrekkefølge
    if (dayIdeas && dayIdeas.length){
      const route = [...(home ? [home] : []), ...dayIdeas.map(i => [Number(i.lat), Number(i.lng)])];
      L.polyline(route, {color: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#c23f66', weight:4, opacity:.9, lineJoin:'round'}).addTo(mapLayers.lines);
      for (let k = 1; k < route.length; k++){
        const a = route[k - 1], b = route[k];
        if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.003) continue;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const min = walkMin(a, b);
        L.marker(mid, {interactive:false, icon: L.divIcon({className:'', html:'<span class="walk"><b>' + (min > 90 ? Math.round(min / 60) + '' : min) + '</b><small>' + (min > 90 ? 'T' : 'MIN') + '</small></span>', iconSize:[32, 32], iconAnchor:[16, 16]})}).addTo(mapLayers.lines);
      }
    }
    const near = home ? pts.filter(p => Math.hypot((p[0] - home[0]) * 111, (p[1] - home[1]) * 65) < 5) : pts;
    const key = (S.mapDay || 'alle') + ':' + pts.length;
    setTimeout(() => { map.invalidateSize(); if ((!mapFitted || mapFitted !== key) && pts.length){ map.fitBounds(dayIdeas ? pts : (near.length > 1 ? near : pts), {padding:[50, 50], maxZoom:16}); mapFitted = key; } }, 50);
  }).catch(() => { mapEl.textContent = 'Kartet kunne ikke lastes. Sjekk nettet.'; });
  const homeStay = stays[0];
  const dayBtn = (d, label) => h('button', {'aria-pressed': String((S.mapDay || null) === d), onclick:() => { S.mapDay = d; render(); }}, label);
  return [
    days.length ? h('div', {class:'daychips-row map-days', role:'group', 'aria-label':'Vis dag på kartet'},
      dayBtn(null, 'Alle'), days.map(d => dayBtn(d, dayLabel(d, true)))) : null,
    h('div', {class:'mapwrap'}, mapEl,
      dayIdeas ? h('div', {class:'map-sheet'}, h('b', null, dayLabel(S.mapDay)),
        h('span', {class:'muted'}, dayIdeas.length ? dayIdeas.length + (dayIdeas.length === 1 ? ' stopp' : ' stopp') + ' · gangtid er omtrentlig' : 'Ingenting på kartet denne dagen')) : null),
    h('div', {class:'maptools'},
      homeStay ? h('button', {class:'pill neutral', onclick:() => { if (map) map.setView([Number(homeStay.lat), Number(homeStay.lng)], 16); }}, h('span', {svg:ICONS.stay, style:'display:inline-flex'}), 'Vis hvor dere bor')
        : (() => { const st = S.items.find(i => i.kind === 'stay'); return st && S.canWrite
            ? h('button', {class:'pill ' + (placing ? 'ok' : 'neutral'), onclick:() => { placing = placing ? null : st.id; mapEl.classList.toggle('placing', !!placing); render(); if (placing) toast('Trykk på kartet der dere bor'); }}, placing ? 'Trykk på kartet der dere bor …' : 'Plasser overnattingen på kartet')
            : h('span', {class:'muted', style:'font-size:14px'}, 'Legg inn adressen på overnattingen i planen, så vises den på kartet.'); })(),
      h('button', {class:'pill neutral', onclick:() => { mapFitted = false; render(); }}, 'Vis alle'),
      homeStay && S.canWrite ? h('button', {class:'pill neutral', onclick:() => { placing = homeStay.id; mapEl.classList.add('placing'); render(); toast('Trykk på kartet der dere bor'); }}, placing ? 'Trykk på kartet …' : 'Flytt hjem-nålen') : null),
    missing.length ? h('div', {class:'notice'}, h('span', null, 'Ikke på kartet: ' + missing.map(i => i.title).join(', ') + '.'), h('span', {class:'muted'}, 'Legg inn adresse for å få dem på kartet.')) : null];
}

const stayTried = new Set();
function stayAddress(i){
  if (i.place) return i.place;
  const first = String(i.details || '').split('\n')[0].replace(/\(.*?\)/g, '').replace(/\.$/, '').trim();
  return /\d/.test(first) ? first : i.title;
}
async function locateStays(){
  if (!S.canWrite) return;
  for (const i of S.items.filter(x => x.kind === 'stay' && !hasPos(x) && !stayTried.has(x.id))){
    stayTried.add(i.id);
    const addr = stayAddress(i);
    const simple = addr.replace(/^ul\.?\s*/i, '').replace(/\b\d{2}-\d{3}\s*/, '').replace(/\s+,/g, ',').trim();
    let pos = null;
    for (const q of [addr, simple, i.title]){ if (q && !pos) pos = await geocode(q); }
    if (!pos) console.warn('Yaffle: fant ikke overnattingen på kartet', addr);
    if (pos) await write('items/' + i.id, () => S.db.doc('items/' + i.id).update({lat:pos.lat, lng:pos.lng}));
  }
}

async function geocode(q){
  const t = S.trip && S.trip.title;
  const query = t && !q.toLowerCase().includes(t.toLowerCase()) ? q + ', ' + t : q;
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=nb&q=' + encodeURIComponent(query));
    if (r.ok){ const j = await r.json(); if (j && j[0]) return {lat: Number(j[0].lat), lng: Number(j[0].lon)}; }
  } catch(e){}
  try {
    // Photon (OpenStreetMap-data fra Komoot) som reserve
    const r = await fetch('https://photon.komoot.io/api/?limit=1&q=' + encodeURIComponent(query));
    if (r.ok){ const j = await r.json(); const c = j && j.features && j.features[0] && j.features[0].geometry.coordinates; if (c) return {lat: c[1], lng: c[0]}; }
  } catch(e){}
  return null;
}


/* ---------- været (Open-Meteo, gratis og uten nøkkel) ---------- */
const WX = {byDate:{}, loaded:false, loading:false};
function loadWeather(){
  if (WX.loaded || WX.loading) return;
  const st = S.items.find(i => i.kind === 'stay' && hasPos(i)) || S.ideas.find(hasPos);
  if (!st) return;
  WX.loading = true;
  const lat = Number(st.lat), lng = Number(st.lng);
  fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16')
    .then(r => r.ok ? r.json() : null)
    .then(j => {
      const d = j && j.daily; if (!d) return;
      d.time.forEach((t, k) => { WX.byDate[t] = {code:d.weather_code[k], max:d.temperature_2m_max[k], min:d.temperature_2m_min[k], rain:d.precipitation_probability_max[k]}; });
      WX.loaded = true; render();
    }).catch(() => {}).finally(() => { WX.loading = false; });
}
const WX_ICONS = {
  sun:'<svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  cloud:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/></svg>',
  rain:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 15h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 6.5 4.3 4.3 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>',
  snow:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M7 15h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 6.5 4.3 4.3 0 0 0 7 15z"/><path d="M8 19h.01M12 21h.01M16 19h.01"/></svg>',
  fog:'<svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 10h16M3 14h18M6 18h12"/></svg>'
};
function wxKind(code){
  if (code === 0 || code === 1) return ['sun', code === 0 ? 'Sol' : 'Mest sol'];
  if (code === 2 || code === 3) return ['cloud', code === 2 ? 'Delvis skyet' : 'Overskyet'];
  if (code === 45 || code === 48) return ['fog', 'Tåke'];
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['snow', 'Snø'];
  return ['rain', code >= 95 ? 'Torden' : (code >= 51 && code <= 57) ? 'Yr' : 'Regn'];
}
function weatherLine(day){
  loadWeather();
  const w = WX.byDate[day];
  if (!w) return null;
  const [k, label] = wxKind(w.code);
  return h('div', {class:'wx', title:label},
    h('span', {class:'wx-ic', svg:WX_ICONS[k]}),
    h('b', null, Math.round(w.max) + '°'), h('span', {class:'muted'}, '/ ' + Math.round(w.min) + '°'),
    h('span', null, label),
    w.rain != null ? h('span', {class:'muted'}, w.rain + ' % sjanse for nedbør') : null);
}

/* ---------- vis taxisjåføren ---------- */
// Teksten til sjåføren er på polsk, så knappen vises bare på turer i Polen
const inPoland = () => PLACE_TIPS[0].match.test([(S.trip && S.trip.title) || '', ...S.items.map(i => (i.title || '') + ' ' + (i.place || ''))].join(' '));
const AIRPORT = {name:'Port Lotniczy Gdańsk im. Lecha Wałęsy', address:'ul. Juliusza Słowackiego 200, 80-298 Gdańsk', code:'GDN'};
function taxiScreen(start){
  const st = S.items.find(i => i.kind === 'stay');
  const home = st ? {name: String(st.title || '').split('–')[0].trim(), address: stayAddress(st)} : null;
  let target = start === 'airport' || !home ? 'airport' : 'home';
  const dlg = h('dialog', {class:'taxi', 'aria-label':'Vis taxisjåføren'});
  const draw = () => {
    const t = target === 'home' ? home : AIRPORT;
    dlg.replaceChildren(
      h('div', {class:'taxi-top'},
        h('div', {class:'seg', role:'group', 'aria-label':'Hvor skal dere?'},
          home ? h('button', {'aria-pressed': String(target === 'home'), onclick:() => { target = 'home'; draw(); }}, 'Til leiligheten') : null,
          h('button', {'aria-pressed': String(target === 'airport'), onclick:() => { target = 'airport'; draw(); }}, 'Til flyplassen')),
        h('button', {class:'close', style:'position:static', 'aria-label':'Lukk', onclick:() => dlg.close()}, '×')),
      h('div', {class:'taxi-body', lang:'pl'},
        h('p', {class:'taxi-ask'}, target === 'home' ? 'Dzień dobry! Proszę nas zawieźć pod ten adres:' : 'Dzień dobry! Proszę nas zawieźć na lotnisko:'),
        h('p', {class:'taxi-name'}, t.name),
        h('p', {class:'taxi-addr'}, t.address),
        target === 'airport' ? h('p', {class:'taxi-code'}, 'Lotnisko ' + AIRPORT.code) : null,
        h('p', {class:'taxi-thanks'}, 'Dziękujemy!')),
      h('p', {class:'taxi-foot', lang:'nb'}, (target === 'home' ? '«Hei! Kan du kjøre oss til denne adressen?»' : '«Hei! Kan du kjøre oss til flyplassen?»') + ' Snu skjermen mot sjåføren.')
    );
  };
  draw();
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg); dlg.showModal();
}

/* ---------- huskeliste ---------- */
const PERSONAL_SUGGESTIONS = ['Pass eller nasjonalt ID-kort', 'Bankkort', 'Litt kontanter', 'Boardingkort', 'Europeisk helsetrygdkort', 'Mobillader', 'Toalettsaker under 100 ml', 'Varm jakke og paraply', 'Gode sko'];
const SHARED_SUGGESTIONS = ['Hårføner', 'Rettetang', 'Powerbank', 'Kortstokk eller spill', 'Høyttaler'];
function myList(){ return (S.me && S.personal[S.me] && S.personal[S.me].items) || []; }
function packLeft(){ return myList().filter(x => !x.done).length; }
async function saveMyList(items){
  if (!S.me) return;
  await write('personal/' + S.me, () => S.db.doc('personal/' + S.me).set({items}));
}
function addRow(id, placeholder, onAdd){
  const inp = h('input', {class:'input', id, placeholder, maxlength:'80'});
  const add = async () => { const v = inp.value.trim(); if (!v) return inp.focus(); inp.value = ''; await onAdd(v); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); add(); } });
  return h('div', {class:'quickadd'}, inp, h('button', {class:'btn dark', type:'button', onclick:add}, 'Legg til'));
}
// Sletting krever to trykk: × blir til «Slett?», og går tilbake etter noen sekunder.
function delBtn(label, onDelete){
  let armed = false, timer = null;
  const b = h('button', {class:'check-del', type:'button', 'aria-label':'Fjern ' + label, onclick: async e => {
    e.preventDefault(); e.stopPropagation();
    if (!armed){
      armed = true; b.textContent = 'Slett?'; b.classList.add('armed'); b.setAttribute('aria-label', 'Trykk igjen for å slette ' + label);
      timer = setTimeout(() => { armed = false; b.textContent = '×'; b.classList.remove('armed'); b.setAttribute('aria-label', 'Fjern ' + label); }, 3000);
      return;
    }
    clearTimeout(timer); b.disabled = true; await onDelete();
  }}, '×');
  return b;
}
function packView(){
  const mine = myList();
  const done = mine.filter(x => x.done).length;
  const shared = S.packing.slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const addShared = async v => { const ref = S.db.collection('packing').doc(); await write('packing/' + ref.id, () => ref.set({text:v, by:null, createdAt:Date.now(), addedBy:S.me || null})); };
  return [
    h('section', {class:'moneysection'},
      h('div', {style:'display:flex;justify-content:space-between;align-items:baseline;gap:12px'}, h('h3', null, 'Min liste'),
        mine.length ? h('span', {class:'muted', style:'font-size:14px;font-variant-numeric:tabular-nums'}, done + ' av ' + mine.length + ' pakket') : null),
      mine.length ? h('div', {class:'bar', style:'margin:0 0 12px'}, h('span', {style:'width:' + (done / mine.length * 100) + '%'})) : null,
      S.canWrite && S.me ? addRow('pack-mine', 'Legg til noe du må huske …', v => saveMyList([...myList(), {id:Date.now().toString(36), text:v, done:false}])) : null,
      mine.length ? h('div', {class:'checklist'}, mine.map(x => h('label', {class:'check' + (x.done ? ' done' : '')},
        h('input', {type:'checkbox', checked: x.done || null, onchange: e => saveMyList(myList().map(y => y.id === x.id ? {...y, done: e.target.checked} : y))}),
        h('span', null, x.text),
        delBtn(x.text, () => saveMyList(myList().filter(y => y.id !== x.id))))))
      : h('div', {class:'empty'}, h('p', null, 'Listen din er tom.'),
          S.canWrite && S.me ? h('button', {class:'btn ghost', style:'margin-top:12px', onclick:() => saveMyList(PERSONAL_SUGGESTIONS.map((t, k) => ({id:'s' + k, text:t, done:false})))}, 'Bruk forslag til liste') : null)
    ),
    h('section', {class:'moneysection'},
      h('h3', null, 'Felles'),
      h('p', {class:'muted', style:'margin:-6px 0 12px;font-size:14px'}, 'Ting bare én trenger å ta med.'),
      S.canWrite ? addRow('pack-shared', 'F.eks. hårføner', addShared) : null,
      shared.length ? h('div', {class:'stack'}, shared.map(x => h('div', {class:'payrow'},
        h('b', null, x.text),
        h('div', {style:'display:flex;align-items:center;gap:8px'},
          x.by ? [face(x.by, true), h('span', {class:'muted', style:'font-size:14px'}, x.by === S.me ? 'Du tar med' : nameOf(x.by) + ' tar med')] : null,
          S.canWrite && S.me ? h('button', {class:'pill ' + (x.by === S.me ? 'ok' : 'neutral'), onclick:() => write('packing/' + x.id, () => S.db.doc('packing/' + x.id).update({by: x.by === S.me ? null : S.me}))}, x.by === S.me ? 'Angre' : x.by ? 'Jeg tar med i stedet' : 'Jeg tar med') : null,
          S.canWrite ? delBtn(x.text, () => write('packing/' + x.id, () => S.db.doc('packing/' + x.id).delete())) : null))))
      : h('div', {class:'empty'}, h('p', null, 'Ingen felles ting ennå.'),
          S.canWrite ? h('button', {class:'btn ghost', style:'margin-top:12px', onclick: async () => { for (const t of SHARED_SUGGESTIONS) await addShared(t); }}, 'Bruk forslag') : null)
    )
  ];
}

async function addIdea(data, tid){
  const col = tid && tid !== S.tripId ? S.rdb.collection('trips/' + tid + '/ideas') : S.db.collection('ideas');
  const ref = col.doc();
  const ok = await write('ideas/' + ref.id, () => ref.set({title:'', note:'', link:'', category:'', day:null, time:'', hearts: S.me ? {[S.me]: true} : {}, addedBy: S.me || null, createdAt: Date.now(), ...data}));
  if (ok) toast(data.day ? '«' + data.title + '» er lagt til ' + dayLabel(data.day).toLowerCase() : '«' + data.title + '» er lagt til i Steder');
  return ok;
}

/* ---------- papers ---------- */

async function attach(item, files){
  if (!S.assets){ toast('Bare redaktører kan laste opp filer.'); return; }
  const added = [];
  for (const f of files){
    let type = f.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : /\.jpe?g$/i.test(f.name) ? 'image/jpeg' : /\.png$/i.test(f.name) ? 'image/png' : '');
    toast('Laster opp ' + f.name + ' …');
    try {
      const r = await S.assets.upload(f, type ? {type, folder:S.tripId} : {folder:S.tripId});
      added.push({id:r.id, name:f.name.slice(0,80), type:r.contentType});
    } catch(e){
      const c = e && e.code;
      toast(c === 'too_large' ? f.name + ' er for stor (maks 20 MB).'
        : c === 'unsupported_type' ? f.name + ' støttes ikke. Bruk JPG, PNG eller PDF (iPhone-bilder: ta et skjermbilde).'
        : c === 'quota_or_state' ? 'Lagringsplassen er full.' : 'Fikk ikke lastet opp ' + f.name + '.');
    }
  }
  if (!added.length) return;
  const cur = (S.items.find(x => x.id === item.id) || item).attachments || [];
  const ok = await write('items/' + item.id, () => S.db.doc('items/' + item.id).update({attachments:[...cur, ...added]}));
  if (ok) toast(added.length === 1 ? 'Lagt ved' : added.length + ' filer lagt ved');
}

/* ---------- sheets ---------- */
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
document.getElementById('sheetClose').addEventListener('click', () => sheet.close());
function openSheet(...kids){
  sheet.className = 'sheet'; detailId = null; itemDetailId = null;
  sheetBody.replaceChildren(...kids.flat(9).filter(k => k != null && k !== false));
  sheetBody.scrollTop = 0;
  if (!sheet.open) sheet.showModal();
  // Ikke hopp rett inn i et felt på mobil: tastaturet dytter da arket opp.
  const touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const first = sheetBody.querySelector('input:not([type=time]):not([type=date]),textarea');
  if (first && !touch) setTimeout(() => first.focus({preventScroll:true}), 30);
}
function field(label, id, el){ el.id = id; return h('div', {class:'field'}, h('label', {for:id}, label), el); }
function deleteBtn(label, fn){
  let armed = false;
  const b = h('button', {type:'button', class:'btn danger', onclick: async () => { if (!armed){ armed = true; b.textContent = 'Sikker? Trykk igjen'; return; } await fn(); sheet.close(); }}, label);
  return b;
}
function lightbox(a){
  openSheet(h('h2', null, a.name || 'Bilde'), h('div', {class:'lightbox'}, h('img', {src:blobUrl(a.id), alt:a.name || ''})),
    h('div', {class:'actions'}, h('a', {class:'btn ghost', href:blobUrl(a.id), target:'_blank', rel:'noopener'}, 'Åpne i ny fane'),
      S.canWrite && S.assets ? deleteBtn('Fjern vedlegget', async () => {
        const it = S.items.find(i => (i.attachments || []).some(x => x.id === a.id));
        if (!it) return;
        const ok = await write('items/' + it.id, () => S.db.doc('items/' + it.id).update({attachments: it.attachments.filter(x => x.id !== a.id)}));
        if (ok){ try { await S.assets.delete(a.id); } catch(e){} toast('Vedlegget er fjernet'); }
      }) : null));
}

/* ---------- lim inn lenke: fyller ut navn, adresse, bilde og kartposisjon ---------- */
// fields: {link, title, place, note, photoUrl}; returnerer funksjon som gir posisjonen som ble hentet (hvis adressen ikke er endret etterpå)
function linkFetcher(fields){
  let got = null;
  const btn = h('button', {type:'button', class:'btn ghost linkfetch'}, 'Hent info');
  const status = h('p', {class:'muted linkstatus', 'aria-live':'polite'});
  const run = async () => {
    const url = fields.link.value.trim();
    if (!/^https?:\/\//i.test(url)){ status.textContent = 'Lim inn en hel lenke som starter med https://'; return; }
    if (!window.yaffleLinkInfo){ status.textContent = 'Lenkehenting er ikke tilgjengelig her.'; return; }
    btn.disabled = true; btn.textContent = 'Henter …'; status.textContent = '';
    try {
      const j = await window.yaffleLinkInfo(url);
      const filled = [];
      const fill = (el, v, label, force) => { if (el && v && (force || !el.value.trim())){ el.value = v; filled.push(label); } };
      fill(fields.title, j.title, 'navn');
      fill(fields.place, j.address || (j.source === 'google' ? j.title : ''), 'adresse');
      fill(fields.note, j.description, fields.noteLabel || 'beskrivelse');
      fill(fields.photoUrl, j.image, 'bilde');
      if (j.lat != null && j.lng != null){ got = {lat:j.lat, lng:j.lng, place: fields.place ? fields.place.value.trim() : ''}; filled.push('kartposisjon'); }
      status.textContent = j.partial ? (filled.length ? 'Siden stengte for oppslag, så bare navnet fra lenken ble fylt inn. Legg inn adressen selv.' : 'Siden stengte for oppslag. Fyll inn selv.') : filled.length ? 'Fylte inn ' + listNo(filled) + '. Se over før du lagrer.' : 'Fant ikke noe nytt å fylle inn. Feltene var allerede utfylt.';
    } catch(e){ status.textContent = (e && e.message ? e.message : 'Fikk ikke hentet lenken') + '. Noen sider, som Booking.com og Instagram, stenger for dette.'; }
    finally { btn.disabled = false; btn.textContent = 'Hent info'; if (fields.after) fields.after(); }
  };
  btn.addEventListener('click', run);
  fields.link.addEventListener('paste', () => setTimeout(() => { if (/^https?:\/\//i.test(fields.link.value.trim())) run(); }, 30));
  const ui = h('div', {class:'field'}, h('label', {for: fields.link.id || null}, 'Lenke'),
    h('div', {class:'linkrow'}, fields.link, btn), status,
    h('p', {class:'muted', style:'margin:0;font-size:13px'}, 'Lim inn fra Google Maps («Del») eller nettsiden til stedet, så fylles navn, adresse og bilde ut.'));
  return {ui, pos: () => got && (!fields.place || fields.place.value.trim() === got.place) ? {lat:got.lat, lng:got.lng} : null};
}
function listNo(a){ return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1]; }

function itemSheet(item, day){
  const it = item || {kind:'flight', date: day || tripDays()[0] || '', booked:'yes', pay:'unknown', currency:'NOK'};
  let kind = it.kind || 'other', form = null;
  const kindRow = h('div', {class:'kinds', role:'group', 'aria-label':'Type'}, KINDS.map(([k, l]) => h('button', {type:'button', 'aria-pressed': String(k === kind), onclick: e => { kind = k; syncKind(); kindRow.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); }}, l)));
  const title = h('input', {class:'input', value: it.title || '', maxlength:'120', required:true});
  const date = h('input', {class:'input', type:'date', value: it.date || ''});
  const endDate = h('input', {class:'input', type:'date', value: it.endDate || ''});
  const time = h('input', {class:'input', type:'time', value: it.time || ''});
  const endTime = h('input', {class:'input', type:'time', value: it.endTime || ''});
  const timeField = field('Klokkeslett', 'f-time', time), endTimeField = field('Ankomst', 'f-endtime', endTime), endField = field('Sluttdato (valgfritt)', 'f-end', endDate);
  const endRow = h('div', null, endField, endTimeField);
  // Feltene følger typen: ruter har avgang og ankomst, resten har klokkeslett
  function syncKind(){
    const moves = ROUTES.includes(kind), arr = hasArrival(kind);
    title.placeholder = 'F.eks. ' + ({flight:'Torp → Gdańsk', ferry:'Kristiansand → Hirtshals', train:'Kristiansand → Oslo', bus:'Flybuss til sentrum', car:'Kjøre til ferja', taxi:'Taxi til hotellet', parking:'Parkering på Torp', stay:'Hotellet', food:'Middag', activity:'Konsert'}[kind] || 'Billetter');
    timeField.firstChild.textContent = moves ? 'Avgang' : arr ? 'Fra kl.' : 'Klokkeslett';
    endTimeField.firstChild.textContent = moves ? 'Ankomst' : 'Til kl.';
    endField.firstChild.textContent = moves ? 'Ankomstdato' : kind === 'stay' || kind === 'parking' ? 'Til og med' : 'Sluttdato (valgfritt)';
    endTimeField.style.display = arr ? '' : 'none';
    endField.style.display = kind === 'taxi' && !endDate.value ? 'none' : '';
    endRow.className = arr && endField.style.display !== 'none' ? 'row2' : '';
    placeField.firstChild.textContent = isTravel(kind) ? 'Hvor reisen starter' : 'Adresse';
    place.placeholder = {flight:'F.eks. Kjevik', ferry:'F.eks. ferjeterminalen i Kristiansand', train:'F.eks. Kristiansand stasjon', bus:'F.eks. rutebilstasjonen'}[kind] || (isTravel(kind) ? 'Adresse eller sted' : 'Brukes til kartet');
    limitEnd();
    // Transport: rute og tider først. Ellers: lenken først, for den fyller ut resten
    if (form) isTravel(kind) ? endRow.after(lf.ui, picField) : kindRow.after(lf.ui, picField);
  }
  // Ankomst kan ikke være før avgang. Flyttes avreisen, følger ankomstdatoen med
  function limitEnd(){ if (ROUTES.includes(kind) && date.value) endDate.min = date.value; else endDate.removeAttribute('min'); }
  let lastDate = date.value;
  date.addEventListener('change', () => {
    if (ROUTES.includes(kind) && isoDate(lastDate) && isoDate(date.value) && isoDate(endDate.value))
      endDate.value = new Date(D(endDate.value).getTime() + D(date.value).getTime() - D(lastDate).getTime()).toISOString().slice(0, 10);
    if (isoDate(date.value)) lastDate = date.value;
    limitEnd();
  });
  const details = h('textarea', {class:'input', placeholder:'Tider, adresse, hvem kjører …', maxlength:'1000'}, it.details || '');
  const ref = h('input', {class:'input', value: it.ref || '', placeholder:'Bookingnummer', maxlength:'60'});
  const place = h('input', {class:'input', value: it.place || '', maxlength:'200'}), placeField = field('Adresse', 'f-place', place);
  const link = h('input', {class:'input', id:'f-link', value: it.link || '', placeholder:'https://', maxlength:'600', inputmode:'url'});
  const cost = h('input', {class:'input', type:'number', inputmode:'decimal', min:'0', step:'1', value: it.cost != null && it.cost !== '' ? String(it.cost) : '', placeholder:'0'});
  const currency = h('select', {class:'input'}, Object.keys(CUR).map(c => h('option', {value:c, selected: (it.currency || 'NOK') === c}, c)));
  const booked = h('select', {class:'input'}, [['yes','Booket'],['no','Må bookes'],['na','Ikke relevant']].map(([v,l]) => h('option', {value:v, selected: (it.booked || 'yes') === v}, l)));
  const pay = h('select', {class:'input'}, [['unknown','Vet ikke'],['unpaid','Ikke betalt'],['paid','Betalt'],['na','Ingen kostnad']].map(([v,l]) => h('option', {value:v, selected: (it.pay || 'unknown') === v}, l)));
  const paidBy = h('select', {class:'input'}, h('option', {value:''}, 'Ingen valgt'), memberIds().map(id => h('option', {value:id, selected: it.paidBy === id}, nameOf(id))));
  const paidByField = field('Betalt av', 'f-paidby', paidBy);
  const syncPaid = () => { paidByField.style.display = pay.value === 'paid' ? '' : 'none'; };
  pay.addEventListener('change', syncPaid); syncPaid();

  /* bilde: eget opplastet bilde går foran bildet fra lenken */
  const photoUrl = h('input', {type:'hidden', value: it.photoUrl || ''});
  let photo = it.photo || null, uploading = false;
  const thumb = h('span', {class:'row-ic itemphoto'});
  const picLabel = h('span'), rmPic = h('button', {type:'button', class:'linkbtn', onclick:() => { photo = null; photoUrl.value = ''; drawPic(); }}, 'Fjern bildet');
  const picInput = h('input', {type:'file', accept:'image/png,image/jpeg,image/webp,image/gif', onchange: async ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
    uploading = true; picLabel.textContent = 'Laster opp …';
    try { const r = await S.assets.upload(f, f.type ? {folder:S.tripId} : {type:'image/jpeg', folder:S.tripId}); photo = r.id; toast('Bildet er klart. Husk å lagre.'); }
    catch(e){ toast(e && e.code === 'unsupported_type' ? 'Bruk JPG, PNG eller WEBP (iPhone-bilder: ta et skjermbilde).' : e && e.code === 'too_large' ? 'Bildet er for stort (maks 20 MB).' : 'Fikk ikke lastet opp bildet.'); }
    uploading = false; drawPic();
  }});
  function drawPic(){
    const has = !!(photo || photoUrl.value), img = ideaImage({photo, photoUrl:photoUrl.value});
    thumb.replaceChildren(h('span', {svg:ICONS.camera, style:'display:inline-flex', 'aria-hidden':'true'}), ...(img ? [h('img', {src:img.src, alt:'Valgt bilde', referrerpolicy:'no-referrer', onerror: e => e.target.remove()})] : []));
    if (!uploading) picLabel.textContent = has ? 'Bytt bilde' : 'Last opp bilde';
    rmPic.hidden = !has;
  }
  // Et nettopp opplastet bilde får adressen sin litt senere
  const onFiles = () => { if (thumb.isConnected) drawPic(); else if (!sheet.open) window.removeEventListener('yaffle:files', onFiles); };
  window.addEventListener('yaffle:files', onFiles);
  drawPic();
  const picField = h('div', {class:'field'}, h('label', null, 'Bilde'), h('div', {class:'photo-pick'}, thumb, S.assets ? h('label', {class:'attach'}, picInput, h('span', {svg:ICONS.clip, style:'display:inline-flex'}), picLabel) : null, rmPic));

  const lf = linkFetcher({link, title, place, note: details, noteLabel:'detaljer', photoUrl, after: drawPic});
  form = h('form', {class:'form', onsubmit: async e => {
    e.preventDefault();
    if (!title.value.trim()){ title.focus(); return; }
    if (uploading){ toast('Vent til bildet er lastet opp.'); return; }
    if (ROUTES.includes(kind) && date.value && endDate.value && endDate.value < date.value){ toast('Dere kan ikke være fremme før avgang. Sjekk datoene.'); endDate.focus(); return; }
    const data = {kind, photo, photoUrl: photoUrl.value, link: link.value.trim(), title:title.value.trim(), date:date.value || '', endDate:endDate.value || '', time:time.value || '', endTime: hasArrival(kind) ? endTime.value || '' : '', details:details.value.trim(), ref:ref.value.trim(),
      cost: cost.value === '' ? null : Math.max(0, Number(cost.value) || 0), currency:currency.value, booked:booked.value, pay:pay.value, paidBy: pay.value === 'paid' ? (paidBy.value || null) : null, place: place.value.trim()};
    // Over natta: ankomst tidligere på døgnet enn avgang betyr dagen etter
    if (ROUTES.includes(kind) && isoDate(data.date) && !data.endDate && data.time && data.endTime && data.endTime < data.time)
      data.endDate = new Date(D(data.date).getTime() + 864e5).toISOString().slice(0, 10);
    const fetched = lf.pos();
    if (fetched){ data.lat = fetched.lat; data.lng = fetched.lng; }
    else if (data.place && !isTravel(kind) && (data.place !== (it.place || '') || !hasPos(it))){
      const pos = await geocode(data.place);
      if (pos){ data.lat = pos.lat; data.lng = pos.lng; } else toast('Fant ikke adressen på kartet. Prøv å skrive den mer nøyaktig.');
    }
    const docRef = item ? S.db.doc('items/' + item.id) : S.db.collection('items').doc();
    const ok = await write(docRef.path, () => item ? docRef.update(data) : docRef.set({...data, attachments:[], order: 500, createdAt: Date.now()}));
    if (ok){ sheet.close(); toast(item ? 'Lagret' : 'Lagt til i planen'); }
  }},
    kindRow,
    lf.ui,
    picField,
    field('Hva', 'f-title', title),
    h('div', {class:'row2'}, field('Dato', 'f-date', date), timeField),
    endRow,
    field('Detaljer', 'f-details', details),
    field('Bookingnummer', 'f-ref', ref),
    placeField,
    h('div', {class:'row3'}, field('Pris totalt', 'f-cost', cost), field('Valuta', 'f-cur', currency)),
    h('div', {class:'row2'}, field('Booking', 'f-booked', booked), field('Betaling', 'f-pay', pay)),
    paidByField,
    h('div', {class:'actions'},
      item ? deleteBtn('Slett', () => write('items/' + item.id, () => S.db.doc('items/' + item.id).delete())) : h('span'),
      h('button', {class:'btn primary', type:'submit'}, item ? 'Lagre' : 'Legg til'))
  );
  syncKind();
  openSheet(h('h2', null, item ? 'Endre booking' : 'Ny booking'), form);
}

// Søk mens man skriver går mot Photon (OpenStreetMap-data), som tillater det. Treff nær turen kommer først.
let tripPos = null, tripPosFor = null;
async function nearTrip(){
  const p = S.items.find(x => x.kind === 'stay' && hasPos(x)) || S.ideas.find(hasPos);
  if (p) return {lat:Number(p.lat), lng:Number(p.lng)};
  const t = S.trip && S.trip.title; if (!t) return null;
  if (tripPosFor !== t){ tripPosFor = t; tripPos = await geocode(t); }
  return tripPos;
}
const catFromOsm = (k, v) => /cafe|coffee|bakery|ice_cream/.test(v) ? 'Kafé' : /restaurant|fast_food|food_court|marketplace/.test(v) ? 'Mat' : /^(bar|pub|nightclub|biergarten)$/.test(v) ? 'Kveld' : /museum|gallery/.test(v) ? 'Museum' : k === 'shop' || v === 'mall' ? 'Shopping' : /theme_park|zoo|aquarium|water_park|beach/.test(v) ? 'Utflukt' : ['tourism','historic','leisure','natural','building'].includes(k) ? 'Se' : 'Annet';
async function searchPlaces(q){
  const p = await nearTrip();
  const r = await fetch('https://photon.komoot.io/api/?limit=6&q=' + encodeURIComponent(q) + (p ? '&lat=' + p.lat + '&lon=' + p.lng : ''));
  if (!r.ok) throw new Error('søk');
  const j = await r.json(), seen = new Set();
  return (j.features || []).map(f => {
    const a = f.properties || {}, c = f.geometry && f.geometry.coordinates || [];
    const street = [a.street, a.housenumber].filter(Boolean).join(' ');
    return {title:a.name || street, place:[street || a.name, a.city || a.county].filter((x, k, l) => x && l.indexOf(x) === k).join(', '), sub:[street, a.district, a.city || a.county, a.country].filter((x, k, l) => x && x !== a.name && l.indexOf(x) === k).slice(0, 3).join(', '),
      lat:c[1], lng:c[0], category:catFromOsm(a.osm_key, a.osm_value || ''), cc:String(a.countrycode || '').toLowerCase()};
  }).filter(x => { const k = x.title + '|' + x.sub; if (!x.title || seen.has(k)) return false; seen.add(k); return true; });
}
// Bilde fra Wikipedia, bare når artikkelen ligger samme sted på kartet
const WIKI_LANG = {dk:'da', se:'sv', pl:'pl', de:'de', fr:'fr', es:'es', it:'it', nl:'nl', fi:'fi', pt:'pt', cz:'cs', is:'is'};
async function wikiNear(p){
  for (const lang of [...new Set(['en', WIKI_LANG[p.cc], 'no'].filter(Boolean))]){
    try {
      const r = await fetch('https://' + lang + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(p.title.replace(/ /g, '_')));
      if (!r.ok) continue;
      const j = await r.json(), c = j.coordinates;
      if (c && (j.thumbnail || j.originalimage) && Math.hypot((c.lat - p.lat) * 111, (c.lon - p.lng) * 65) < 2) return lang + ':' + j.title;
    } catch(e){}
  }
  return '';
}
// idea: stedet som endres, eller null for nytt. opt.day: forvalgt dag. opt.share(data): del i chatten i stedet for å lagre.
function ideaSheet(idea, opt){
  opt = opt || {};
  const i = idea || {}, days = opt.share ? [] : tripDays();
  const inp = (attrs) => h('input', {class:'input', maxlength:'200', ...attrs});
  const title = inp({value:i.title || '', placeholder:'Navn på stedet', maxlength:'120'});
  const note = h('textarea', {class:'input', placeholder:'Noe gjengen bør vite?', maxlength:'600'}, i.note || '');
  const link = inp({value:i.link || '', placeholder:'https://', maxlength:'600', inputmode:'url'});
  const place = inp({value:i.place || '', placeholder:'Adresse'});
  const time = inp({type:'time', value:i.time || ''});
  const photoUrl = inp({value: i.photoUrl || (i.wiki ? 'https://' + i.wiki.split(':')[0] + '.wikipedia.org/wiki/' + i.wiki.slice(i.wiki.indexOf(':') + 1).replace(/ /g, '_') : ''), placeholder:'Bildeadresse eller Wikipedia-side', inputmode:'url', maxlength:'600'});
  let pos = hasPos(i) ? {lat:Number(i.lat), lng:Number(i.lng), place:i.place || ''} : null;
  let photo = i.photo || null, wiki = i.wiki || '', day = i.day || opt.day || null, catVal = idea ? catOf(i.category)[0] : 'Annet';
  let folder = idea ? i.folder || '' : S.folder || '', busy = false;

  /* valg som brikker */
  const chips = (label, list, get, set) => { const row = h('div', {class:'chips', role:'group', 'aria-label':label});
    const draw = () => row.replaceChildren(...list.map(([v, l]) => h('button', {type:'button', class:'chip', 'aria-pressed': String((get() || '') === v), onclick:() => { set(v); draw(); upd(); }}, l))); draw(); row.redraw = draw; return row; };
  const dayRow = chips('Når', [['', 'Senere'], ...days.map(d => [d, days.length > 7 ? dayLabel(d, true) : cap(WD[D(d).getUTCDay()].slice(0, 3))])], () => day, v => { day = v || null; });
  const catRow = chips('Hva slags', Object.keys(CATS).map(k => [k, k]), () => catVal, v => { catVal = v; });
  const flds = opt.share ? [] : tripFolders();
  const folderRowEl = flds.length ? chips('Område', [['', 'Ikke valgt'], ...flds.map(f => [f.id, f.name])], () => folder, v => { folder = v; }) : null;

  /* bilde */
  const photoInput = h('input', {type:'file', accept:'image/png,image/jpeg,image/webp,image/gif', onchange: async ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
    if (!S.assets){ toast('Du kan ikke laste opp bilder.'); return; }
    toast('Laster opp bildet …');
    try { const r = await S.assets.upload(f, f.type ? {folder:S.tripId} : {type:'image/jpeg', folder:S.tripId}); photo = r.id; upd(); toast('Bildet er klart. Husk å lagre.'); }
    catch(e){ toast(e && e.code === 'unsupported_type' ? 'Bruk JPG, PNG eller WEBP (iPhone-bilder: ta et skjermbilde).' : e && e.code === 'too_large' ? 'Bildet er for stort (maks 20 MB).' : 'Fikk ikke lastet opp bildet.'); }
  }});
  const prev = h('div', {class:'placeprev'});
  const imgOf = () => ideaImage({photo, photoUrl:photoUrl.value.trim(), wiki});
  const cam = S.assets && !opt.share ? h('label', {class:'roundbtn', title:'Bytt bilde'}, photoInput, h('span', {class:'sr'}, 'Bytt bilde'), h('span', {svg:ICONS.camera, style:'display:inline-flex', 'aria-hidden':'true'})) : null;
  const drawPrev = () => { const img = imgOf(), c = CATS[catVal] || CATS.Annet;
    prev.replaceChildren(h('div', {class:'placeprev-img', style:catStyle(c)}, h('span', {svg:ICONS[c.icon] || ICONS.other, 'aria-hidden':'true'}), img ? h('img', {src:img.src, alt:'', referrerpolicy:'no-referrer', onerror: e => e.target.remove()}) : null),
      ...[h('div', {class:'placeprev-txt'}, h('div', null, h('b', null, title.value.trim() || 'Nytt sted'), place.value.trim() ? h('span', null, place.value.trim()) : null), cam)]); };

  /* søk og lenke */
  const q = h('input', {type:'search', id:'i-search', placeholder:'Søk sted eller lim inn lenke', 'aria-label':'Søk sted eller lim inn lenke', autocomplete:'off', enterkeyhint:'search', maxlength:'600'});
  const results = h('div', {class:'results', 'aria-live':'polite'});
  let timer = null, run = 0;
  const pick = async p => {
    title.value = p.title || ''; place.value = p.place || ''; pos = p.lat != null ? {lat:p.lat, lng:p.lng, place:place.value} : null;
    if (p.category) catVal = p.category;
    if (p.link) link.value = p.link; if (p.note) note.value = p.note; photoUrl.value = p.image || ''; wiki = ''; photo = null;
    q.value = p.title || ''; q.blur(); results.replaceChildren(); catRow.redraw(); chosen = true; upd();
    if (p.lat != null && !p.image){ const mine = ++run, w = await wikiNear(p); if (mine === run && w){ wiki = w; photoUrl.value = ''; wikiImage(w); setTimeout(upd, 700); setTimeout(upd, 2200); upd(); } }
  };
  const manual = v => h('button', {type:'button', class:'result', onclick:() => pick({title:v})}, h('span', {class:'row-ic', svg:ICONS.plus, 'aria-hidden':'true'}), h('span', {class:'row-txt'}, h('b', null, 'Legg til «' + v + '»'), h('small', null, 'Uten plassering på kartet')));
  const search = async () => {
    const v = q.value.trim(), mine = ++run;
    if (v.length < 2){ results.replaceChildren(); return; }
    if (/^https?:\/\//i.test(v)){
      results.replaceChildren(h('p', {class:'muted'}, 'Henter stedet …'));
      try {
        if (!window.yaffleLinkInfo) throw new Error('Lenkehenting er ikke tilgjengelig her');
        const j = await window.yaffleLinkInfo(v); if (mine !== run) return;
        await pick({title:j.title || '', place:j.address || (j.source === 'google' ? j.title : '') || '', lat:j.lat, lng:j.lng, note:j.description ? String(j.description).slice(0, 600) : '', image:j.image, link:v});
        if (j.partial) toast('Siden stengte for oppslag, så bare navnet ble hentet.');
      } catch(e){ if (mine !== run) return; link.value = v; chosen = true; more.open = true; upd();
        results.replaceChildren(h('p', {class:'muted'}, 'Fikk ikke hentet lenken. Den er tatt vare på, så skriv inn navnet under.')); title.focus(); }
      return;
    }
    try { const list = await searchPlaces(v); if (mine !== run) return;
      results.replaceChildren(...list.map(p => h('button', {type:'button', class:'result', onclick:() => pick(p)}, h('span', {class:'row-ic', svg:ICONS.pin, 'aria-hidden':'true'}), h('span', {class:'row-txt'}, h('b', null, p.title), p.sub ? h('small', null, p.sub) : null))), manual(v));
    } catch(e){ if (mine === run) results.replaceChildren(manual(v)); }
  };
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 350); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); clearTimeout(timer); search(); } });

  let chosen = !!idea;
  const sel = (label, row) => h('div', {class:'pickset'}, h('h3', null, label), row);
  const more = h('details', {class:'more', open: idea && (i.note || i.link) ? true : null}, h('summary', null, h('span', {svg:ICONS.plus, 'aria-hidden':'true'}), opt.share ? 'Endre navn eller adresse' : 'Notat, klokkeslett og mer'),
    h('div', {class:'form'}, field('Navn', 'i-title', title), opt.share ? null : field('Notat', 'i-note', note), opt.share ? null : field('Klokkeslett', 'i-time', time), field('Adresse', 'i-place', place), field('Lenke', 'i-link', link), opt.share ? null : field('Bilde fra nett', 'i-photourl', photoUrl),
      folderRowEl ? h('div', {class:'field'}, h('label', null, 'Område'), folderRowEl) : null));
  const btn = h('button', {class:'btn primary wide', type:'submit'});
  const body = h('div', {class:'placebody'}, prev, days.length ? sel('Når?', dayRow) : null, sel('Hva slags?', catRow), more, btn,
    idea ? h('div', {class:'centered'}, deleteBtn('Slett stedet', () => write('ideas/' + idea.id, () => S.db.doc('ideas/' + idea.id).delete()))) : null);
  function upd(){ body.hidden = !chosen; if (chosen) drawPrev(); btn.textContent = idea ? 'Lagre' : opt.share ? 'Del i chatten' : day ? 'Legg til på ' + WD[D(day).getUTCDay()] : 'Legg til i Steder'; }
  title.addEventListener('input', drawPrev); place.addEventListener('input', drawPrev); photoUrl.addEventListener('change', drawPrev);
  const form = h('form', {class:'placeform', onsubmit: async e => {
    e.preventDefault(); if (busy || !chosen) return;
    if (!title.value.trim()){ more.open = true; title.focus(); return; }
    busy = true; btn.disabled = true;
    try {
      const purl = photoUrl.value.trim();
      const data = {title:title.value.trim(), note:note.value.trim(), link:link.value.trim(), category:catVal, photo, photoUrl:purl, wiki: parseWiki(purl) || (purl ? '' : wiki), day: day || null, time:time.value || '', place:place.value.trim(), folder: folder || null};
      if (pos && data.place === pos.place){ data.lat = pos.lat; data.lng = pos.lng; }
      else if (data.place){ const g = await geocode(data.place); if (g){ data.lat = g.lat; data.lng = g.lng; } else { data.lat = null; data.lng = null; toast('Fant ikke adressen på kartet, men stedet er lagret.'); } }
      else { data.lat = null; data.lng = null; }
      if (opt.share){ await opt.share(data); return; }
      if (idea){ if (await write('ideas/' + idea.id, () => S.db.doc('ideas/' + idea.id).update(data))){ toast('Lagret'); ideaDetail(idea.id); } }
      else { sheet.close(); await addIdea(data); }
    } finally { busy = false; btn.disabled = false; }
  }}, idea ? null : h('label', {class:'searchbox'}, h('span', {svg:ICONS.search, 'aria-hidden':'true'}), q), results, body);
  upd();
  openSheet(h('h2', {class:'sheet-title'}, idea ? 'Endre sted' : opt.share ? 'Del et sted' : 'Legg til sted'), form);
  sheet.classList.add('tall');
  if (!idea) setTimeout(() => q.focus({preventScroll:true}), 60);
}

function tripSheet(){
  const t = S.trip || {};
  const title = h('input', {class:'input', value:t.title || '', placeholder:'København', maxlength:'40'});
  const note = h('input', {class:'input', value:t.note || '', placeholder:'Jentetur', maxlength:'60'});
  const start = h('input', {class:'input', type:'date', value:t.start || ''});
  const end = h('input', {class:'input', type:'date', value:t.end || ''});
  const size = h('input', {class:'input', type:'number', min:'1', max:'30', value:String(t.groupSize || Object.keys(S.members).length || 3)});
  let cover = t.cover || null;
  const coverUrl = h('input', {class:'input', value:t.coverUrl || '', placeholder:'Lim inn bildeadresse eller Wikipedia-side', inputmode:'url', maxlength:'600'});
  const prev = h('span', {class:'photo-pick'});
  const showPrev = () => prev.replaceChildren(cover && blobUrl(cover) ? h('img', {src:blobUrl(cover), alt:''}) : '');
  showPrev();
  const coverInput = h('input', {type:'file', accept:'image/png,image/jpeg,image/webp', onchange: async ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
    if (!S.assets){ toast('Du kan ikke laste opp bilder.'); return; }
    toast('Laster opp bildet …');
    try { const r = await S.assets.upload(f, f.type ? {folder:S.tripId} : {type:'image/jpeg', folder:S.tripId}); cover = r.id; showPrev(); toast('Bildet er klart. Husk å lagre.'); }
    catch(e){ toast(e && e.code === 'unsupported_type' ? 'Bruk JPG, PNG eller WEBP (iPhone-bilder: ta et skjermbilde).' : 'Fikk ikke lastet opp bildet.'); }
  }});
  const form = h('form', {class:'form', onsubmit: async e => {
    e.preventDefault();
    if (!title.value.trim()) return title.focus();
    if (start.value && end.value && end.value < start.value){ toast('Hjemreisen må være etter avreisen.'); return end.focus(); }
    const data = {title:title.value.trim(), note:note.value.trim(), start:start.value, end:end.value, groupSize: Math.max(1, Math.min(30, Number(size.value) || 1)), cover: cover || null, coverUrl: coverUrl.value.trim()};
    const ok = await write('trip/main', () => S.db.doc('trip/main').update(data));
    if (ok){ sheet.close(); toast('Turen er lagret'); }
  }},
    field('Hvor', 't-title', title), field('Hva slags tur', 't-note', note),
    h('div', {class:'row2'}, field('Avreise', 't-start', start), field('Hjemreise', 't-end', end)),
    field('Hvor mange er med', 't-size', size),
    h('div', {class:'field'}, h('label', null, 'Bilde på forsiden'),
      h('div', {class:'photo-pick'}, prev, h('label', {class:'attach'}, coverInput, h('span', {svg:ICONS.clip, style:'display:inline-flex'}), cover ? 'Bytt bilde' : 'Last opp bilde'),
        cover ? h('button', {class:'linkbtn', type:'button', onclick:() => { cover = null; showPrev(); }}, 'Fjern') : null)),
    field('Eller bilde fra nett', 't-cover', coverUrl),
    h('p', {class:'muted', style:'margin:-6px 0 0;font-size:13px'}, 'Uten bilde bruker Yaffle Wikipedia-bildet av stedet.'),
    S.trip && S.tripId ? h('button', {type:'button', class:'linkbtn', style:'justify-self:start', onclick:() => foldersSheet()}, 'Flere byer? Del turen i områder') : null,
    h('p', {class:'muted', style:'margin:0;font-size:14px'}, '«Alle er med» vises når så mange har gitt hjerte til et sted.'),
    h('div', {class:'actions'}, h('span'), h('button', {class:'btn primary', type:'submit'}, 'Lagre')),
    S.trip && S.tripId ? dangerZone() : null
  );
  openSheet(h('h2', null, S.trip ? 'Endre tur' : 'Ny tur'), form);
}
// Slett turen (den som lagde den) eller forlat den (alle andre)
function dangerZone(){
  const tid = S.tripId, name = (S.trip && S.trip.title) || 'turen';
  const box = h('div', {class:'dangerzone'}, h('p', {class:'muted'}, 'Sjekker …'));
  const leaveDone = () => { try { localStorage.removeItem('yaffle-trip'); } catch(_){} location.href = location.pathname + '#hjem'; };
  const twoTap = (label, confirmLabel, fn) => {
    let armed = false, busy = false;
    const b = h('button', {type:'button', class:'btn danger', onclick: async () => {
      if (busy) return;
      if (!armed){ armed = true; b.textContent = confirmLabel; setTimeout(() => { if (!busy){ armed = false; b.textContent = label; } }, 4000); return; }
      busy = true; b.textContent = 'Et øyeblikk …'; b.disabled = true;
      try { await fn(); } catch(e){ busy = false; armed = false; b.disabled = false; b.textContent = label; toast(e && e.message ? e.message : 'Det gikk ikke. Prøv igjen.'); }
    }}, label);
    return b;
  };
  const leave = twoTap('Forlat turen', 'Sikker? Trykk igjen', async () => {
    const { error } = await window.yaffleRpc('leave_trip', {p_trip: tid});
    if (error) throw new Error('Fikk ikke forlatt turen.');
    leaveDone();
  });
  (async () => {
    let owner = false;
    try { const { data, error } = await window.yaffleRpc('is_trip_owner', {p_trip: tid}); owner = error ? /function|schema/i.test(error.message || '') : !!data; } catch(_){}
    if (!owner){
      box.replaceChildren(h('h3', null, 'Forlat turen'), h('p', {class:'muted'}, 'Du forsvinner fra gjengen på ' + name + '. Du kan bli med igjen via en invitasjonslenke.'), leave);
      return;
    }
    box.replaceChildren(
      h('h3', null, 'Slett turen'),
      h('p', {class:'muted'}, 'Sletter ' + name + ' for alle: plan, steder, pakkelister, kvitteringer og bilder. Dette kan ikke angres.'),
      twoTap('Slett turen', 'Slett for alle? Trykk igjen', async () => {
        try { await window.yaffleRemoveTripFiles(tid); } catch(_){ throw new Error('Fikk ikke slettet filene. Prøv igjen.'); }
        const { error } = await window.yaffleRpc('delete_trip', {p_trip: tid});
        if (error) throw new Error(/function|schema/i.test(error.message) ? 'Sletting er ikke satt opp ennå (kjør slett-tur.sql i Supabase).' : 'Fikk ikke slettet turen.');
        leaveDone();
      }));
  })();
  return box;
}


/* ---------- forsiden: alle turene dine ---------- */
function goHome(){
  if (sheet.open) sheet.close();
  S.view = 'hjem';
  try { history.replaceState(null, '', location.pathname + (S.tripId ? '?tur=' + encodeURIComponent(S.tripId) : '') + '#hjem'); } catch(_){}
  render(); window.scrollTo({top:0, behavior:'smooth'});
}
function openTrip(id){
  try { localStorage.setItem('yaffle-trip', id); } catch(e){}
  if (id === S.tripId){ S.view = 'plan'; try { history.replaceState(null, '', location.pathname + '?tur=' + encodeURIComponent(id) + '#plan'); } catch(_){} render(); window.scrollTo({top:0}); return; }
  location.href = location.pathname + '?tur=' + encodeURIComponent(id) + '#plan';
}
// Forsidebilde: opplastet > bildelenke > Wikipedia-bildet av stedet
function tripCover(t){
  if (t.cover){ const u = blobUrl(t.cover); if (u) return u; }
  const u = safeUrl(t.coverUrl);
  if (u && !parseWiki(u)) return u;
  const key = parseWiki(t.coverUrl) || (t.title ? 'en:' + t.title : null);
  const w = wikiImage(key);
  return w ? w.src : null;
}
// Datoer som to små kalenderblader: 19 NOV → 22 NOV · 3 netter
function tripPill(t){
  if (!isoDate(t.start)) return 'dato ikke satt';
  const now = new Date(); const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12));
  const diff = Math.round((D(t.start) - today) / 864e5);
  const left = isoDate(t.end) ? Math.round((D(t.end) - today) / 864e5) : diff;
  if (diff > 1) return 'om ' + diff + ' dager';
  if (diff === 1) return 'i morgen!';
  if (left >= 0) return 'pågår nå';
  return 'ferdig';
}
function isPast(t){
  if (!isoDate(t.end || t.start)) return false;
  const now = new Date(); const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12));
  return D(t.end || t.start) < today;
}
function homeView(){
  const when = t => String(t.start || '9999') + (t.time || '');
  const next = S.trips.filter(t => !isPast(t)).sort((a, b) => when(a) < when(b) ? -1 : 1);
  const past = S.trips.filter(isPast).sort((a, b) => String(a.start) > String(b.start) ? -1 : 1);
  if (!S.loaded.trips) return [h('p', {class:'muted', style:'margin-top:60px'}, 'Henter planene dine …')];
  S.trips.forEach(t => subscribeChat(t.id));
  const showPast = S.homeTab === 'past';
  const big = next.find(t => !isTreff(t));
  const list = showPast ? past : next.filter(t => t !== big);
  const tab = (id, label) => h('button', {type:'button', role:'tab', 'aria-selected': String((S.homeTab === 'past') === (id === 'past')), onclick:() => { S.homeTab = id; render(); }}, label);
  return [
    big ? bigTrip(big) : null,
    quickNew(),
    h('div', {class:'wordtabs', role:'tablist', 'aria-label':'Planer'}, tab('next', 'Kommende'), tab('past', 'Tidligere')),
    list.length ? h('div', {class:'planlist'}, list.map(planRow))
      : h('div', {class:'empty'}, h('p', null, showPast ? 'Ingen tidligere planer ennå.' : big ? 'Ingen andre planer ennå.' : 'Ingenting planlagt ennå.'))
  ];
}
// Hurtigknapper: rett til skjemaet for en ny reise, et treff eller et arrangement
function quickNew(){
  const b = (id, label, cls, fn) => h('button', {type:'button', class:'quick ' + cls, 'aria-label':(id === 'tur' ? 'Ny ' : 'Nytt ') + label.toLowerCase(), onclick:fn}, h('span', {class:'quick-top', 'aria-hidden':'true'}, h('span', {svg:ICONS[PLAN_TYPES.find(p => p.id === id).icon]}), h('span', {class:'quick-plus', svg:ICONS.plus})), label);
  return h('div', {class:'quickrow', role:'group', 'aria-label':'Lag noe nytt'}, b('tur', 'Reise', 'q-trip', () => newTripSheet()), b('treff', 'Treff', 'q-meet', () => treffForm(null, 'treff')), b('arrangement', 'Arrangement', 'q-event', () => treffForm(null, 'arrangement')));
}
// Kortet for neste tur: dagene på rad opptil en uke, ellers fra og til
function bigTrip(t){
  const ids = S.tripMembers[t.id] || [], start = isoDate(t.start) ? t.start : null, end = start && isoDate(t.end) && t.end > start ? t.end : start;
  const now = new Date(), today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const nights = start ? Math.round((D(end) - D(start)) / 864e5) : 0, stay = nights ? nights + (nights === 1 ? ' natt' : ' netter') : '';
  // Høydepunktet: første konsert, middag eller annen aktivitet som ikke er over
  const event = start ? (S.tripItems[t.id] || []).filter(i => (i.kind === 'activity' || i.kind === 'food') && i.title && i.date >= start && i.date <= end && i.date >= today)
    .sort((a, b) => a.date + (a.time || '99') < b.date + (b.time || '99') ? -1 : 1)[0] : null;
  const on = start && today >= start && today <= end ? today : event ? event.date : null;
  const wd = d => WD[D(d).getUTCDay()], month = d => MONL[D(d).getUTCMonth()];
  let when = null, sub;
  if (!start) sub = t.note || 'Datoer ikke satt';
  else if (!nights) sub = cap(wd(start)) + ' ' + dateSpan(start, start);
  else if (nights <= 6){
    const days = Array.from({length:nights + 1}, (_, k) => new Date(D(start).getTime() + k * 864e5).toISOString().slice(0, 10));
    sub = cap(month(start)) + (month(end) !== month(start) ? ' og ' + month(end) : '') + ', ' + stay;
    when = h('span', {class:'bt-days' + (days.length > 5 ? ' tight' : '')}, days.map(d => h('span', {class: d === on ? 'on' : null}, h('small', null, wd(d).slice(0, 3)), h('b', null, D(d).getUTCDate()))));
  } else {
    const leg = d => h('span', null, h('small', null, wd(d)), h('b', null, D(d).getUTCDate() + '. ' + (month(d).length > 5 ? MON[D(d).getUTCMonth()] : month(d))));
    when = h('span', {class:'bt-span'}, leg(start), h('span', {class:'bt-mid'}, stay, h('i', {'aria-hidden':'true'})), leg(end));
  }
  // Dagen skrives bare når den ikke alt er markert i raden
  const evDay = !event || !nights ? '' : event.date === today ? 'i dag' : nights > 6 ? D(event.date).getUTCDate() + '. ' + MON[D(event.date).getUTCMonth()] : event.date === on ? '' : 'på ' + wd(event.date);
  return h('button', {type:'button', class:'bigtrip', onclick:() => openTrip(t.id)}, coverImg(tripCover(t), HUS),
    h('span', {class:'bigtrip-in'},
      h('span', {class:'bigtrip-row'}, h('span', {class:'bigtrip-title'}, t.title || 'Uten navn'), ids.length ? h('span', {class:'faces'}, ids.slice(0, 5).map(id => face(id, true))) : null),
      !sub && event ? null : h('span', {class:'bigtrip-row bt-sub'}, h('span', null, sub), start && !event ? h('span', {class:'bt-left'}, tripPill(t)) : null), when,
      event ? h('span', {class:'bigtrip-row'}, h('span', {class:'bt-event'}, h('span', null, event.title), evDay ? h('span', null, evDay) : null), h('span', {class:'bt-left'}, tripPill(t))) : null));
}
function planThumb(t){
  if (!isTreff(t)) return coverImg(tripCover(t), HUS, 'planthumb');
  const c = treffCover(t);
  return c ? coverImg(c, VAFFEL, 'planthumb') : h('span', {class:'planthumb ic type-' + subOf(t), svg:ICONS[planType(t).icon] || ICONS.other, 'aria-hidden':'true'});
}
function planRow(t){
  const treff = isTreff(t), past = isPast(t), mine = treff ? answersOf(t.id)[S.me] : null;
  const d = isoDate(t.start) ? D(t.start) : null;
  const status = !treff ? (past ? null : ['neutral', tripPill(t)]) : past ? null : mine === 'yes' ? ['ok', 'Kommer'] : mine === 'maybe' ? ['neutral', 'Kanskje'] : mine === 'no' ? ['neutral', 'Kan ikke'] : ['cta', 'Svar'];
  return h('button', {type:'button', class:'row planrow', onclick:() => treff ? openTreff(t) : openTrip(t.id)}, planThumb(t),
    h('span', {class:'row-txt'},
      h('small', null, d ? h('strong', null, treff ? d.getUTCDate() + '. ' + MONL[d.getUTCMonth()] : dateSpan(t.start, isoDate(t.end) ? t.end : t.start)) : 'Dato ikke satt', treff && d ? WD[d.getUTCDay()] + (t.time ? ' ' + t.time : '') : null),
      h('b', null, t.title || (treff ? 'Treff' : 'Tur')),
      (treff ? t.place : t.note) ? h('small', null, treff ? t.place : t.note) : null),
    status ? h('span', {class:'pill ' + status[0]}, status[1]) : null);
}
// Ubesvarte invitasjoner åpnes som en invitasjon, resten rett på detaljene
function openTreff(t){
  if (!isPast(t) && S.me && !answersOf(t.id)[S.me] && !organizersOf(t).includes(S.me)) invitedSheet(t); else treffSheet(t.id, 'info');
}
function invitedSheet(t, step){
  const org = organizerOf(t), who = org ? nameOf(org) : 'Gjengen';
  const head = h('div', {class:'invited-top'}, coverImg(treffCover(t), VAFFEL), h('h2', null, t.title || 'Treff'));
  const answer = async a => { await setRsvp(t, a); treffSheet(t.id, 'info'); };
  let body;
  if (step === 'no'){
    const ta = h('textarea', {class:'input', id:'inv-note', placeholder:'Hilsen (valgfritt)', maxlength:'500', rows:'3'});
    const send = h('button', {type:'button', class:'btn primary wide', onclick: async () => {
      send.disabled = true; const text = ta.value.trim();
      await setRsvp(t, 'no');
      if (text) try { await S.rdb.collection('trips/' + t.id + '/chat').doc().set({by:S.me, text, at:Date.now()}); } catch(e){ toast('Svaret er lagret, men hilsenen ble ikke sendt.'); }
      sheet.close();
    }}, 'Send svar');
    body = [h('div', {class:'invited-txt left'}, h('b', null, 'Kan ikke komme'), h('label', {for:'inv-note'}, 'Skriv gjerne en hilsen. Den legges i chatten.')), ta, send, h('button', {type:'button', class:'btn soft wide', onclick:() => invitedSheet(t)}, 'Tilbake')];
  } else body = [org ? h('span', {class:'invited-face'}, face(org, false, true)) : null,
    h('div', {class:'invited-txt'}, h('b', null, who + ' inviterer deg'), h('span', null, [treffWhen(t, true), t.place].filter(Boolean).join(', '))),
    h('button', {type:'button', class:'btn primary wide', onclick:() => answer('yes')}, 'Jeg kommer'),
    h('div', {class:'row2'}, h('button', {type:'button', class:'btn soft', onclick:() => answer('maybe')}, 'Kanskje'), h('button', {type:'button', class:'btn soft', onclick:() => invitedSheet(t, 'no')}, 'Kan ikke')),
    h('button', {type:'button', class:'linkbtn', onclick:() => treffSheet(t.id, 'info')}, 'Se detaljene først')];
  openSheet(head, h('div', {class:'invited'}, body));
  sheet.classList.add('photo');
}
async function newTripSheet(){
  await loadFriends();
  const sel = new Set();
  const title = h('input', {class:'input', placeholder:'F.eks. København', maxlength:'40'});
  const note = h('input', {class:'input', placeholder:'F.eks. Jentetur', maxlength:'60'});
  const start = h('input', {class:'input', type:'date'});
  const end = h('input', {class:'input', type:'date'});
  const btn = h('button', {class:'btn primary', type:'submit'}, 'Lag turen');
  const form = h('form', {class:'form', onsubmit: async e => {
    e.preventDefault();
    if (!title.value.trim()) return title.focus();
    if (start.value && end.value && end.value < start.value){ toast('Hjemreisen må være etter avreisen.'); return end.focus(); }
    btn.disabled = true; btn.textContent = 'Lager turen …';
    const { data, error } = await window.yaffleRpc('create_trip', {p_title:title.value.trim(), p_note:note.value.trim(), p_start:start.value, p_end:end.value});
    if (error || !data){ btn.disabled = false; btn.textContent = 'Lag turen'; toast('Fikk ikke laget turen. Prøv igjen.'); return; }
    if (sel.size) try { await rpc('add_trip_members', {p_trip: data, p_users: [...sel]}); } catch(err){ toast('Turen er laget, men vennene ble ikke lagt til. Legg dem til fra turen.'); await new Promise(r => setTimeout(r, 2500)); }
    openTrip(data);
  }},
    field('Hvor skal dere?', 'n-title', title), field('Hva slags tur', 'n-note', note),
    h('div', {class:'row2'}, field('Avreise', 'n-start', start), field('Hjemreise', 'n-end', end)),
    (S.friends || []).length ? h('div', {class:'field'}, h('label', null, 'Hvem skal være med?'), friendChips(sel)) : null,
    h('p', {class:'muted', style:'margin:0;font-size:14px'}, (S.friends || []).length ? 'Andre kan du invitere med en lenke når turen er laget.' : 'Når turen er laget, kan du invitere gjengen med en lenke.'),
    h('div', {class:'actions'}, btn));
  openSheet(h('h2', {class:'sheet-title'}, 'Ny plan'), planKinds('tur'), h('div', {class:'planart'}, coverImg(null, HUS)), form);
  sheet.classList.add('petal');
}
// Venner som allerede har Yaffle legges rett til i turen. Lenken er for alle andre.
function addFriendsBox(){
  const inTrip = new Set([S.me, ...memberIds()]);
  const free = (S.friends || []).filter(p => !inTrip.has(p.id));
  if (!free.length) return null;
  const sel = new Set();
  const btn = h('button', {type:'button', class:'btn lime wide', hidden:true, onclick: async () => {
    const ids = [...sel]; btn.disabled = true; btn.textContent = 'Legger til …';
    try {
      await rpc('add_trip_members', {p_trip: S.tripId, p_users: ids});
      for (const id of ids) if (!S.members[id]) S.members[id] = {};
      const names = ids.map(id => (free.find(p => p.id === id) || {}).nick || 'Noen');
      toast(names.length > 3 ? names.length + ' venner er med på turen' : listNo(names) + ' er med på turen');
      render(); inviteSheet();
    } catch(e){ toast(e.message); btn.disabled = false; upd(); }
  }});
  const upd = () => { btn.hidden = !sel.size; btn.textContent = 'Legg til ' + (sel.size === 1 ? (free.find(p => sel.has(p.id)) || {}).nick : sel.size + ' venner'); };
  return h('div', {class:'addfriends'}, h('h3', null, 'Venner på Yaffle'), friendChips(sel, upd, inTrip), btn);
}
async function inviteSheet(reset){
  const t = S.trip || {}, days = tripDays(), ids = memberIds();
  const ticket = () => h('div', {class:'ticket'}, coverImg(tripCover(t), HUS), h('div', {class:'ticket-in'}, h('b', null, t.title || 'Turen'), h('span', null, days.length ? dateSpan(days[0], days[days.length - 1]) : 'Datoer ikke satt'),
    h('div', {class:'ticket-foot'}, h('span', {class:'faces'}, ids.slice(0, 6).map(id => face(id, true))), h('span', {class:'ticket-logo', 'aria-hidden':'true'}, h('span', {class:'brandmark', svg:LOGO}), h('span', {class:'wordmark'}, 'Yaffle')))));
  const show = (...kids) => { openSheet(h('h2', {class:'sheet-title'}, 'Inviter gjengen'), ticket(), ...kids); sheet.classList.add('berry'); };
  show(h('p', {class:'berry-note'}, 'Lager lenke …'));
  const [{ data: code, error }] = await Promise.all([window.yaffleRpc(reset ? 'reset_invite' : 'create_invite', {p_trip:S.tripId}), loadFriends()]);
  const friends = S.canWrite ? addFriendsBox() : null;
  if (!sheet.open || !sheet.classList.contains('berry')) return;
  if (error || !code){ show(friends, h('p', {class:'berry-note'}, 'Fikk ikke laget en lenke. Prøv igjen.')); return; }
  const url = location.origin + location.pathname + '?bli-med=' + code;
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast('Lenken er kopiert'); } catch(e){ toast(url); } };
  show(friends, h('p', {class:'berry-note'}, friends ? 'Er noen ikke på Yaffle ennå? Send dem lenken.' : 'Alle med lenken kan bli med på turen.'),
    h('button', {type:'button', class:'btn wide ' + (friends ? 'deep' : 'lime'), onclick:() => navigator.share ? navigator.share({title:'Bli med på ' + (t.title || 'tur') + ' i Yaffle', url}).catch(() => {}) : copy()}, h('span', {svg:ICONS.share, style:'display:inline-flex', 'aria-hidden':'true'}), navigator.share ? 'Del lenken' : 'Kopier lenken'),
    navigator.share ? h('button', {type:'button', class:'btn deep wide', onclick:copy}, 'Kopier lenken') : null,
    h('button', {type:'button', class:'linkbtn', onclick:() => inviteSheet(true)}, 'Lag ny lenke (den gamle slutter å virke)'));
}

/* ---------- treff, venner og gjenger ---------- */
const isTreff = t => t && t.kind === 'treff';
// Hva slags plan: alle unntatt tur lagres som treff med en undertype
const PLAN_TYPES = [
  {id:'treff', label:'Treff', icon:'cup', desc:'Middag, kaffe, en kveld ute'},
  {id:'arrangement', label:'Arrangement', icon:'cheers', desc:'Fest, bursdag, utdrikningslag. Med liste over hvem som tar med hva'},
  {id:'tur', label:'Tur', icon:'flight', desc:'Reise med bookinger og plan'}
];
// «fest» fra før regnes som arrangement
const subOf = t => (t && (t.sub === 'fest' ? 'arrangement' : t.sub)) || 'treff';
const planType = t => PLAN_TYPES.find(p => p.id === subOf(t)) || PLAN_TYPES[0];
// Arrangører: kan endre detaljer og tekster. Standard er den som laget det.
const organizersOf = t => !t ? [] : Array.isArray(t.organizers) && t.organizers.length ? t.organizers.map(String) : t.createdBy ? [String(t.createdBy)] : [];
const organizerOf = t => organizersOf(t)[0] || null;
const isOrganizer = t => !organizersOf(t).length || organizersOf(t).includes(S.me);
const orgNames = t => { const n = organizersOf(t).map(id => id === S.me ? 'deg' : nameOf(id)); return n.length < 3 ? n.join(' og ') : n.slice(0, -1).join(', ') + ' og ' + n[n.length - 1]; };
function planKinds(cur){
  return h('div', {class:'kindseg', role:'group', 'aria-label':'Hva slags plan'}, ['tur', 'treff', 'arrangement'].map(id => h('button', {type:'button', 'aria-pressed': String(id === cur), onclick:() => id === cur ? null : id === 'tur' ? newTripSheet() : treffForm(null, id)}, PLAN_TYPES.find(p => p.id === id).label)));
}
function createSheet(){ newTripSheet(); }
const RSVP = [['yes','Kommer'],['maybe','Kanskje'],['no','Kan ikke']];
async function rpc(name, args){
  const { data, error } = await window.yaffleRpc(name, args || {});
  if (error){ if (/function|schema/i.test(error.message || '')) throw new Error('Venner og treff er ikke satt opp ennå (kjør venner-og-treff.sql i Supabase).'); throw new Error(error.message || 'Noe gikk galt'); }
  return data;
}
function treffWhen(t, long){
  if (!isoDate(t.start)) return 'Dato ikke satt';
  const d = D(t.start);
  const s = (long ? cap(WD[d.getUTCDay()]) : WD[d.getUTCDay()].slice(0, 3)) + ' ' + d.getUTCDate() + '. ' + (long ? MONL : MON)[d.getUTCMonth()];
  return s + (t.time ? ' kl. ' + t.time : '');
}
function answersOf(tid){ return S.rsvp[tid] || {}; }
function rsvpSummary(t){
  const a = answersOf(t.id), ids = S.tripMembers[t.id] || [];
  const n = k => ids.filter(id => a[id] === k).length;
  const none = ids.filter(id => !a[id]).length;
  return [n('yes') ? n('yes') + ' kommer' : null, n('maybe') ? n('maybe') + ' kanskje' : null, n('no') ? n('no') + ' kan ikke' : null, none ? none + ' har ikke svart' : null].filter(Boolean).join(' · ') || 'Ingen har svart ennå';
}
async function setRsvp(t, ans){
  if (!S.me || !S.rdb) return;
  const prev = answersOf(t.id)[S.me];
  S.rsvp[t.id] = {...answersOf(t.id), [S.me]: ans}; render();
  try { await S.rdb.doc('trips/' + t.id + '/rsvp/' + S.me).set({answer: ans, at: Date.now()}); toast(ans === 'yes' ? 'Du kommer!' : ans === 'maybe' ? 'Svart: kanskje' : 'Svart: kan ikke'); }
  catch(e){ S.rsvp[t.id] = {...answersOf(t.id), [S.me]: prev}; render(); toast('Fikk ikke lagret svaret. Prøv igjen.'); }
}
function rsvpButtons(t){
  const mine = answersOf(t.id)[S.me];
  return h('div', {class:'rsvp', role:'group', 'aria-label':'Kommer du?'}, RSVP.map(([k, l]) =>
    h('button', {type:'button', class:'rsvp-' + k, 'aria-pressed': String(mine === k), onclick: e => { e.stopPropagation(); setRsvp(t, k); }}, l)));
}
function inviteLinkBox(tid, label){
  const box = h('div', {class:'invitebox'}, h('button', {type:'button', class:'btn ghost', onclick: async () => {
    try {
      const code = await rpc('create_invite', {p_trip: tid});
      const url = location.origin + location.pathname + '?bli-med=' + code;
      if (navigator.share){ navigator.share({title: label, url}).catch(() => {}); }
      else { await navigator.clipboard.writeText(url); toast('Lenken er kopiert'); }
    } catch(e){ toast(e.message); }
  }}, 'Del invitasjonslenke'));
  return box;
}
function treffSheet(tid, tab){
  const t = S.trips.find(x => x.id === tid); if (!t) return;
  const ids = S.tripMembers[t.id] || [], a = answersOf(t.id);
  const bring = hasBring(t), polls = hasPolls(t);
  tab = tab || S.treffTab || 'info';
  if ((tab === 'ta' && !bring) || (tab === 'polls' && !polls)) tab = 'info';
  S.treffTab = tab;
  const who = k => ids.filter(id => k ? a[id] === k : !a[id]);
  const yes = who('yes');
  const others = [['maybe', 'Kanskje'], ['no', 'Kan ikke'], [null, 'Ikke svart']].map(([k, l]) => [l, who(k)]).filter(([, l]) => l.length);
  const bc = bringCount(t.id), unread = unreadChat(t.id);
  const tabBtn = (id, label, badge) => h('button', {type:'button', role:'tab', 'aria-selected': String(tab === id), onclick:() => treffSheet(tid, id)}, label, badge ? h('b', {class:'tabbadge'}, badge) : null);
  let body;
  if (tab === 'chat') body = chatBox(t.id);
  else if (tab === 'ta') body = h('div', {class:'tinfo'}, bringNote(t), bringBox(t));
  else if (tab === 'polls') body = pollsBox(t);
  else body = h('div', {class:'tinfo'},
    t.info ? h('p', {class:'tnote'}, t.info) : null,
    h('div', {class:'tblock'},
      h('div', {class:'tblock-head'}, h('b', null, 'Kommer du?')),
      rsvpButtons(t)),
    h('div', {class:'tblock'},
      h('div', {class:'tblock-head'}, h('b', null, yes.length + ' kommer'), h('button', {type:'button', class:'linkbtn', onclick:() => pickPeopleSheet(t)}, '+ Inviter')),
      yes.length ? h('div', {class:'who-list'}, yes.map(id => h('span', {class:'who-item'}, face(id, true), id === S.me ? 'Du' : nameOf(id)))) : null,
      others.map(([l, list]) => h('p', {class:'who-rest'}, h('span', null, l + ': '), list.map(id => id === S.me ? 'du' : nameOf(id)).join(', ')))),
    h('div', {class:'tfoot'}, inviteLinkBox(t.id, 'Bli med: ' + (t.title || 'treff')), treffDanger(t)));
  const cover = treffCover(t);
  openSheet(
    coverImg(cover, VAFFEL, 'tcover'),
    h('div', {class:'thead'},
      h('h2', null, t.title || 'Treff'),
      h('div', {class:'tfacts'},
        h('span', {class:'tfact'}, h('span', {svg:ICONS.cal, 'aria-hidden':'true'}), treffWhen(t, true)),
        t.place ? h('span', {class:'tfact'}, h('span', {svg:ICONS.pin, 'aria-hidden':'true'}),
          h('a', {href: safeUrl(t.mapUrl) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.place), target:'_blank', rel:'noopener'}, t.place)) : null,
        organizersOf(t).length ? h('span', {class:'tfact'}, h('span', {class:'faces'}, organizersOf(t).slice(0, 4).map(id => face(id, true))), h('span', null, h('span', {class:'muted'}, organizersOf(t).length > 1 ? 'Arrangører: ' : 'Arrangør: '), orgNames(t))) : null),
      isOrganizer(t) ? h('button', {type:'button', class:'tedit', onclick:() => treffForm(t)}, 'Endre') : null),
    h('div', {class:'ttabs', role:'tablist'}, tabBtn('info', 'Info'), bring ? tabBtn('ta', 'Ta med', bc.all ? bc.taken + '/' + bc.all : null) : null, polls ? tabBtn('polls', 'Stem', (S.polls[t.id] || []).filter(p => !((p.votes || {})[S.me] || []).length).length || null) : null, tabBtn('chat', 'Chat', unread || null)),
    body);
  sheet.classList.add('photo');
}
function treffDanger(t){
  const box = h('div', {class:'dangerzone'});
  let armed = false;
  const b = h('button', {type:'button', class:'btn danger', onclick: async () => {
    if (!armed){ armed = true; b.textContent = 'Sikker? Trykk igjen'; setTimeout(() => { armed = false; b.textContent = label; }, 4000); return; }
    try {
      let owner = false; try { owner = !!(await rpc('is_trip_owner', {p_trip: t.id})); } catch(_){}
      if (owner) await rpc('delete_trip', {p_trip: t.id}); else await rpc('leave_trip', {p_trip: t.id});
      sheet.close(); toast(owner ? 'Treffet er slettet' : 'Du er ikke lenger med'); S.trips = S.trips.filter(x => x.id !== t.id); render();
    } catch(e){ toast(e.message); }
  }});
  const noun = subOf(t) === 'arrangement' ? 'arrangementet' : 'treffet';
  const label = (t.createdBy === S.me ? 'Avlys ' : 'Forlat ') + noun;
  b.textContent = label;
  box.append(b);
  return box;
}

/* venner */
async function loadFriends(force){
  if (S.friendsLoading || (S.friends && !force)) return S.friends;
  S.friendsLoading = true;
  try { S.friends = await rpc('my_friends'); } catch(e){ S.friends = S.friends || []; S.friendsError = e.message; }
  try { S.groups = await rpc('my_groups'); } catch(e){ S.groups = S.groups || []; }
  S.friendsLoading = false;
  return S.friends;
}
function personFace(p){
  if (p.photo){ const u = blobUrl(p.photo); if (u) return h('img', {class:'face', src:u, alt:''}); }
  return h('span', {class:'face', style:'background:' + hashColor(p.id), 'aria-hidden':'true'}, (p.nick || '?').trim()[0].toUpperCase());
}
let friendsNode = null;
function friendsView(){
  if (!friendsNode) friendsNode = buildFriends();
  return friendsNode;
}
function friendsSheet(){ if (sheet.open) sheet.close(); friendsNode = null; go('venner'); }
function buildFriends(){
  const q = h('input', {type:'search', id:'venn-sok', placeholder:'Søk etter navn eller hel e-post', 'aria-label':'Søk etter venner', autocomplete:'off'});
  const results = h('div'), groupBox = h('div', {class:'groups'}), allBox = h('div');
  let timer = null;
  const row = (p, mode) => {
    let armed = false;
    const rm = h('button', {type:'button', class:'iconlink', 'aria-label':'Fjern ' + p.nick + ' som venn', onclick: async () => {
      if (!armed){ armed = true; rm.textContent = 'Fjern?'; setTimeout(() => { armed = false; rm.textContent = '×'; }, 3000); return; }
      try { await rpc('remove_friend', {p_user: p.id}); await loadFriends(true); draw(); toast(p.nick + ' er fjernet'); } catch(e){ toast(e.message); }
    }}, '×');
    return h('div', {class:'person'}, personFace(p), h('span', {class:'person-n'}, h('b', null, p.nick || 'Uten navn')),
      mode === 'search'
        ? (p.is_friend ? h('span', {class:'pill ok'}, 'Venn') : h('button', {type:'button', class:'btn primary sm', onclick: async () => {
            try { await rpc('add_friend', {p_user: p.id}); await loadFriends(true); p.is_friend = true; draw(); search(); toast(p.nick + ' er lagt til'); } catch(e){ toast(e.message); }
          }}, 'Legg til'))
        : [h('button', {type:'button', class:'star' + (p.favorite ? ' on' : ''), 'aria-pressed': String(!!p.favorite), 'aria-label':'Favoritt', onclick: async () => {
            try { await rpc('set_favorite', {p_user: p.id, p_fav: !p.favorite}); await loadFriends(true); draw(); } catch(e){ toast(e.message); }
          }}, '★'), rm]);
  };
  const search = async () => {
    const v = q.value.trim();
    if (v.length < 2){ results.replaceChildren(); return; }
    try {
      const list = await rpc('search_users', {p_q: v});
      results.replaceChildren(h('h2', {class:'sub'}, 'Treff på Yaffle'), list.length ? h('div', {class:'people'}, list.map(p => row(p, 'search'))) : h('p', {class:'muted'}, 'Fant ingen.'));
    } catch(e){ results.replaceChildren(h('p', {class:'muted'}, e.message)); }
  };
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 300); });
  const draw = () => {
    const fr = (S.friends || []).slice().sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) || String(a.nick).localeCompare(String(b.nick), 'nb'));
    groupBox.replaceChildren(...(S.groups || []).map(g => h('button', {type:'button', class:'groupcard', onclick:() => groupSheet(g)},
      h('span', {class:'faces'}, [...new Set([S.me, ...g.members])].filter(Boolean).slice(0, 6).map(id => { const p = fr.find(x => x.id === id); return p ? personFace(p) : face(id); })),
      h('b', null, g.name), h('span', null, (n => n + (n === 1 ? ' venn' : ' venner'))(new Set([S.me, ...g.members]).size)))),
      h('button', {type:'button', class:'textadd', onclick:() => groupSheet(null)}, h('span', {svg:ICONS.plus, 'aria-hidden':'true'}), 'Ny gjeng'));
    allBox.replaceChildren(h('h2', {class:'sub'}, 'Venner'), S.friends && !fr.length ? h('p', {class:'muted'}, 'Ingen venner ennå. Søk etter noen, eller inviter dem.') : h('div', {class:'people'}, fr.map(p => row(p))));
  };
  const invite = async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) navigator.share({title:'Bli med i Yaffle', text:'Lag en bruker, så kan vi planlegge sammen.', url}).catch(() => {});
    else { try { await navigator.clipboard.writeText(url); toast('Lenken er kopiert'); } catch(e){ toast(url); } }
  };
  const act = (icon, t, s, fn) => h('button', {type:'button', class:'row', onclick:fn}, h('span', {class:'row-ic', svg:icon, 'aria-hidden':'true'}), h('span', {class:'row-txt'}, h('b', null, t), h('small', null, s)));
  draw(); loadFriends(true).then(draw);
  return h('div', {class:'friends'}, h('div', {class:'pagehead'}, h('h1', null, 'Venner')), h('label', {class:'searchbox'}, h('span', {svg:ICONS.search, 'aria-hidden':'true'}), q), results, groupBox, allBox,
    h('div', {class:'planlist', style:'margin-top:20px'}, act(ICONS.useradd, 'Inviter noen til Yaffle', 'De lager en egen bruker', invite), act(ICONS.cal, 'Vis planene i kalenderen', 'iPhone eller Google', () => calendarSheet())));
}
// skip: de som allerede er med, vises ikke
function friendChips(selected, onChange, skip){
  const out = skip || new Set(), fr = (S.friends || []).filter(p => !out.has(p.id));
  const groups = (S.groups || []).map(g => ({name:g.name, members:g.members.filter(id => fr.some(p => p.id === id))}));
  const wrap = h('div', {class:'pick'});
  const draw = () => {
    wrap.replaceChildren(
      ...groups.filter(g => g.members.length).map(g => {
        const on = g.members.every(id => selected.has(id));
        return h('button', {type:'button', class:'pickchip group', 'aria-pressed': String(on), onclick:() => { g.members.forEach(id => on ? selected.delete(id) : selected.add(id)); draw(); onChange && onChange(); }}, g.name);
      }),
      ...fr.map(p => h('button', {type:'button', class:'pickchip', 'aria-pressed': String(selected.has(p.id)), onclick:() => { selected.has(p.id) ? selected.delete(p.id) : selected.add(p.id); draw(); onChange && onChange(); }},
        personFace(p), (p.favorite ? '★ ' : '') + p.nick)));
    if (!fr.length) wrap.append(h('p', {class:'muted', style:'margin:0'}, 'Ingen venner ennå. Legg dem til under Venner.'));
  };
  draw();
  return wrap;
}
async function groupSheet(g){
  await loadFriends();
  const name = h('input', {class:'input', value: g ? g.name : '', placeholder:'F.eks. Jentene', maxlength:'40'});
  const sel = new Set(g ? g.members : []);
  const form = h('form', {class:'form', onsubmit: async e => {
    e.preventDefault(); if (!name.value.trim()) return name.focus();
    try { await rpc('save_group', {p_id: g ? g.id : null, p_name: name.value.trim(), p_members: [...sel]}); await loadFriends(true); toast('Gjengen er lagret'); friendsSheet(); } catch(err){ toast(err.message); }
  }},
    field('Navn', 'g-name', name),
    h('div', {class:'field'}, h('label', null, 'Hvem er med'), friendChips(sel)),
    h('div', {class:'actions'},
      g ? deleteBtn('Slett gjengen', async () => { try { await rpc('delete_group', {p_id: g.id}); await loadFriends(true); } catch(e){ toast(e.message); } setTimeout(friendsSheet, 50); }) : h('span'),
      h('button', {class:'btn primary', type:'submit'}, 'Lagre')));
  openSheet(h('h2', null, g ? 'Endre gjeng' : 'Ny gjeng'), form);
}
async function pickPeopleSheet(t){
  await loadFriends(true);
  const already = new Set(S.tripMembers[t.id] || []);
  const sel = new Set();
  const btn = h('button', {class:'btn primary', type:'button'}, 'Inviter');
  const upd = () => { const n = [...sel].filter(id => !already.has(id)).length; btn.textContent = n ? 'Inviter ' + n : 'Velg hvem'; };
  btn.onclick = async () => {
    const ids = [...sel].filter(id => !already.has(id)); if (!ids.length) return;
    try { await rpc('add_trip_members', {p_trip: t.id, p_users: ids}); toast('Invitert'); refreshTripMembers(t.id); treffSheet(t.id); } catch(e){ toast(e.message); }
  };
  (S.friends || []).forEach(p => { if (already.has(p.id)) sel.add(p.id); });
  openSheet(h('h2', null, 'Inviter flere'), friendChips(sel, upd), h('div', {class:'actions'}, h('span'), btn));
  upd();
}
function refreshTripMembers(tid){
  if (!S.rdb) return;
  S.rdb.collection('trips/' + tid + '/members').get ? S.rdb.collection('trips/' + tid + '/members').get().then(m => { S.tripMembers[tid] = m.docs.map(d => d.id); render(); }).catch(() => {}) : null;
}
async function treffForm(t, sub){
  sub = t ? subOf(t) : (sub || 'treff');
  const pt = PLAN_TYPES.find(p => p.id === sub) || PLAN_TYPES[0];
  await loadFriends();
  const today = new Date(); const iso = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');
  const ph = {treff:'F.eks. Middag hos Tara', arrangement:'F.eks. Julebord hos Frida'}[sub];
  const title = h('input', {class:'input', value: t ? t.title || '' : '', placeholder: ph, maxlength:'60'});
  const date = h('input', {class:'input', type:'date', value: t ? t.start || '' : '', min: t ? null : iso});
  const time = h('input', {class:'input', type:'time', value: t ? t.time || '' : '19:00'});
  const place = h('input', {class:'input', value: t ? t.place || '' : '', placeholder:'Hjemme hos noen, en restaurant …', maxlength:'120'});
  const info = h('textarea', {class:'input', placeholder:'Ta med noe? Kleskode? Skriv det her.', maxlength:'600'}, t ? t.info || '' : '');
  const sel = new Set();
  const orgs = new Set(organizersOf(t));
  const mods = {...modsOf(t || {sub})};
  const modRow = h('div', {class:'pick'});
  const drawMods = () => modRow.replaceChildren(...[['bring', 'Ta med-liste'], ['polls', 'Avstemning']].map(([k, l]) =>
    h('button', {type:'button', class:'pickchip group', 'aria-pressed': String(!!mods[k]), onclick:() => { mods[k] = !mods[k]; drawMods(); }}, (mods[k] ? '✓ ' : '+ ') + l)));
  drawMods();
  let coverId = t ? t.cover || null : null, coverFile = null;
  const prev = h('span', {class:'photo-pick'});
  const showPrev = () => prev.replaceChildren(coverFile ? h('img', {src: URL.createObjectURL(coverFile), alt:''}) : coverId && blobUrl(coverId) ? h('img', {src: blobUrl(coverId), alt:''}) : '');
  showPrev();
  const coverInput = h('input', {type:'file', accept:'image/png,image/jpeg,image/webp', onchange: async ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
    try { coverFile = await resizeImage(f, 1600); } catch(e){ coverFile = f; }
    showPrev(); coverLbl.lastChild.textContent = 'Bytt bilde';
  }});
  const coverLbl = h('label', {class:'attach'}, coverInput, h('span', {svg:ICONS.clip, style:'display:inline-flex'}), document.createTextNode(coverId ? 'Bytt bilde' : 'Legg til bilde'));
  const uploadCover = async tid => {
    if (!coverFile || !S.assets) return coverId;
    const r = await S.assets.upload(coverFile, {type:'image/jpeg', folder: tid});
    return r.id;
  };
  const orgPick = h('div', {class:'pick'});
  const drawOrg = () => orgPick.replaceChildren(...(t ? (S.tripMembers[t.id] || []) : []).map(id => h('button', {type:'button', class:'pickchip', 'aria-pressed': String(orgs.has(id)),
    onclick:() => { if (orgs.has(id) && orgs.size === 1){ toast('Det må være minst én arrangør.'); return; } orgs.has(id) ? orgs.delete(id) : orgs.add(id); drawOrg(); }},
    face(id, true), id === S.me ? 'Deg' : nameOf(id))));
  drawOrg();
  const btn = h('button', {class:'btn primary', type:'submit'}, t ? 'Lagre' : 'Send invitasjon');
  const noun = {treff:'treffet', arrangement:'arrangementet'}[sub];
  const upd = () => { if (!t) btn.textContent = sel.size ? 'Send til ' + sel.size + (sel.size === 1 ? ' venn' : ' venner') : 'Lag ' + noun; };
  const form = h('form', {class:'form', onsubmit: async e => {
    e.preventDefault();
    if (!title.value.trim()) return title.focus();
    if (!date.value){ toast('Velg en dag.'); return date.focus(); }
    btn.disabled = true;
    const data = {kind:'treff', sub, title:title.value.trim(), start:date.value, end:date.value, time:time.value || '', place:place.value.trim(), info:info.value.trim()};
    try {
      data.modules = {bring: !!mods.bring, polls: !!mods.polls};
      if (t){ data.organizers = [...orgs]; data.cover = await uploadCover(t.id); await rpc('update_trip', {p_trip: t.id, p_data: data}); Object.assign(t, data); toast('Lagret'); render(); treffSheet(t.id); return; }
      data.organizers = [S.me];
      const id = await rpc('create_trip', {p_title: data.title, p_note: '', p_start: data.start, p_end: data.end});
      try { data.cover = await uploadCover(id); } catch(e){ toast('Fikk ikke lastet opp bildet, men resten er lagret.'); }
      await rpc('update_trip', {p_trip: id, p_data: data});
      if (sel.size) await rpc('add_trip_members', {p_trip: id, p_users: [...sel]});
      try { await S.rdb.doc('trips/' + id + '/rsvp/' + S.me).set({answer:'yes', at: Date.now()}); } catch(_){}
      sheet.close(); toast(sel.size ? 'Invitasjonen er sendt' : cap(noun) + ' er laget');
    } catch(err){ toast(err.message); }
    finally { btn.disabled = false; }
  }},
    field('Hva', 't-what', title),
    h('div', {class:'row2'}, field('Dag', 't-day', date), field('Klokka', 't-time', time)),
    field('Hvor', 't-where', place),
    field('Info', 't-info', info),
    t ? null : h('div', {class:'field'}, h('label', null, 'Hvem'), friendChips(sel, upd)),
    h('div', {class:'field'}, h('label', null, 'Bilde'), h('div', {class:'photo-pick'}, prev, coverLbl,
      (coverId || coverFile) ? h('button', {type:'button', class:'linkbtn', onclick:() => { coverId = null; coverFile = null; showPrev(); }}, 'Fjern') : null)),
    h('div', {class:'field'}, h('label', null, 'Ekstra'), modRow),
    t ? h('div', {class:'field'}, h('label', null, 'Arrangører'), orgPick) : null,
    h('div', {class:'actions'}, h('span'), btn));
  if (t) openSheet(h('h2', null, 'Endre ' + pt.label.toLowerCase()), form);
  else { openSheet(h('h2', {class:'sheet-title'}, 'Ny plan'), planKinds(sub), form); sheet.classList.add('petal'); }
  upd();
}

/* kalenderabonnement */
async function calendarSheet(reset){
  openSheet(h('h2', null, 'Yaffle i kalenderen'), h('p', {class:'muted'}, 'Lager lenken din …'));
  let token;
  try { token = await rpc('my_calendar_token', {p_reset: !!reset}); } catch(e){ openSheet(h('h2', null, 'Yaffle i kalenderen'), h('p', null, e.message)); return; }
  const https = location.origin + '/api/kalender?t=' + token;
  const webcal = https.replace(/^https?:/, 'webcal:');
  const google = 'https://calendar.google.com/calendar/r?cid=' + encodeURIComponent(webcal);
  openSheet(h('h2', null, 'Yaffle i kalenderen'),
    h('p', null, 'Abonner én gang, så kommer treff og turer inn i kalenderen din av seg selv.'),
    h('div', {class:'cal-btns'},
      h('a', {class:'btn primary', href: webcal}, 'iPhone / Mac-kalender'),
      h('a', {class:'btn ghost', href: google, target:'_blank', rel:'noopener'}, 'Google Kalender'),
      h('button', {type:'button', class:'btn ghost', onclick: async () => { try { await navigator.clipboard.writeText(https); toast('Lenken er kopiert'); } catch(e){ toast(https); } }}, 'Kopier lenke')),
    h('p', {class:'muted', style:'font-size:13px;margin-top:14px'}, 'Lenken er personlig.'),
    h('button', {type:'button', class:'linkbtn', onclick:() => calendarSheet(true)}, 'Lag ny lenke'));
}

/* ---------- chat per treff og tur ---------- */
const chatViews = {};   // tid -> funksjon som tegner åpen chat på nytt
function chatSeen(tid){ try { return Number(localStorage.getItem('yaffle-chat-' + tid)) || 0; } catch(e){ return 0; } }
function markChatSeen(tid){ const l = (S.chat[tid] || []).slice(-1)[0]; if (l) try { localStorage.setItem('yaffle-chat-' + tid, String(l.at || Date.now())); } catch(e){} }
function unreadChat(tid){ const seen = chatSeen(tid); return (S.chat[tid] || []).filter(m => m.by !== S.me && (m.at || 0) > seen).length; }
function subscribeChat(tid){
  if (!S.rdb || S.chatSubs[tid]) return;
  S.chatSubs[tid] = S.rdb.collection('trips/' + tid + '/chat').onSnapshot(s => {
    S.chat[tid] = s.docs.map(d => ({id:d.id, ...d.data()})).sort((a, b) => (a.at || 0) - (b.at || 0));
    if (chatViews[tid]) chatViews[tid](); else render();
  }, () => {});
}
function chatTime(at){
  const d = new Date(at || 0), now = new Date();
  const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  if (d.toDateString() === now.toDateString()) return hm;
  return d.getDate() + '. ' + MON[d.getMonth()] + ' ' + hm;
}
function chatBox(tid){
  subscribeChat(tid);
  const tripChat = S.trips.find(t => t.id === tid && !isTreff(t));
  const list = h('div', {class:'chatlist', role:'log', 'aria-live':'polite', 'aria-label':'Meldinger'});
  const inp = h('textarea', {class:'input chatinput', rows:'1', placeholder:'Skriv en melding …', maxlength:'1000', 'aria-label':'Melding'});
  const send = h('button', {type:'submit', class:'chatsend', 'aria-label':'Send', svg:ICONS.send});
  const draw = () => {
    if (!list.isConnected && list.dataset.drawn){ delete chatViews[tid]; render(); return; }
    list.dataset.drawn = '1';
    const msgs = S.chat[tid] || [];
    const atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
    list.replaceChildren(...(msgs.length ? msgs.map((m, k) => {
      const mine = m.by === S.me, prev = msgs[k - 1];
      const head = !prev || prev.by !== m.by || (m.at - prev.at) > 10 * 60e3;
      return h('div', {class:'msg' + (mine ? ' mine' : '') + (head ? ' head' : '')},
        !mine && head ? face(m.by, true) : h('span', {class:'msg-gap'}),
        h('div', {class:'msg-body'},
          head ? h('div', {class:'msg-meta'}, mine ? 'Du' : nameOf(m.by), ' · ', chatTime(m.at)) : null,
          m.place && typeof m.place === 'object' ? sharedPlace(tid, m) : h('div', {class:'bubble'}, m.text)));
    }) : [h('p', {class:'muted chat-empty'}, 'Ingen meldinger ennå. Si hei!')]));
    if (atBottom || !list.dataset.scrolled){ list.scrollTop = list.scrollHeight; list.dataset.scrolled = '1'; }
    markChatSeen(tid);
  };
  chatViews[tid] = draw;
  const grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 140) + 'px'; };
  inp.addEventListener('input', grow);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); form.requestSubmit(); } });
  const form = h('form', {class:'chatform', onsubmit: async e => {
    e.preventDefault();
    const text = inp.value.trim(); if (!text || !S.rdb || !S.me) return;
    inp.value = ''; grow(); send.disabled = true;
    try { await S.rdb.collection('trips/' + tid + '/chat').doc().set({by: S.me, text, at: Date.now()}); }
    catch(err){ inp.value = text; grow(); toast('Fikk ikke sendt meldingen. Prøv igjen.'); }
    finally { send.disabled = false; inp.focus(); }
  }}, tripChat ? h('button', {type:'button', class:'roundbtn soft', 'aria-label':'Del et sted', svg:ICONS.pin, onclick:() => ideaSheet(null, {share: async d => {
    const place = {title:d.title, place:d.place, lat:d.lat ?? null, lng:d.lng ?? null, category:d.category, wiki:d.wiki || '', link:d.link || '', photoUrl:d.photoUrl || ''};
    try { await S.rdb.collection('trips/' + tid + '/chat').doc().set({by:S.me, text:d.title, place, at:Date.now()}); chatSheet(tid, tripChat.title); }
    catch(e){ toast('Fikk ikke delt stedet. Prøv igjen.'); }
  }})}) : null, inp, send);
  const box = h('section', {class:'chatbox', 'aria-label':'Chat'}, list, form);
  setTimeout(draw, 0);
  return box;
}
function openChat(t){ if (isTreff(t)) treffSheet(t.id, 'chat'); else chatSheet(t.id, t.title); }
function chatListView(){
  S.trips.forEach(t => subscribeChat(t.id));
  const last = t => (S.chat[t.id] || []).slice(-1)[0];
  const list = S.trips.filter(t => last(t) || !isPast(t)).sort((a, b) => ((last(b) || {}).at || 0) - ((last(a) || {}).at || 0) || (String(a.start) < String(b.start) ? -1 : 1));
  return [h('div', {class:'pagehead'}, h('h1', null, 'Chat')),
    list.length ? h('div', {class:'planlist'}, list.map(t => { const m = last(t), n = unreadChat(t.id);
      return h('button', {type:'button', class:'row planrow' + (n ? ' unread' : ''), onclick:() => openChat(t)}, planThumb(t),
        h('span', {class:'row-txt'}, h('span', {class:'chatrow-top'}, h('b', null, t.title || 'Plan'), m ? h('small', null, chatTime(m.at)) : null),
          h('span', {class:'chatrow-msg'}, h('small', null, m ? (m.by === S.me ? 'Du' : nameOf(m.by)) + ': ' + m.text : 'Ingen meldinger ennå'), n ? h('b', {class:'chatbadge'}, n) : null)));
    })) : h('div', {class:'empty'}, h('p', null, 'Hver plan får sin egen chat. Lag en plan for å komme i gang.'))];
}
function chatSheet(tid, title){
  openSheet(h('h2', {class:'sheet-title'}, title || 'Chat'), chatBox(tid));
  sheet.classList.add('tall', 'chat');
}
// Et sted delt i chatten: kort med knapp som legger det inn i turen
function sharedPlace(tid, m){
  const p = m.place, t = S.trips.find(x => x.id === tid);
  const added = S.sharedAdded || (S.sharedAdded = new Set());
  const has = added.has(m.id) || (tid === S.tripId && S.ideas.some(i => i.title === p.title));
  const btn = t && !isTreff(t) ? h('button', {type:'button', class:'btn soft wide', disabled:has || null, onclick: async () => {
    btn.disabled = true;
    if (await addIdea({title:String(p.title || ''), place:String(p.place || ''), lat:p.lat ?? null, lng:p.lng ?? null, category:String(p.category || ''), wiki:String(p.wiki || ''), link:String(p.link || ''), photoUrl:String(p.photoUrl || '')}, tid)){ added.add(m.id); btn.textContent = 'Lagt til i Steder'; } else btn.disabled = false;
  }}, has ? 'Lagt til i Steder' : 'Legg til i Steder') : null;
  return h('div', {class:'bubble placebubble'}, h('div', {class:'row'}, ideaThumb(p), h('span', {class:'row-txt'}, h('b', null, p.title || 'Sted'), h('small', null, catOf(p.category)[0]))), btn);
}

/* ---------- hvem tar med hva (fest og arrangement) ---------- */
const bringViews = {};
const hasBring = t => isTreff(t) && !!modsOf(t).bring;
function bringCount(tid){ const l = S.bring[tid] || []; return {all: l.length, taken: l.filter(x => x.takenBy).length}; }
function bringNote(t){
  const txt = (t.bringNote || '').trim();
  if (!isOrganizer(t)) return txt ? h('div', {class:'tnote orgnote'}, h('span', {class:'orglabel'}, h('span', {class:'faces'}, organizersOf(t).slice(0, 3).map(id => face(id, true))), 'Fra ' + orgNames(t)), h('p', null, txt)) : null;
  const ta = h('textarea', {class:'input', rows:'3', maxlength:'800', placeholder:'Skriv til gjestene, f.eks. «Alle tar med noe til buffeten»', 'aria-label':'Melding fra arrangøren'});
  ta.value = txt;
  const save = h('button', {type:'button', class:'btn primary sm', onclick: async () => {
    save.disabled = true;
    try { await rpc('update_trip', {p_trip: t.id, p_data: {bringNote: ta.value.trim()}}); t.bringNote = ta.value.trim(); toast('Lagret'); }
    catch(e){ toast(e.message); } finally { save.disabled = false; }
  }}, 'Lagre');
  return h('div', {class:'orgedit'}, h('label', {class:'orglabel'}, 'Til gjestene (bare arrangører kan endre)'), ta, h('div', {style:'display:flex;justify-content:flex-end'}, save));
}
function bringBox(t){
  const tid = t.id;
  const list = h('div', {class:'bringlist'});
  const inp = h('input', {class:'input', placeholder:'Hva trengs?', maxlength:'80', 'aria-label':'Ny ting å ta med'});
  const draw = () => {
    if (!list.isConnected && list.dataset.drawn){ delete bringViews[tid]; return; }
    list.dataset.drawn = '1';
    const items = (S.bring[tid] || []).slice().sort((a, b) => (a.at || 0) - (b.at || 0));
    const c = bringCount(tid);
    list.replaceChildren(
      items.length ? h('p', {class:'bring-sum'}, c.taken + ' av ' + c.all + ' er tatt') : '',
      ...items.map(it => {
        const mine = it.takenBy === S.me, taken = !!it.takenBy;
        let armed = false;
        const del = (it.by === S.me || !it.by) ? h('button', {type:'button', class:'iconlink', 'aria-label':'Fjern ' + it.text, onclick: async () => {
          if (!armed){ armed = true; del.textContent = 'Fjern?'; setTimeout(() => { armed = false; del.textContent = '×'; }, 3000); return; }
          try { await S.rdb.doc('trips/' + tid + '/bring/' + it.id).delete(); } catch(e){ toast('Fikk ikke fjernet. Prøv igjen.'); }
        }}, '×') : null;
        return h('div', {class:'bringrow' + (taken ? ' taken' : '') + (mine ? ' mine' : '')},
          h('button', {type:'button', class:'bringcheck', role:'checkbox', 'aria-checked': String(mine), disabled: taken && !mine,
            'aria-label': mine ? 'Jeg tar ikke med ' + it.text + ' likevel' : 'Jeg tar med ' + it.text,
            onclick: async () => {
              if (taken && !mine) return;
              try { await S.rdb.doc('trips/' + tid + '/bring/' + it.id).update({takenBy: mine ? null : S.me, takenAt: mine ? null : Date.now()}); }
              catch(e){ toast('Fikk ikke lagret. Prøv igjen.'); }
            }}, mine ? '✓' : ''),
          h('div', {class:'bringtxt'}, h('b', null, it.text),
            taken ? h('span', {class:'bringwho'}, face(it.takenBy, true), mine ? 'Du tar med' : nameOf(it.takenBy) + ' tar med') : h('span', {class:'bringfree'}, 'Ledig')),
          del);
      }));
  };
  bringViews[tid] = draw;
  const add = async () => {
    const v = inp.value.trim(); if (!v) return inp.focus();
    inp.value = '';
    try { await S.rdb.collection('trips/' + tid + '/bring').doc().set({text: v, by: S.me, takenBy: null, at: Date.now()}); }
    catch(e){ inp.value = v; toast('Fikk ikke lagt til. Prøv igjen.'); }
    inp.focus();
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); add(); } });
  setTimeout(draw, 0);
  return h('section', {class:'bringbox', 'aria-label':'Hvem tar med hva'}, list,
    h('div', {class:'quickadd', style:'margin-top:10px'}, inp, h('button', {type:'button', class:'btn dark', onclick:add}, 'Legg til')));
}

/* ---------- moduler: ta med og avstemning ---------- */
// t.modules = {bring, polls}. Arrangement har «Ta med» på fra start.
const modsOf = t => ({bring: subOf(t) === 'arrangement', polls: false, ...(t && t.modules || {})});
const hasPolls = t => isTreff(t) && !!modsOf(t).polls;
const pollViews = {};
function treffCover(t){
  if (t.cover){ const u = blobUrl(t.cover); if (u) return u; }
  return safeUrl(t.coverUrl) || null;
}
function pollsBox(t){
  const tid = t.id;
  const wrap = h('div', {class:'polls'});
  const draw = () => {
    if (!wrap.isConnected && wrap.dataset.drawn){ delete pollViews[tid]; return; }
    wrap.dataset.drawn = '1';
    const polls = (S.polls[tid] || []).slice().sort((a, b) => (a.at || 0) - (b.at || 0));
    wrap.replaceChildren(
      ...polls.map(p => pollCard(t, p)),
      isOrganizer(t) ? h('button', {type:'button', class:'addcard', onclick:() => pollForm(t)}, h('b', null, '+'), 'Ny avstemning')
        : polls.length ? '' : h('p', {class:'muted'}, 'Ingen avstemninger ennå.'));
  };
  pollViews[tid] = draw;
  setTimeout(draw, 0);
  return wrap;
}
function pollCard(t, p){
  const votes = p.votes || {};
  const voters = Object.keys(votes).filter(id => (votes[id] || []).length);
  const mine = new Set(votes[S.me] || []);
  const count = oid => voters.filter(id => (votes[id] || []).includes(oid));
  const max = Math.max(0, ...(p.options || []).map(o => count(o.id).length));
  const vote = async oid => {
    let next;
    if (p.multi){ next = new Set(mine); next.has(oid) ? next.delete(oid) : next.add(oid); next = [...next]; }
    else next = mine.has(oid) ? [] : [oid];
    p.votes = {...votes, [S.me]: next};
    if (pollViews[t.id]) pollViews[t.id]();
    try { await S.rdb.doc('trips/' + t.id + '/polls/' + p.id).update({votes: {[S.me]: next}}); }
    catch(e){ toast('Fikk ikke lagret stemmen. Prøv igjen.'); }
  };
  let armed = false;
  const del = isOrganizer(t) ? h('button', {type:'button', class:'iconlink', 'aria-label':'Slett avstemningen', onclick: async () => {
    if (!armed){ armed = true; del.textContent = 'Slett?'; setTimeout(() => { armed = false; del.textContent = '×'; }, 3000); return; }
    try { await S.rdb.doc('trips/' + t.id + '/polls/' + p.id).delete(); } catch(e){ toast('Fikk ikke slettet.'); }
  }}, '×') : null;
  return h('div', {class:'pollcard'},
    h('div', {class:'poll-head'}, h('b', null, p.question), del),
    h('p', {class:'poll-sub'}, (p.multi ? 'Velg så mange du vil' : 'Velg én') + ' · ' + voters.length + ' har stemt'),
    h('div', {class:'poll-opts'}, (p.options || []).map(o => {
      const who = count(o.id), on = mine.has(o.id), lead = max > 0 && who.length === max;
      return h('button', {type:'button', class:'poll-opt' + (on ? ' on' : '') + (lead ? ' lead' : ''), 'aria-pressed': String(on), onclick:() => vote(o.id)},
        h('span', {class:'poll-fill', style:'width:' + (voters.length ? Math.round(who.length / voters.length * 100) : 0) + '%'}),
        h('span', {class:'poll-check', 'aria-hidden':'true'}, on ? '✓' : ''),
        h('span', {class:'poll-txt'}, o.text),
        h('span', {class:'poll-who'}, who.length ? h('span', {class:'faces'}, who.slice(0, 4).map(id => face(id, true))) : null, h('b', null, who.length)));
    })));
}
function pollForm(t){
  const q = h('input', {class:'input', placeholder:'F.eks. Hva skal vi spise?', maxlength:'120'});
  const opts = h('div', {class:'poll-edit'});
  const addOpt = v => { const i = h('input', {class:'input', placeholder:'Alternativ ' + (opts.children.length + 1), maxlength:'80', value: v || ''}); opts.append(i); return i; };
  addOpt(); addOpt();
  let multi = false;
  const sw = h('button', {type:'button', class:'sw', 'aria-pressed':'false', 'aria-label':'Flere valg', onclick:() => { multi = !multi; sw.setAttribute('aria-pressed', String(multi)); }});
  const form = h('form', {class:'form', onsubmit: async e => {
    e.preventDefault();
    if (!q.value.trim()) return q.focus();
    const options = [...opts.querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean).map((text, k) => ({id: 'o' + k + Date.now().toString(36), text}));
    if (options.length < 2){ toast('Legg inn minst to alternativer.'); return; }
    try { await S.rdb.collection('trips/' + t.id + '/polls').doc().set({question: q.value.trim(), options, multi, by: S.me, at: Date.now(), votes: {}}); treffSheet(t.id, 'polls'); }
    catch(err){ toast('Fikk ikke laget avstemningen.'); }
  }},
    field('Spørsmål', 'p-q', q),
    h('div', {class:'field'}, h('label', null, 'Alternativer'), opts, h('button', {type:'button', class:'linkbtn', style:'justify-self:start;margin-top:4px', onclick:() => addOpt().focus()}, '+ Alternativ')),
    h('div', {class:'tog'}, h('span', null, 'Flere valg per person'), sw),
    h('div', {class:'actions'}, h('button', {type:'button', class:'btn ghost', onclick:() => treffSheet(t.id, 'polls')}, 'Avbryt'), h('button', {class:'btn primary', type:'submit'}, 'Lag avstemning')));
  openSheet(h('h2', null, 'Ny avstemning'), form);
}

/* ---------- onboarding ---------- */
function onboard(){
  const inp = h('input', {class:'input', id:'nick', placeholder:'Navnet ditt', maxlength:'24', 'aria-label':'Navnet ditt'});
  const save = async e => {
    e.preventDefault();
    const v = inp.value.trim(); if (!v) return inp.focus();
    await saveProfile({nick:v});
  };
  setTimeout(() => inp.focus(), 50);
  return h('form', {class:'onboard', onsubmit:save},
    h('h2', null, 'Hva skal vi kalle deg?'),
    inp,
    h('button', {class:'btn dark', type:'submit'}, 'Ferdig'),
    h('button', {class:'linkbtn', type:'button', style:'margin-top:16px;align-self:center;color:var(--muted)', onclick:() => { S.skipNick = true; try { sessionStorage.setItem('yaffle-skip-nick','1'); } catch(e){} render(); }}, 'Hopp over')
  );
}

/* sticky tab border */
window.addEventListener('scroll', () => { const t = document.querySelector('.tabs'); if (t) t.classList.toggle('stuck', t.getBoundingClientRect().top <= 0); }, {passive:true});
})();
