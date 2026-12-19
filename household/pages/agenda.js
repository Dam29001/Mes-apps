// Household · page Agenda (calendrier, Google Agenda Family)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

async function findFamily(){
  let page='';
  do{
    const list=await googleRequest('https://www.googleapis.com/calendar/v3/users/me/calendarList?showHidden=true&maxResults=250'+(page?'&pageToken='+encodeURIComponent(page):''));
    for(const cal of list.items||[]){
      if(cal.accessRole!=='owner')continue;
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(cal.id));
      if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')==='a6bfe0d8e0277f1cd9535b206641fdb4d6388b3ece9e9e2c186fbb8871707f88')
        return 'https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(cal.id)+'/events';
    }
    page=list.nextPageToken;
  }while(page);
  throw Error('Agenda Family introuvable. Vérifie le compte Google.');
}

function disconnect(){
  access=''; endpoint=''; account=''; batch++; syncedMonth=''; EVSRC.g=[]; EVT_AT=null;
  $('gconnect').textContent='Connecter Google · Family';
  $('gexit').hidden=true; mergeEv(); render();
}

async function googleRequest(url, body){
  if(!access || Date.now()>=expiry) { disconnect(); throw Error('Reconnecte Google Calendar.'); }
  const token=access;
  const res=await fetch(url,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(access!==token) throw Error('Compte changé. Vérifie ton agenda.');
  if(res.status===401) disconnect();
  if(!res.ok) throw Error(res.status===409?'Déjà envoyé, actualise l’agenda.':res.status===403?'Accès refusé. Vérifie les autorisations Calendar.':'Erreur Google '+res.status);
  return res.json();
}

async function refreshGoogle(){
  if(!access)return;
  const id=++batch, month=MON;
  syncedMonth=month;
  const items=[];
  try{
    if(!endpoint){
      const target=await findFamily();
      if(batch!==id)return;
      endpoint=target;
    }
    for(const start of new Set([month,T0.slice(0,7)+'-01'])){
      const params=new URLSearchParams({singleEvents:'true',timeMin:parse(addD(start,-7)).toISOString(),timeMax:parse(addD(addM(start,2),8)).toISOString(),maxResults:'2500'});
      let data;
      do{
        data=await googleRequest(endpoint+'?'+params);
        if(batch!==id)return;
        account='Family';
        items.push(...normEvents(data));
        if(data.nextPageToken)params.set('pageToken',data.nextPageToken);
      }while(data.nextPageToken);
    }
    EVSRC.g=items; EVT_AT=new Date(); mergeEv(); render();
    $('gconnect').textContent='↻ '+account;
  }catch(e){if(batch===id)$('gconnect').textContent='Réessayer la synchro';toast(e.message)}
}

function initCalendar(){
  $('gexit').onclick=disconnect;
  $('gconnect').onclick=()=>{
    if(access && Date.now()<expiry&&endpoint)return refreshGoogle();
    disconnect();
    let client=localStorage.getItem('hh.calendar.client')||prompt('Google Calendar · Identifiant client OAuth Web public pour '+location.origin+' (jamais de clé secrète)');
    if(!client)return;
    client=client.trim();
    if(!/^\d+-[\w-]+\.apps\.googleusercontent\.com$/.test(client))return toast('Identifiant client incorrect.');
    const login=()=>google.accounts.oauth2.initTokenClient({
      client_id:client,scope:'https://www.googleapis.com/auth/calendar.events.owned https://www.googleapis.com/auth/calendar.calendarlist.readonly',
      error_callback:()=>{localStorage.removeItem('hh.calendar.client');toast('Connexion interrompue.')},
      callback:r=>{
        if(!r.access_token)return toast('Accès Google refusé.');
        localStorage.setItem('hh.calendar.client',client);
        access=r.access_token;expiry=Date.now()+1000*(r.expires_in-30);
        $('gexit').hidden=false;refreshGoogle();
      }
    }).requestAccessToken({prompt:'select_account'});
    if(window.google?.accounts?.oauth2)return login();
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    script.onload=()=>{$('gconnect').textContent='Choisir le compte Google';$('gconnect').onclick=()=>{initCalendar();login()}};
    script.onerror=()=>toast('Connexion Google indisponible.');
    document.head.append(script);
  };
  setInterval(()=>{if(access&&!document.hidden)refreshGoogle()},120000);
  window.addEventListener('focus',()=>{if(access)refreshGoogle()});
}

function evCat(s) { s = s.toLowerCase(); if (/piquet|travail|couvoir|service/.test(s)) return 'work'; if (/pension|toiletteur|véto|veto/.test(s) || famRe(FOYER.animal).test(s)) return 'dog'; if (/vacances|holiday|congé|anniv|fête|noël/.test(s) || FOYER.proches.some(p => famRe(p).test(s))) return 'fam'; return 'rdv'; }

function normEvents(p) {
  if (typeof p === 'string') { try { p = JSON.parse(p); } catch(e) { return []; } }
  const list = (p && (p.events || p.items)) || (Array.isArray(p) ? p : []);
  return list.filter(e => e && e.status !== 'cancelled' && e.start).map(e => {
    const allDay = !!e.start.date;
    // timed events: read the instant and show it in local time (the API may answer in UTC "…Z")
    const loc = v => { const d = new Date(v); return isNaN(d) ? {d: String(v).slice(0, 10), t: String(v).slice(11, 16)} : {d: iso(d), t: p2(d.getHours()) + ':' + p2(d.getMinutes())}; };
    let s, en, tm = '', etm = '';
    if (allDay) { s = e.start.date; en = (e.end && e.end.date) || s; if (en > s) en = addD(en, -1); }
    else { const a = loc(e.start.dateTime), b = e.end && e.end.dateTime ? loc(e.end.dateTime) : a; s = a.d; tm = a.t; en = b.d < s ? s : b.d; etm = b.t; if (en > s && etm === '00:00') { en = addD(en, -1); etm = '24:00'; } }
    const title = String(e.summary || '(untitled)');
    return {id: e.id || '', title, s, e: en, tm, etm, allDay, cat: evCat(title)};
  });
}

function mergeEv() { const seen = new Set(), out = []; PVOLD = new Set(PEND.map(x => x.spec.old).filter(Boolean)); [...EVSRC.g, ...(access?[]:EVSRC.f), ...LOCALEV, ...PEND.map(x => x.spec.neu).filter(Boolean)].forEach(e => { const id = e.title + '|' + e.s + '|' + e.tm; if (!seen.has(id)) { seen.add(id); out.push(e); } }); EVENTS = out; }

function loadAgenda() {
  if (!db || AGENDA_ON) return; AGENDA_ON = true;
  db.collection('calendar').onSnapshot(snap => {
    snap.docs.filter(x => x.exists).forEach(x => {
      const key = x.id === 'family' ? 'f' : 'p', d = x.data() || {};
      EVSRC[key] = normEvents({events: d.events || []}).map(e => Object.assign(e, {cal: key === 'f' ? FAM : 'primary', calName: key === 'f' ? 'Family' : 'personal'}, key === 'f' ? {cat: e.cat === 'rdv' ? 'fam' : e.cat} : {}));
    });
    mergeEv(); EVT_AT = new Date(); render();
  }, () => {});
}

function monthGrid(m0) {
  const first = monday(m0), cells = []; for (let i = 0; i < 42; i++) { const d = addD(first, i); if (i >= 35 && d.slice(5, 7) !== m0.slice(5, 7)) break; cells.push(d); }
  const line = (e, d, cls) => { if (!e) return '<span class="slot"></span>'; const st = d === e.s, en = d === e.e; return `<span class="slot"><i class="ln ${cls} ${st ? 'st' : ''} ${en ? 'en' : ''} ${pvc(e)}"></i>${st || en ? `<em class="lb ${cls}">${st && en ? (e.tm ? e.tm : '1 day') : st ? (e.tm ? e.tm : 'Start') : (e.etm && !e.allDay ? 'until ' + e.etm : 'End')}</em>` : ''}</span>`; };
  const weekTypes = i => { const w0 = i - i % 7, used = new Set(); for (let k = 0; k < 7 && w0 + k < cells.length; k++) evOn(cells[w0 + k]).forEach(e => LINES.forEach(l => { if (l[1](e)) used.add(l[0]); })); return LINES.filter(l => used.has(l[0])); };
  return `<div class="mtitle">${MOIS[+m0.slice(5, 7) - 1]} ${m0.slice(0, 4)}</div><div class="month">${J2.map(j => `<div class="h">${j}</div>`).join('')}${cells.map((d, i) => {
    const ev = evOn(d), rdv = ev.filter(e => !isSpan(e)), n = tasksOn(d).length;
    const out = d.slice(5, 7) !== m0.slice(5, 7); return `<button class="md ${out ? 'out' : ''} ${i % 7 > 4 ? 'we' : ''} ${i % 7 === 6 ? 're' : ''} ${d === T0 && !out ? 'td' : ''} ${d < T0 ? 'past' : ''} ${ev.some(x => pvc(x)) ? 'pvday' : ''}" data-dayopen="${d}" aria-label="${longDate(d)}${ev.length ? ': ' + esc(ev.map(e => e.title).join(', ')) : ''}"><u>${+d.slice(8)}</u>${weekTypes(i).map(l => line(ev.find(x => l[1](x) && !PVOLD.has(x)) || ev.find(l[1]), d, l[0])).join('')}${rdv.slice(0, 2).map(e => `<span class="e p-rdv ${pvc(e)}">${e.tm ? `<b>${e.tm}</b>` : ''}${esc(e.title)}</span>`).join('')}${rdv.length > 2 ? `<span class="n">+${rdv.length - 2}</span>` : ''}${n ? `<span class="n">✓ ${n}</span>` : ''}</button>`; }).join('')}</div>`;
}

function openDay(d) {
  const ev = evOn(d), ts = tasksOn(d), tag = e => { const l = LINES.find(x => x[1](e)); return l ? `<span class="badge p-${l[0]}">${l[2].toLowerCase()}</span> ` : ''; };
  openSheet(longDate(d).replace(/^./, c => c.toUpperCase()), `<div class="card">${ev.map(e => `<div class="ev"><span class="tm">${e.tm || 'Journée'}</span><span class="pill p-rdv">${tag(e)}${esc(e.title)}${e.s !== e.e ? ` <small>${ddmm(e.s)} → ${ddmm(e.e)}</small>` : ''}</span></div>`).join('')}${ts.map(t => taskRow(t, d)).join('')}${!ev.length && !ts.length ? '<div class="empty">Rien de prévu.</div>' : ''}</div>
  <div class="acts"><button class="btn out" data-new-on="${d}">+ Tâche ce jour-là</button></div><p class="note"></p>`);
}

function agenda() { if(access && syncedMonth!==MON)refreshGoogle();
  const ma = MON.slice(0, 7) + '-01';
  $('agv').innerHTML = `<div class="mhead"><button class="icon-btn" data-mon="-1" aria-label="Mois précédents"><svg class="ic" viewBox="0 0 24 24"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg></button><h2>${MOIS[+ma.slice(5, 7) - 1]} ${ma.slice(0,4)}</h2><button class="icon-btn" data-mon="1" aria-label="Mois suivants"><svg class="ic" viewBox="0 0 24 24"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg></button></div>
  <div class="legend">${LINES.map(l => `<span><i class="ln ${l[0]} st en"></i>${l[2]}</span>`).join('')}<span><i class="lg-rdv"></i>Rendez-vous</span><span class="n">✓ tâche</span></div>
  <div class="card mcard">${monthGrid(ma)}</div>
  ${MON.slice(0, 7) !== T0.slice(0, 7) ? `<button class="btn txt" data-mon-today style="margin:0 auto;display:flex">Revenir au mois actuel</button>` : ''}
`;
}
