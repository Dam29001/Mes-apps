// Accès aux quotas d'abonnement, sans collecte ni stockage. Batterie : ouvre les 4 pages d'usage. Aucun niveau affiché : les services ne le communiquent pas à la page.
;(()=>{
 const links={
  ChatGPT:{url:'https://chatgpt.com/settings/usage',label:'ChatGPT · Utilisation'},
  Claude:{url:'https://claude.ai/settings/usage',label:'Claude · Utilisation'},
  Grok:{url:'https://grok.com/dashboard',label:'Grok · Dashboard, onglet Usage (ou Paramètres → Usage)'},
  Gemini:{url:'https://gemini.google.com/usage',label:'Gemini · Utilisation'}
 };
 const top=document.querySelector('header.topbar'),tools=top?.querySelector('.tools'),edit=document.querySelector('#dashboardEdit');
 if(!tools||!edit||document.getElementById('usageToggle'))return;
 const root=document.createElement('div');root.className='usage-shortcuts';
 root.innerHTML='<button id="usageToggle" type="button" class="pill" aria-expanded="false" aria-controls="usageLinks" aria-label="Usage restant des IA" title="Usage restant des IA"><svg viewBox="0 0 34 20" aria-hidden="true"><rect x="2" y="2" width="26" height="16" rx="4"/><path class="pole" d="M31.6 7.8v4.4"/><path class="fl" d="m17 6.5-4 3.5 4 3.5"/></svg></button><nav id="usageLinks" aria-label="Utilisation des IA" aria-hidden="true" inert></nav>';
 const trigger=root.querySelector('button'),panel=root.querySelector('nav');
 for(const [name,info] of Object.entries(links)){
  const a=document.createElement('a');a.href=info.url;a.target='_blank';a.rel='noopener noreferrer';a.title=info.label;a.setAttribute('aria-label',info.label);
  const logo=edit.querySelector('.ai[data-ai="'+name+'"] img')?.cloneNode(false);
  if(logo){logo.alt='';if(name==='ChatGPT'||name==='Grok')logo.classList.add('usage-mono');a.append(logo)}else a.textContent=name;
  a.style.setProperty('--n',panel.children.length);panel.append(a);
 }
 const css=document.createElement('style');css.textContent=`
.usage-shortcuts{position:relative;flex:none;margin-left:auto}
.topbar.topbar #usageToggle{width:56px;min-width:56px;padding:0;position:relative;z-index:1}
#usageToggle svg{width:34px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#usageToggle .pole{stroke-width:2.6}
#usageToggle .fl{transform-box:fill-box;transform-origin:center;transition:transform 260ms cubic-bezier(.22,1,.36,1)}
#usageToggle[aria-expanded=true] .fl{transform:rotate(180deg)}
/* Les 4 logos sortent à gauche de la batterie, sur la même ligne. */
#usageLinks{position:absolute;top:0;right:calc(100% + 4px);z-index:65;display:flex;gap:0;align-items:center;height:44px;padding:0;margin:0;width:max-content;background:var(--m-bg,#131517);border-radius:22px;pointer-events:none;visibility:hidden;transition:visibility 0s 260ms}
#usageLinks[aria-hidden=false]{pointer-events:auto;visibility:visible;transition-delay:0s}
#usageLinks a{display:grid;margin:0;padding:0;place-items:center;width:40px;height:44px;border-radius:20px;color:#f2f4f3;text-decoration:none;background:none!important;opacity:0;transform:translateX(calc((4 - var(--n))*22px)) scale(.6);transition:transform 260ms cubic-bezier(.22,1,.36,1),opacity 160ms ease-out}
#usageLinks[aria-hidden=false] a{opacity:1;transform:none;transition-delay:calc((3 - var(--n))*35ms)}
#usageLinks a:active{background:var(--m-on,#4a5058)!important}
#usageLinks a:focus-visible{outline:2px solid #cfd5dc;outline-offset:-2px}
#usageLinks img{width:23px;height:23px}
#usageLinks .usage-mono{filter:invert(80%) sepia(6%) saturate(260%) hue-rotate(145deg)}
html.no-liquid :is(#usageLinks,#usageLinks a,#usageToggle .fl){transition:none}
@media(max-width:440px){.topbar.topbar .pill.liq{padding:0 8px;gap:4px;font-size:13px}}
@media(prefers-reduced-motion:reduce){#usageLinks,#usageToggle .fl,#usageLinks a{transition:none!important;transform:none}}
`;
 document.head.append(css);top.insertBefore(root,tools);
 function setOpen(on,focus=false){
  trigger.setAttribute('aria-expanded',String(on));panel.setAttribute('aria-hidden',String(!on));panel.inert=!on;
  if(focus)trigger.focus();
 }
 trigger.addEventListener('click',()=>setOpen(trigger.getAttribute('aria-expanded')!=='true'));
 panel.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false)});
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&trigger.getAttribute('aria-expanded')==='true')setOpen(false,true)});
})();
