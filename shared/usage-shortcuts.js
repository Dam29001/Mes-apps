// En-tête sur une ligne : onglets, 4 logos IA toujours visibles, repère batterie, actualiser.
// Appui sur un logo = page d'utilisation de cette IA. Appui long = demande de modification de la page (shared/update.js).
// Aucun niveau affiché sur la batterie : les services ne communiquent pas le quota à la page. Styles : shared/space.css.
;(()=>{
 const links={
  ChatGPT:'https://chatgpt.com/settings/usage',
  Claude:'https://claude.ai/settings/usage',
  Grok:'https://grok.com/dashboard',
  Gemini:'https://gemini.google.com/usage'
 };
 const tools=document.querySelector('header.topbar .tools'),edit=document.querySelector('#dashboardEdit');
 if(!tools||!edit||document.getElementById('usageMark'))return;
 const logos=[...edit.querySelectorAll('.ai')];
 if(!logos.length)return;
 const mark=document.createElement('span');
 mark.id='usageMark';mark.setAttribute('aria-hidden','true');
 mark.innerHTML='<svg viewBox="0 0 28 24"><rect x="2" y="6" width="20" height="12" rx="3.5"/><path d="M25.5 10.5v3"/></svg>';
 edit.append(mark);
 const HOLD=500;
 logos.forEach(b=>{
  const ia=b.dataset.ai,modify=b.onclick;let timer,ready=false,skip=false;
  b.onclick=()=>{if(skip){skip=false;return}window.open(links[ia],'_blank','noopener')};
  b.title=ia+' : usage (appui long : modifier la page)';
  b.setAttribute('aria-label',ia+' : voir l’utilisation');
  b.setAttribute('aria-description','Appui long, ou Maj + Entrée, pour modifier cette page avec '+ia);
  const end=()=>{clearTimeout(timer);ready=false;b.classList.remove('hold')};
  b.addEventListener('pointerdown',e=>{if(e.button)return;end();skip=false;timer=setTimeout(()=>{ready=true;b.classList.add('hold');navigator.vibrate?.(12)},HOLD)});
  // Ouverture au relâcher : le navigateur bloque une fenêtre ouverte par une minuterie.
  b.addEventListener('pointerup',()=>{const go=ready;end();if(go){skip=true;setTimeout(()=>skip=false,400);modify?.call(b)}});
  for(const n of['pointercancel','pointerleave'])b.addEventListener(n,end);
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.shiftKey){e.preventDefault();modify?.call(b)}});
 });
})();
