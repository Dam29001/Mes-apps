// Household · assistant Gemini (bulle de discussion, dictée vocale)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function voice(){
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Recognition)return null;
  let rec,final,partial,state;
  return {active:()=>!!rec,onFinal:f=>final=f,onPartial:f=>partial=f,onState:f=>state=f,
    stop:()=>rec?.stop(),async start(){
      rec=new Recognition();rec.lang='fr-CH';rec.interimResults=true;
      rec.onresult=e=>{
        for(let i=e.resultIndex;i<e.results.length;i++){
          const r=e.results[i];(r.isFinal?final:partial)({text:' '+r[0].transcript});
        }
      };
      rec.onerror=()=>toast('Dictée indisponible. Vérifie le micro ou utilise le clavier.');
      rec.onend=()=>{rec=null;state({state:'idle',reason:'review'})};
      try{rec.start();state({state:'listening'})}catch(e){rec=null;throw e}
    }};
}

function asstInit() {
  if (!SAMPLE) { $('asst').textContent = 'Gemini indisponible. Connecte-toi à Household.'; return; }
  $('asst').innerHTML = `<div class="card asst"><div class="ah"><span class="ahr"><b>✦ Demander à Gemini</b><button class="btn txt sm" id="aclr" hidden>Effacer</button></span><span class="d">Dicte ou écris un rendez-vous ou une tâche.</span></div><div class="alog" id="alog" aria-live="polite"></div>
  <div class="listen" id="alisten" hidden><span class="dot"></span><span class="lt" id="alt">Écoute…</span><button class="btn sm stopb" id="astop">■ Stop</button><button class="btn txt sm" id="acancel">Annuler</button></div>
  <div class="arow"><button class="icon-btn mic ${DICT ? '' : 'off'}" id="amic" aria-label="Dicter">${MIC}</button><input class="fld" id="ain" placeholder="Dentiste vendredi à 10 h" aria-label="Message to Gemini" autocomplete="off"><button class="btn acc sm" id="asend">Envoyer</button></div></div>`;
  $('asend').onclick = () => { if (DICT && DICT.active()) { try { DICT.stop(); } catch(e) {} return; } ACTL ? ACTL.abort() : ask(); };
  $('ain').onkeydown = e => { if (e.key === 'Enter') ask(); };
  $('aclr').onclick = async()=>{
    if(!canSwitch()||!confirm('Supprimer cette discussion ?'))return;
    const id=thread;
    try {
      await Promise.all(turns.filter(t=>t.thread===id).map(t=>db.doc('geminiTurns/'+t.id).delete()));
      newThread();
    } catch { $('chatInfo').textContent='Suppression incomplète.'; }
  };
  // the mic stays visible; if voice can't run here, a tap explains why instead of the button disappearing
  const micHelp = async denied => {
    let perm = null; try { perm = await claude.use('permissions'); } catch(e) {}
    if (denied && perm && perm.manage) { toast('Autorise le micro dans le panneau qui s’ouvre.'); try { await perm.manage(); } catch(e) {} return; }
    toast('Ouvre l’application dans Chrome ou utilise le micro du clavier.');
  };
  if (!DICT) $('amic').onclick = () => micHelp(false);
  if (DICT) {
    let DISCARD = false, DENIED = false;
    const stopMic = discard => { DISCARD = !!discard; try { DICT.stop(); } catch(e) {} if (discard) { $('ain').value = ''; $('ain').placeholder = 'Dentiste vendredi à 10 h'; } };
    $('astop').onclick = () => stopMic(false);
    $('acancel').onclick = () => stopMic(true);
    $('amic').onclick = () => { if (DENIED) return micHelp(true); if (DICT.active()) { stopMic(false); return; } DISCARD = false; DICT.start().catch(e => { const c = e && e.code; if (c === 'not_granted') { DENIED = true; $('amic').classList.add('off'); micHelp(true); } else if (c === 'unavailable') { $('amic').classList.add('off'); micHelp(false); } else if (c !== 'stopped' && c !== 'dismissed') toast('Dictée indisponible. Réessaie.'); }); };
    DICT.onFinal(({text}) => { const f = $('ain'); f.value = (f.value + text).replace(/^\s+/, ''); });
    DICT.onPartial(({text}) => { const f = $('ain'), l = $('alt'); if (f) f.placeholder = text || 'Dentiste vendredi à 10 h'; if (l) l.textContent = text ? '“' + text + '”' : 'Écoute…'; });
    DICT.onState(({state, reason}) => { const m = $('amic'); if (!m) return; const on = state !== 'idle'; m.classList.toggle('on', on); m.innerHTML = on ? STOPI : MIC; m.setAttribute('aria-label', on ? 'Stop listening' : 'Talk'); $('alisten').hidden = !on; if (on) $('alt').textContent = 'Écoute…'; $('asend').textContent = ACTL ? 'Stop' : 'Envoyer';
      if (state === 'idle') { if (reason === 'unavailable' || reason === 'not_granted') m.classList.add('off'); if (DISCARD) { DISCARD = false; $('ain').value = ''; return; } if ((reason === 'stopped' || reason === 'viewer_stopped') && $('ain').value.trim()) ask(); } });
  }
}

function bub(cls, text) { const d = document.createElement('div'); d.className = 'bub ' + cls; d.textContent = text; if (cls === 'x' && OUTB && OUTB.isConnected) $('alog').insertBefore(d, OUTB); else $('alog').appendChild(d); $('alog').scrollTop = 1e6; const c = $('aclr'); if (c) c.hidden = false; return d; }

function asstContext() {
  const days = [...Array(15)].map((_, i) => { const d = addD(T0, i); return `${JOURS[parse(d).getDay()]} ${d}`; }).join(', ');
  REFS = {}; const ev = EVENTS.filter(e=>!e.pv).filter(e => e.e >= addD(T0, -7)).sort((a, b) => a.s < b.s ? -1 : 1).slice(0, 40).map((e, i) => { const ref = 'E' + (i + 1); REFS[ref] = e; return `[${ref}] ${e.s}${e.e !== e.s ? '→' + e.e : ''} ${e.tm || 'Journée'} ${e.title} (${e.calName || 'calendar'})`; }).join('\n') || '(none)';
  TREFS = {}; const tk = TASKS.filter(t => !t.done || (t.doneAt && t.doneAt >= addD(T0, -14))).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || ((a.due || '9') < (b.due || '9') ? -1 : 1)).slice(0, 40).map((t, i) => { const ref = 'T' + (i + 1); TREFS[ref] = t; return `[${ref}] ${t.due || 'no date'} ${t.t} (${(CATS[t.cat] || CATS.maison)[0]}${t.prio === 'h' ? ', important' : ''}${t.rec ? ', repeats ' + REC[t.rec].toLowerCase() : ''}${t.done ? ', DONE' : ''})`; }).join('\n') || '(none)';
  return `You are the family assistant inside the "Household" app of ${FOYER.adulte1}, ${FOYER.adulte2} and their baby ${FOYER.enfant} (dog: ${FOYER.animal}; Switzerland; time zone Europe/Zurich). Today is ${JOURS[parse(T0).getDay()]} ${T0}. Next days: ${days}.
Calendar events (last 7 days and upcoming, with their reference):\n${ev}\nTasks (open, plus done in the last 14 days), with their reference:\n${tk}
Rules: the user types or dictates, often in French. Answer and write titles in French. For appointments and calendar requests call add_event, including corrections with all fields. Ask for missing date or start unless explicitly all day. Default to one hour if no duration. Only create events, never invite, delete or edit existing events. To add a to-do, with or without a date, call add_task. Never ask in text who it is for: the preview card has ${FOYER.adulte1} / ${FOYER.adulte2} tick boxes; pass who only if the user said it ("family" or "us" means both). To change a task (title, date, category, importance, done / not done) call update_task with its [T#] reference; to remove one call delete_task. Task changes and deletions are also shown as a preview with Confirm / Cancel. If several tasks match, ask which one. Never invent details. Every change (add, change, delete) is shown to the user as a preview with Confirm / Cancel buttons; after calling the tool, say in one short line what you prepared and ask them to check it and tap Confirm. Never say it is saved.`;
}

function propose(label, spec, commit, when, who, kind) {
  const pid = uid(), it = {pid, label, spec, commit, who, kind}; PEND.push(it); mergeEv();
  const m = (when || '').slice(0, 7); if (m && m !== MON.slice(0, 7)) MON = m + '-01';
  render();
  const d = document.createElement('div'); d.className = 'bub pvcard'; d.dataset.pid = pid;
  d.innerHTML = `<div class="k">À confirmer · non enregistré</div><div>${esc(label)}</div>${who ? whoBox(it) : ''}<div class="acts"><button class="btn acc sm" data-pvok="${pid}"${who && !who.d && !who.j ? ' disabled' : ''}>Confirmer</button><button class="btn out sm" data-pvno="${pid}">Annuler</button>${when ? `<button class="btn txt sm" data-pvsee="${when}">Voir la date</button>` : ''}</div>`;
  if (OUTB && OUTB.isConnected) $('alog').insertBefore(d, OUTB); else $('alog').appendChild(d); $('alog').scrollTop = 1e6;
  return 'Preview shown to the user with Confirm / Cancel buttons. Nothing is saved until they tap Confirm. Do not call the tool again for this change; just tell them to check the preview.';
}

async function pvDecide(pid, ok) {
  const it = PEND.find(x => x.pid === pid), card = document.querySelector(`.pvcard[data-pid="${pid}"]`); if (!it) return;
  const acts = card && card.querySelector('.acts');
  if(it.busy)return; if (!ok) { PEND = PEND.filter(x => x !== it); mergeEv(); render(); if(card)card.remove(); return; }
  if (it.who && !it.who.d && !it.who.j) return toast('Sélectionne au moins une personne.');
  if (it.busy) return; it.busy = true;
  card && card.querySelectorAll('[data-pvwho]').forEach(b => b.disabled = true);
  if (acts) acts.innerHTML = '<span class="d">Enregistrement…</span>';
  try { await it.commit(it.who); PEND = PEND.filter(x => x !== it); mergeEv(); render(); if (acts) acts.innerHTML = '<span class="d" style="color:var(--ok)">✓ Enregistré</span>'; if(card)card.querySelector(".k").textContent="Validé"; }
  catch (e) { it.busy = false; card && card.querySelectorAll('[data-pvwho]').forEach(b => b.disabled = false); if (acts) acts.innerHTML = `<span class="d" style="color:var(--err)">Échec : ${esc((e && e.message) || 'error')}</span><button class="btn sm" data-pvok="${pid}">Réessayer</button><button class="btn out sm" data-pvno="${pid}">Annuler</button>`; }
}

async function ask() {
  const f = $('ain'), q = f.value.trim(); if (!q || ACTL || DICT?.active()) return; f.value = ''; f.placeholder = 'Dentiste vendredi à 10 h';
  bub('u', q); CHAT.push({role: 'user', content: q}); CHAT = CHAT.slice(-12); while (CHAT.length && CHAT[0].role !== 'user') CHAT.shift();
  const out = OUTB = bub('a', 'Réflexion…'); ACTL = new AbortController(); $('asend').textContent = 'Stop';
  try {
    const {text} = await SAMPLE([{role: 'user', content: asstContext()}, {role: 'assistant', content: 'OK.'}, ...CHAT], {tools: ASST_TOOLS().filter(t => t.name==='add_event'||/_task$/.test(t.name)), signal: ACTL.signal, onText: ({text}) => { out.textContent = text; $('alog').scrollTop = 1e6; }});
    out.textContent = text || 'Vérifie la proposition.'; CHAT.push({role: 'assistant', content: text || 'Vérifie la proposition.'});
    await saveTurn(q,[out.textContent,...PEND.map(t=>'Proposition à vérifier · '+t.label)].join('\n'));
  } catch(e) {
    const c = e && e.code; out.textContent = (e && e.text) || (c === 'cancelled' ? 'Stopped.' : c === 'not_granted' ? 'This account isn’t allowed to use the assistant.' : c === 'rate_limited' ? 'Too many questions at once — try again in a moment.' : 'Something went wrong. Réessayer.');
    CHAT.pop();
  } finally { ACTL = null; const b = $('asend'); if (b) b.textContent = 'Envoyer'; }
}

function canSwitch(){
  if(!ACTL&&!PEND.length&&!DICT?.active())return true;
  $('chatInfo').textContent='Termine la demande ou annule la proposition.';
  return false;
}

function archive(show){
  $('archive').hidden=!show;
  $('asst').hidden=show;
  $('past').textContent=show?'Retour':'Historique';
  if(show)showThreads();
}

function newThread(id=crypto.randomUUID()){
  if(!canSwitch())return;
  thread=id; CHAT=[]; OUTB=null;
  $('alog').replaceChildren(); $('ain').value=''; $('aclr').hidden=true;
  for(const t of turns.filter(t=>t.thread===id)){
    bub('u',t.q); bub('a',t.answer);
    CHAT.push({role:'user',content:t.q},{role:'assistant',content:t.answer});
  }
  CHAT=CHAT.slice(-12);
  archive(false);
  $('alog').scrollTop=1e6;
}

function showThreads(){
  const list=$('threads'), seen=new Set();
  list.replaceChildren();
  for(const t of [...turns].reverse()){
    if(seen.has(t.thread)||!(t.q+' '+t.answer).toLowerCase().includes($('query').value.toLowerCase()))continue;
    seen.add(t.thread);
    const b=document.createElement('button');
    b.textContent=new Date(t.at).toLocaleDateString('fr-CH')+' · '+t.q.slice(0,80);
    b.onclick=()=>newThread(t.thread);
    list.append(b);
  }
  if(!seen.size)list.textContent='Aucune discussion.';
}

function watchHistory(){
  if(!db||!SAMPLE)return;
  let requestedThread=new URLSearchParams(location.hash.slice(1)).get('thread');
  $('chatInfo').textContent='Historique partagé dans Household';
  db.collection('geminiTurns').onSnapshot(snap=>{
    turns=snap.docs.filter(d=>d.exists).map(d=>({...d.data(),id:d.id})).sort((a,b)=>a.at-b.at);
    if(requestedThread){
      const id=requestedThread;
      requestedThread=null;
      history.replaceState(null,'',location.pathname+location.search);
      if(!CHAT.length && canSwitch()){
        $('askOpen').click();
        if(turns.some(t=>t.thread===id))newThread(id);
        else {
          archive(true);
          $('chatInfo').textContent='Fil introuvable dans cet historique.';
        }
      }
    }
    if(!$('archive').hidden)showThreads();
  },()=>{$('chatInfo').textContent='Historique indisponible.'});
}

async function saveTurn(q,answer){
  try{await db.doc('geminiTurns/'+crypto.randomUUID()).set({thread,q,answer,at:Date.now()})}
  catch{$('chatInfo').textContent='Conversation non synchronisée.'}
}
