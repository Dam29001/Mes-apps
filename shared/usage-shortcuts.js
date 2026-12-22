// En-tête sur une ligne : onglets, 4 logos IA toujours visibles, actualiser.
// Appui sur un logo = demande de modification de la page (shared/update.js). Appui long = page d'utilisation de cette IA.
// Styles : shared/space.css.
;(()=>{
 const links={
  ChatGPT:'https://chatgpt.com/settings/usage',
  Claude:'https://claude.ai/settings/usage',
  Grok:'https://grok.com/dashboard',
  Gemini:'https://gemini.google.com/usage'
 };
 const tools=document.querySelector('header.topbar .tools'),edit=document.querySelector('#dashboardEdit');
 if(!tools||!edit||edit.dataset.usage)return;
 const logos=[...edit.querySelectorAll('.ai')];
 if(!logos.length)return;
 edit.dataset.usage='1';
 const HOLD=500;
 logos.forEach(b=>{
  const ia=b.dataset.ai,modify=b.onclick;let timer,ready=false,skip=false;
  const usage=()=>window.open(links[ia],'_blank','noopener');
  b.onclick=e=>{if(skip){skip=false;return}return modify?.call(b,e)};
  b.title='Modifier la page avec '+ia+' (appui long : usage)';
  b.setAttribute('aria-label','Modifier cette page avec '+ia);
  b.setAttribute('aria-description','Appui long, ou Maj + Entrée, pour voir l’utilisation de '+ia);
  const end=()=>{clearTimeout(timer);ready=false;b.classList.remove('hold')};
  b.addEventListener('pointerdown',e=>{if(e.button)return;end();skip=false;timer=setTimeout(()=>{ready=true;b.classList.add('hold');navigator.vibrate?.(12)},HOLD)});
  // Ouverture au relâcher : le navigateur bloque une fenêtre ouverte par une minuterie.
  b.addEventListener('pointerup',()=>{const go=ready;end();if(go){skip=true;setTimeout(()=>skip=false,400);usage()}});
  for(const n of['pointercancel','pointerleave'])b.addEventListener(n,end);
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.shiftKey){e.preventDefault();usage()}});
 });
})();
