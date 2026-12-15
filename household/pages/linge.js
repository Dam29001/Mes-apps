// Household · page Linge (lien entre l’app et household/linen.js, annulations)
// Chargé avant le script principal de index.html : ces fonctions utilisent
// ses variables (S, $, esc…) au moment où elles sont appelées.

function lgNorm(d) {
  const o = Object.assign(LG0(), d || {}); ['lv','last','ready','la','h'].forEach(x => o[x] = Object.assign({}, o[x] || {}));
  o.loads = Array.isArray(o.loads) ? o.loads.filter(l => l && l.k && (l.st === 'laver' || l.st === 'machine' || l.st === 'secher' || l.st === 'etendre' || l.st === 'ranger')) : [];
  if (d && d.st) Object.entries(d.st).forEach(([k, st]) => { if (st && !o.loads.some(l => l.k === k)) o.loads.push({id: k + '-' + ((d.wash || {})[k] || T0), k, st, w: (d.wash || {})[k] || T0}); });
  delete o.st; delete o.wash;
  if (d && d.lavage) { Object.entries(d.lavage).forEach(([k, v]) => { if (o.lv[k] == null) o.lv[k] = v; }); }
  if (d && d.draps) { Object.entries(d.draps).forEach(([k, v]) => { if (!o.last['d_' + k]) o.last['d_' + k] = v; }); }
  for(const {k,bar,chip} of LG) {
    if ((bar && +o.lv[k]>=4) || (chip && o.ready[k]===false && !o.loads.some(l=>l.k===k))) {
      o.loads.push({id:uid(),k,st:'laver',w:today()});
      if(bar)o.lv[k]=0;
    }
  }
  delete o.lavage; delete o.sechage; delete o.draps; return o;
}

function linge(){
 $('v-linge').innerHTML='<div id="linen-tab"></div>';
}

function refreshLinen(){
 const slot=TAB==='linge'?$('linen-tab'):TAB==='jour' && $('linen-day');
 if(!slot)return;
 if(!laundryLoaded){slot.textContent=laundryError?'Linge indisponible. Recharge la page pour réessayer.':'Chargement du linge…';return;}
 const host=document.createElement('div');
 slot.replaceChildren(host);
 mountLinen(host,{data:LINGE,historyStack:linenHistory,part,restore,putL,uid,today,refresh:refreshLinen});
}

function undoWash(k) {
  if (undoHist(k)) return; snap(k); const a = LINGE.la[k], x = LG.find(y => y.k === k) || {}; delete LINGE.la[k];
  if (a && a.t === 'lvl') { LINGE.lv[k] = a.from; render(); putL(); return toast('Niveau du panier rétabli'); }
  if (a && a.t === 'ready') { LINGE.ready[k] = a.from; render(); putL(); return toast('Action annulée'); }
  const mine = LINGE.loads.filter(y => y.k === k);
  if (mine.length) { const l = (a && a.t === 'wash' && mine.find(y => y.id === a.id)) || mine[mine.length - 1]; LINGE.loads = LINGE.loads.filter(y => y !== l); if (l.lv0 != null) LINGE.lv[k] = Math.max(+LINGE.lv[k] || 0, l.lv0); if ((x.guest) && l.rd0 !== false) LINGE.ready[k] = true; render(); putL(); return toast(mine.length > 1 ? `Il reste ${mine.length - 1} lessive(s)` : 'Lessive annulée'); }
  if (LINGE.last[k]) { const d0 = LINGE.last[k]; delete LINGE.last[k]; if (x.chip) delete LINGE.ready[k]; render(); putL(); return toast('Date de lavage du ' + ddmm(d0) + ' supprimée. Glisse vers la gauche pour la rétablir.'); }
  if (+LINGE.lv[k] > 0) { LINGE.lv[k] = +LINGE.lv[k] - 1; render(); putL(); return toast('Niveau réduit de ¼'); }
  REDO.pop(); render(); toast('Rien à annuler');
}

// swipe right = undo the last step of that load
function undoLoad(id) {
  const l = LINGE.loads.find(y => y.id === id); if (!l) return; if (undoHist(l.k)) return; snap(l.k); const x = LG.find(y => y.k === l.k) || {};
  if (l.st === 'ranger' && !x.dry) { l.st = 'etendre'; toast('À étendre'); }
  else if (l.st === 'ranger' && x.dry) { l.st = 'secher'; if (x.drap) { if (l.last0) LINGE.last[l.k] = l.last0; else delete LINGE.last[l.k]; delete l.last0; } toast('À sécher'); }
  else { LINGE.loads = LINGE.loads.filter(y => y !== l); LINGE.lv[l.k] = Math.max(+LINGE.lv[l.k] || 0, l.lv0 || 0); if ((x.guest) && l.rd0 !== false) LINGE.ready[l.k] = true; toast('À laver'); }
  render(); putL();
}
