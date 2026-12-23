// Barre de l'onglet Projets : fait · aux IA · à toi.
// Un seul groupe de ressorts fait bouger la barre et les chiffres ensemble ; la boucle s'arrête au repos.
// Coulee.mount(hôte, {onOpen}) puis .data(projets) ; .replay() fait tout repartir de zéro.
// À la première ouverture : le projet qui a le plus de tâches en attente.
;(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const GAP=4
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')

function mount(host,{onOpen}={}){
 host.classList.add('cl')
 host.innerHTML='<h2 aria-live="polite"></h2><div class="cl-chips" role="group" aria-label="Choisir un projet"></div>'
 +'<div class="cl-melt" role="img"><i class="cl-s"><i></i></i><i class="cl-s"><i></i></i><i class="cl-s"><i></i></i><b class="cl-mark"></b>'
 +['Aux IA','À toi'].map(t=>'<div class="cl-lab" aria-hidden="true"><b></b> '+t+'</div>').join('')+'</div>'
 +'<button type="button" class="cl-foot"><span></span><b></b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'
 const q=s=>host.querySelector(s),title=q('h2'),chips=q('.cl-chips'),melt=q('.cl-melt'),segs=[...host.querySelectorAll('.cl-s')],mark=q('.cl-mark'),labs=[...host.querySelectorAll('.cl-lab')],foot=q('.cl-foot')
 let list=[],cur=null,W=0,raf=0,last=0
 // ----- ressorts (réponse .55 s, sans rebond) -----
 const w0=2*Math.PI/.55,S={};for(const k of['pct','ia','toi','m','s0','s1','s2'])S[k]={x:0,v:0,t:0}
 const to=(k,v)=>{S[k].t=v;if(calm.matches){S[k].x=v;S[k].v=0}},put=(k,v)=>{S[k].x=S[k].t=v;S[k].v=0}
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
 function step(now){
  const dt=clamp((now-last)/1000,.001,.034),n=Math.ceil(dt/.004),h=dt/n;last=now;let busy=false
  for(const k in S){const s=S[k];for(let i=0;i<n;i++){s.v+=((s.t-s.x)*w0*w0-2*w0*s.v)*h;s.x+=s.v*h}
   const e=Math.max(1,Math.abs(s.t))*3e-4;if(Math.abs(s.t-s.x)<e&&Math.abs(s.v)<e*12){s.x=s.t;s.v=0}else busy=true}
  raf=0;paint();if(busy)raf=requestAnimationFrame(step)
 }
 // ----- géométrie -----
 const geom=k=>{const v=[0,1,2].map(i=>Math.max(0,S['s'+i][k])),sum=v[0]+v[1]+v[2]||1,g=v.map(a=>GAP*clamp(a/sum*30)),inner=W-g[1]-g[2];let p=0;return v.map((a,i)=>{const o={x:p+(i?g[i]:0),w:a/sum*inner};p=o.x+o.w;return o})}
 // La fraction est lue bloc par bloc : le repère se pose pile au bout de la partie faite.
 const spot=(f,G)=>{const v=[0,1,2].map(i=>Math.max(0,S['s'+i].x)),sum=v[0]+v[1]+v[2]||1;let a=0;for(let i=0;i<3;i++){const p=v[i]/sum;if(f<=a+p+1e-4)return G[i].x+(p?clamp((f-a)/p):0)*G[i].w;a+=p}return W}
 const text=(el,s)=>{if(el._s!==s){el._s=s;el.textContent=s}}
 // Chaque bloc glisse dans un cadre fixe : seul transform bouge, les coins restent ronds.
 function paint(){
  if(!cur||!W)return
  const G=geom('x'),mx=spot(clamp(S.m.x),G)
  text(title,cur.name+' est à '+Math.round(S.pct.x)+' %')
  text(labs[0].firstChild,String(Math.round(S.ia.x)));text(labs[1].firstChild,String(Math.round(S.toi.x)))
  segs.forEach((s,i)=>{const g=G[i];s.style.clipPath='inset(0 '+Math.max(0,W-g.x-g.w)+'px 0 '+g.x+'px round '+Math.min(8,g.w/2)+'px)';s.firstChild.style.transform='translateX('+(mx-W)+'px)'})
  mark.style.transform='translateX('+clamp(mx-1.5,0,W-3)+'px)'
  labs.forEach((l,i)=>l.style.transform='translateX('+(G[i+1].x+(l._dx||0))+'px)')
 }
 // Étiquettes : chacune sous son bloc ; si la place manque, « Aux IA » se décale à gauche de « À toi ».
 function fit(){const G=geom('t');let edge=W;[1,0].forEach(i=>{const l=labs[i],on=S['s'+(i+1)].t>0&&S[i?'toi':'ia'].t>0;l._dx=Math.min(0,edge-l.offsetWidth-G[i+1].x);if(on)edge=G[i+1].x+l._dx-14;l.style.opacity=on?1:0})}
 function choose(p,keep){
  cur=p;const rest=100-p.pct,n=p.ia+p.toi
  to('pct',p.pct);to('ia',p.ia);to('toi',p.toi);if(!keep)to('m',p.pct/100)
  to('s0',p.pct);to('s1',n?rest*p.ia/n:rest);to('s2',n?rest*p.toi/n:0)
  const late=!p.done&&p.left<0
  foot.children[0].textContent=p.done?'Publié':p.end||'Sans date'
  foot.children[1].textContent=p.done||p.left==null?'':late?'Retard '+-p.left+' j':p.left?p.left+' j':'Aujourd’hui'
  foot.classList.toggle('late',late);foot.setAttribute('aria-label','Ouvrir '+p.full)
  melt.setAttribute('aria-label',p.full+' : '+p.pct+' % fait, '+p.ia+' tâches pour les IA, '+p.toi+' pour toi')
  chips.querySelectorAll('button').forEach(b=>{const on=b.dataset.id===p.id;b.setAttribute('aria-pressed',on);if(on)chips.scrollTo({left:b.offsetLeft-chips.clientWidth/2+b.offsetWidth/2,behavior:calm.matches?'auto':'smooth'})})
  labs[0].firstChild.textContent=p.ia;labs[1].firstChild.textContent=p.toi;labs.forEach(l=>l.firstChild._s=null)
  if(W)fit();wake()
 }
 function size(){const w=melt.clientWidth;if(!w||w===W)return;W=w;if(cur)fit();wake()}
 new ResizeObserver(size).observe(melt)
 chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(list.find(p=>p.id===b.dataset.id))})
 foot.addEventListener('click',()=>cur&&onOpen?.(cur.id))
 // ----- glisser : la barre suit le doigt et choisit le projet le plus proche -----
 let g=null
 const near=f=>list.reduce((b,p)=>Math.abs(p.pct-f*100)<Math.abs(b.pct-f*100)?p:b,cur)
 melt.addEventListener('pointerdown',e=>{if(!e.button&&cur)g={x:e.clientX,y:e.clientY,on:false}})
 melt.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x
  if(!g.on){if(Math.abs(dx)<7||Math.abs(e.clientY-g.y)>Math.abs(dx))return;g.on=true;g.off=S.m.x*W-e.clientX;melt.setPointerCapture(e.pointerId)}
  const f=clamp((e.clientX+g.off)/W);put('m',f);const p=near(f);if(p!==cur)choose(p,true);else wake()})
 const end=()=>{if(g?.on)to('m',cur.pct/100),wake();g=null}
 melt.addEventListener('pointerup',end);melt.addEventListener('pointercancel',end)
 return{
  data(rows){list=rows;host.hidden=!rows.length;chips.innerHTML=rows.map(p=>'<button type="button" data-id="'+esc(p.id)+'" aria-pressed="false" aria-label="'+esc(p.full)+', '+p.pct+' %">'+esc(p.name)+'</button>').join('');if(rows.length)choose(rows.find(p=>p.id===cur?.id)||rows.reduce((b,p)=>p.ia+p.toi>b.ia+b.toi?p:b))},
  replay(){if(!cur)return;for(const k of['pct','ia','toi','m']){S[k].x=calm.matches?S[k].t:0;S[k].v=0}size();wake()}
 }
}
window.Coulee={mount}
})()
