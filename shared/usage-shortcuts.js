// En-tête sur une ligne : onglets, 4 logos IA toujours visibles, batterie, actualiser.
// Logo = demander une modification de la page (shared/update.js). Batterie puis logo = page d'utilisation de cette IA.
// Aucun niveau affiché sur la batterie : les services ne communiquent pas le quota à la page. Styles : shared/space.css.
;(()=>{
 const links={
  ChatGPT:'https://chatgpt.com/settings/usage',
  Claude:'https://claude.ai/settings/usage',
  Grok:'https://grok.com/dashboard',
  Gemini:'https://gemini.google.com/usage'
 };
 const top=document.querySelector('header.topbar'),tools=top?.querySelector('.tools'),edit=document.querySelector('#dashboardEdit');
 if(!tools||!edit||document.getElementById('usageToggle'))return;
 const logos=[...edit.querySelectorAll('.ai')];
 if(!logos.length)return;
 const usage=document.createElement('button');
 usage.id='usageToggle';usage.type='button';usage.className='pill';usage.title='Usage des IA';
 usage.setAttribute('aria-label','Usage des IA : touche ensuite un logo');usage.setAttribute('aria-pressed','false');
 usage.innerHTML='<svg viewBox="0 0 28 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="3.5"/><path d="M25.5 10.5v3"/></svg>';
 edit.after(usage);
 let on=false;
 function set(next){
  on=next;usage.setAttribute('aria-pressed',String(on));top.classList.toggle('ia-usage',on);
  logos.forEach(b=>b.setAttribute('aria-label',on?b.dataset.ai+' : voir l’utilisation':'Modifier cette page avec '+b.dataset.ai));
 }
 usage.addEventListener('click',()=>set(!on));
 // Batterie allumée : le logo ouvre la page d'utilisation au lieu de la demande de modification.
 edit.addEventListener('click',e=>{
  const b=e.target.closest('.ai');if(!b||!on)return;
  e.stopPropagation();e.preventDefault();window.open(links[b.dataset.ai],'_blank','noopener');set(false);
 },true);
 document.addEventListener('pointerdown',e=>{if(on&&!tools.contains(e.target))set(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
})();
