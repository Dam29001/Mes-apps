// En-tête sur une ligne : un seul jeu de logos IA, deux usages.
// Batterie = ouvrir la page d'utilisation de l'IA. Crayon = demander une modification de la page (shared/update.js).
// Aucun niveau affiché sur la batterie : les services ne communiquent pas le quota à la page. Styles : shared/space.css.
;(()=>{
 const links={
  ChatGPT:'https://chatgpt.com/settings/usage',
  Claude:'https://claude.ai/settings/usage',
  Grok:'https://grok.com/dashboard',
  Gemini:'https://gemini.google.com/usage'
 };
 const top=document.querySelector('header.topbar'),tools=top?.querySelector('.tools'),edit=document.querySelector('#dashboardEdit'),tabs=top?.querySelector('.space-tabs');
 if(!tools||!edit||!tabs||document.getElementById('usageToggle'))return;
 const logos=[...edit.querySelectorAll('.ai')];
 if(!logos.length)return;
 const make=(id,label,svg)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='pill';b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','dashboardEdit');b.innerHTML=svg;edit.after(b);return b};
 const pen=make('editToggle','Modifier cette page avec une IA','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>');
 const usage=make('usageToggle','Usage des IA','<svg viewBox="0 0 28 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="3.5"/><path d="M25.5 10.5v3"/></svg>');
 const buttons={usage,edit:pen};
 let mode='';
 function set(next,focus){
  const from=mode;mode=next;
  for(const k in buttons)buttons[k].setAttribute('aria-expanded',String(k===mode));
  top.classList.toggle('ia-open',!!mode);
  edit.inert=!mode;tabs.inert=!!mode;
  if(mode)logos.forEach(b=>b.setAttribute('aria-label',mode==='usage'?b.dataset.ai+' : voir l’utilisation':'Modifier cette page avec '+b.dataset.ai));
  else if(focus&&from)buttons[from].focus();
 }
 logos.forEach((b,i)=>b.style.setProperty('--n',i));
 for(const k in buttons)buttons[k].addEventListener('click',()=>set(mode===k?'':k));
 // En mode batterie, le logo ouvre la page d'utilisation au lieu de la demande de modification.
 edit.addEventListener('click',e=>{
  const b=e.target.closest('.ai');if(!b)return;
  if(mode==='usage'){e.stopPropagation();e.preventDefault();window.open(links[b.dataset.ai],'_blank','noopener')}
  setTimeout(()=>set(''));
 },true);
 document.addEventListener('pointerdown',e=>{if(mode&&!tools.contains(e.target))set('')});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode)set('',true)});
 set('');
})();
