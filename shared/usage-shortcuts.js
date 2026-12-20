// Accès aux quotas d'abonnement, sans collecte ni stockage. Dashboard Famille uniquement.
;(()=>{
 const links={
  ChatGPT:{url:'https://chatgpt.com/settings/usage',label:'ChatGPT · Utilisation'},
  Claude:{url:'https://claude.ai/settings/usage',label:'Claude · Utilisation'},
  Grok:{url:'https://grok.com/dashboard',label:'Grok · Dashboard, onglet Usage (ou Paramètres → Usage)'},
  Gemini:{url:'https://gemini.google.com/app',label:'Gemini · Paramètres → Limites d’utilisation'}
 };
 const top=document.querySelector('header.topbar'),tools=top?.querySelector('.tools'),edit=document.querySelector('#dashboardEdit');
 if(!tools||!edit||document.getElementById('usageToggle'))return;
 const root=document.createElement('div');root.className='usage-shortcuts';
 root.innerHTML='<button id="usageToggle" type="button" class="pill" aria-expanded="false" aria-controls="usageLinks">Usage <span aria-hidden="true">⌄</span></button><nav id="usageLinks" aria-label="Utilisation des IA" aria-hidden="true" inert></nav>';
 const trigger=root.querySelector('button'),panel=root.querySelector('nav');
 for(const [name,info] of Object.entries(links)){
  const a=document.createElement('a');a.href=info.url;a.target='_blank';a.rel='noopener noreferrer';a.title=info.label;a.setAttribute('aria-label',info.label);
  const logo=edit.querySelector('.ai[data-ai="'+name+'"] img')?.cloneNode(false);
  if(logo){logo.alt='';if(name==='ChatGPT'||name==='Grok')logo.classList.add('usage-mono');a.append(logo)}else a.textContent=name;
  panel.append(a);
 }
 const css=document.createElement('style');css.textContent=`
.usage-shortcuts{position:relative;flex:none}
.topbar.topbar #usageToggle{gap:6px;padding:0 10px}
#usageToggle span{font-size:15px;line-height:1;transition:transform 200ms cubic-bezier(.2,.4,.2,1)}
#usageToggle[aria-expanded=true]{background:#06402b;color:#f2f4f3}
#usageToggle[aria-expanded=true] span{transform:rotate(180deg)}
#usageLinks{position:absolute;top:calc(100% + 7px);right:0;z-index:65;display:flex;align-items:center;gap:4px;padding:5px;margin:0;width:max-content;max-width:calc(100vw - 24px);background:#181a1e;border:1px solid #2e3138;border-radius:26px;box-shadow:0 5px 16px #0008,inset 0 1px 0 #ffffff12;opacity:0;transform:translateY(-8px) scale(.93);transform-origin:top right;pointer-events:none;transition:transform 240ms cubic-bezier(.22,1,.36,1),opacity 180ms ease-out}
#usageLinks[aria-hidden=false]{transform:none;opacity:1;pointer-events:auto}
#usageLinks a{display:grid;place-items:center;min-width:44px;height:44px;padding:0 4px;box-sizing:border-box;border-radius:22px;color:#f2f4f3;text-decoration:none;background:#242428;box-shadow:inset 0 1px 0 #ffffff0f;transition:transform 110ms cubic-bezier(0,0,.2,1)}
#usageLinks a:active{transform:scale(.97)}
#usageLinks a:focus-visible{outline:2px solid #98b4a0;outline-offset:1px}
#usageLinks img{width:24px;height:24px}
#usageLinks .usage-mono{filter:invert(80%) sepia(6%) saturate(260%) hue-rotate(145deg)}
html.no-liquid #usageLinks,html.no-liquid #usageToggle span{transition:none}
@media(max-width:440px){.topbar.topbar #usageToggle{padding:0 8px;font-size:13px}.topbar.topbar .pill.liq{padding:0 8px;gap:4px;font-size:13px}}
@media(prefers-reduced-motion:reduce){#usageLinks,#usageToggle span,#usageLinks a{transition:none!important}#usageLinks a:active{transform:none}}
`;
 document.head.append(css);top.insertBefore(root,tools);
 function setOpen(on,focus=false){
  if(on){
   const r=root.getBoundingClientRect(),width=panel.offsetWidth;
   const left=Math.max(8,Math.min(r.right-width,document.documentElement.clientWidth-width-8));
   panel.style.left=(left-r.left)+'px';panel.style.right='auto';
  }
  trigger.setAttribute('aria-expanded',String(on));panel.setAttribute('aria-hidden',String(!on));panel.inert=!on;
  if(focus)trigger.focus();
 }
 trigger.addEventListener('click',()=>setOpen(trigger.getAttribute('aria-expanded')!=='true'));
 panel.addEventListener('click',e=>{if(e.target.closest('a'))setOpen(false)});
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))setOpen(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&trigger.getAttribute('aria-expanded')==='true')setOpen(false,true)});
})();
