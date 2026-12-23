// Barre en fusion des projets (Dashboard perso) : fait · aux IA · à toi.
// Un seul groupe de ressorts fait bouger la barre, les chiffres et le cadran ensemble ; la boucle s'arrête au repos.
// Coulee.mount(hôte, {onOpen, onPick, chips}) puis .data(projets), .pick(id) ; chips:false = le choix se fait ailleurs ; .replay() fait tout repartir de zéro.
// À la première ouverture : le projet qui a le plus de tâches en attente.
;(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const PAD=16,TOP=28,H=78,GAP=4,TW=1200,TH=160
const FS=`precision highp float;uniform vec2 r;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
void main(){vec2 p=gl_FragCoord.xy/r.y;float y=p.y,x=p.x*2.6+.55*sin(y*2.2+p.x*1.7),w=s(vec2(x*1.1,y*.7)),l=s(vec2(x*7.+w*5.,y*.9+w*2.)),f=pow(max(l,.01),1.6)*1.5,b=max(1.-y,.001);
 vec3 k=mix(vec3(.42,.09,.015),vec3(.93,.33,.05),clamp(f*.75+b*.42,0.,1.));k=mix(k,vec3(1.,.66,.2),clamp(pow(b,2.4)*.85*(.45+f*.7),0.,1.));gl_FragColor=vec4(k,1.);}`
let silk
// La matière est calculée une seule fois, puis gardée comme image.
function matter(){
 if(silk)return silk
 silk=document.createElement('canvas');silk.width=TW;silk.height=TH
 const out=silk.getContext('2d'),g=out.createLinearGradient(0,0,0,TH);g.addColorStop(0,'#9a2f0a');g.addColorStop(1,'#ffa63a');out.fillStyle=g;out.fillRect(0,0,TW,TH)
 try{
  const c=document.createElement('canvas');c.width=TW;c.height=TH;const gl=c.getContext('webgl',{antialias:false});if(!gl)return silk
  const P=gl.createProgram();for(const[t,src]of[[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(P,o)}
  gl.linkProgram(P)
  if(gl.getProgramParameter(P,gl.LINK_STATUS)){
   gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
   const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
   gl.viewport(0,0,TW,TH);gl.uniform2f(gl.getUniformLocation(P,'r'),TW,TH);gl.drawArrays(gl.TRIANGLES,0,3);out.drawImage(c,0,0)
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext()
 }catch{}
 return silk
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')

function mount(host,{onOpen,onPick,chips:showChips=true}={}){
 const N=61,line=i=>{const a=Math.PI*(1-i/(N-1)),L=i%15?14:19,c=Math.cos(a),s=Math.sin(a);return '<line x1="'+(150+118*c)+'" y1="'+(140-118*s)+'" x2="'+(150+(118+L)*c)+'" y2="'+(140-(118+L)*s)+'"/>'}
 host.classList.add('cl')
 host.innerHTML='<h2 aria-live="polite"></h2><p class="cl-sub"></p><div class="cl-chips" role="group" aria-label="Choisir un projet"></div>'
 +'<div class="cl-melt"><canvas role="img"></canvas><span class="cl-flag" aria-hidden="true"></span>'+['Fait','Aux IA','À toi'].map(t=>'<div class="cl-lab" aria-hidden="true"><b></b><small>'+t+'</small></div>').join('')+'</div>'
 +'<div class="cl-foot"><div class="cl-dial" aria-hidden="true"><svg viewBox="0 0 300 146">'+Array.from({length:N},(_,i)=>line(i)).join('')+'<circle r="11" fill="#fff"/></svg><span></span></div><div class="cl-when"><span></span><small></small><button type="button">Voir sa carte</button></div></div>'
 const q=s=>host.querySelector(s),title=q('h2'),sub=q('.cl-sub'),chips=q('.cl-chips'),melt=q('.cl-melt'),cv=q('canvas'),x=cv.getContext('2d'),flag=q('.cl-flag'),labs=[...host.querySelectorAll('.cl-lab')],ticks=[...host.querySelectorAll('line')],knob=q('circle'),big=q('.cl-dial span'),when=q('.cl-when span'),dates=q('.cl-when small')
 let list=[],cur=null,W=0,dpr=1,raf=0,last=0,lit=-1
 // ----- ressorts (réponse .55 s, sans rebond) -----
 const w0=2*Math.PI/.55,S={};for(const k of['pct','ia','toi','m','s0','s1','s2','left','span','ph'])S[k]={x:0,v:0,t:0}
 const to=(k,v)=>{S[k].t=v;if(calm.matches){S[k].x=v;S[k].v=0}},put=(k,v)=>{S[k].x=S[k].t=v;S[k].v=0}
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
 function step(now){
  const dt=clamp((now-last)/1000,.001,.034),n=Math.ceil(dt/.004),h=dt/n;last=now;let busy=false
  for(const k in S){const s=S[k];for(let i=0;i<n;i++){s.v+=((s.t-s.x)*w0*w0-2*w0*s.v)*h;s.x+=s.v*h}
   const e=Math.max(1,Math.abs(s.t))*3e-4;if(Math.abs(s.t-s.x)<e&&Math.abs(s.v)<e*12){s.x=s.t;s.v=0}else busy=true}
  raf=0;paint();if(busy)raf=requestAnimationFrame(step)
 }
 // ----- géométrie -----
 const geom=k=>{const v=[0,1,2].map(i=>Math.max(0,S['s'+i][k])),sum=v[0]+v[1]+v[2]||1,g=v.map(a=>GAP*clamp(a/sum*30)),inner=W-2*PAD-g[1]-g[2];let p=PAD;return v.map((a,i)=>{const o={x:p+(i?g[i]:0),w:a/sum*inner};p=o.x+o.w;return o})}
 const inner=()=>W-2*PAD
 // Position du repère : la fraction est lue bloc par bloc, il se pose donc pile au bout de la partie faite.
 const spot=(f,G)=>{const v=[0,1,2].map(i=>Math.max(0,S['s'+i].x)),sum=v[0]+v[1]+v[2]||1;let a=0;for(let i=0;i<3;i++){const p=v[i]/sum;if(f<=a+p+1e-4)return G[i].x+(p?clamp((f-a)/p):0)*G[i].w;a+=p}return W-PAD}
 const text=(el,s)=>{if(el._s!==s){el._s=s;el.textContent=s;return true}}
 const lin=(a,b,c,d,...st)=>{const g=x.createLinearGradient(a,b,c,d);st.forEach(([o,k])=>g.addColorStop(o,k));return g}
 const rad=(a,b,r,...st)=>{const g=x.createRadialGradient(a,b,0,a,b,r);st.forEach(([o,k])=>g.addColorStop(o,k));return g}
 function paint(){
  if(!cur||!W)return
  const G=geom('x'),mx=spot(clamp(S.m.x),G),B=TOP+H,tex=matter(),pct=Math.round(S.pct.x)
  text(title,cur.name+' est à '+pct+' %.');if(text(flag,pct+' % fait')||!flag._w)flag._w=flag.offsetWidth
  text(labs[0].firstChild,pct+' %');text(labs[1].firstChild,String(Math.round(S.ia.x)));text(labs[2].firstChild,String(Math.round(S.toi.x)))
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,126)
  x.fillStyle=rad(mx,TOP+H/2,84,[0,'rgba(255,140,60,.42)'],[.5,'rgba(230,80,20,.15)'],[1,'rgba(200,50,10,0)']);x.fillRect(mx-84,0,168,126)
  const span=TW*H/TH*1.6,room=Math.max(1,span-W),p=Math.abs(S.ph.x)%(2*room),off=span>W?(p>room?2*room-p:p):0
  G.forEach((s,i)=>{if(s.w<.6)return
   x.save();x.beginPath();x.roundRect(s.x,TOP,s.w,H,Math.min(10,s.w/2));x.clip()
   x.fillStyle=i===2?lin(s.x,TOP,s.x+s.w,B,[0,'#3d4347'],[1,'#87979e']):lin(0,TOP,0,B,[0,'#3b2a23'],[1,'#261a15']);x.fillRect(s.x,TOP,s.w,H)
   x.fillStyle=rad(mx,TOP+H/2,96,[0,'rgba(255,130,60,.55)'],[1,'rgba(255,90,20,0)']);x.fillRect(s.x,TOP,s.w,H)
   if(mx>s.x){const lw=Math.min(s.w,mx-s.x);x.beginPath();x.rect(s.x,TOP,lw,H);x.clip()
    x.drawImage(tex,-off,TOP,Math.max(span,W),H)
    x.globalCompositeOperation='multiply';x.fillStyle=lin(PAD,0,Math.max(mx,PAD+1),0,[0,'rgb(205,150,130)'],[1,'#fff']);x.fillRect(s.x,TOP,lw,H)
    x.globalCompositeOperation='lighter';x.fillStyle=rad(mx,B-8,110,[0,'rgba(255,190,90,.7)'],[.4,'rgba(255,120,30,.25)'],[1,'rgba(255,90,20,0)']);x.fillRect(s.x,TOP,lw,H)}
   x.restore()
   x.strokeStyle=lin(0,TOP,0,B,[0,'rgba(255,215,190,.55)'],[.3,'rgba(255,190,150,.14)'],[.75,'rgba(255,190,150,.12)'],[1,'rgba(255,215,180,.42)']);x.lineWidth=1;x.beginPath();x.roundRect(s.x+.5,TOP+.5,Math.max(.5,s.w-1),H-1,Math.min(9.5,s.w/2));x.stroke()})
  x.fillStyle='#fff';x.shadowColor='rgba(255,170,90,.95)';x.shadowBlur=10*dpr;x.beginPath();x.roundRect(mx-1.5,TOP-10,3,H+18,1.5);x.fill();x.shadowBlur=0
  flag.style.transform='translateX('+clamp(mx-flag._w/2,PAD-6,W-PAD+6-flag._w)+'px)'
  labs.forEach((l,i)=>l.style.transform='translateX('+(G[i].x+(l._dx||0))+'px)')
  const f=cur.left==null?0:clamp(1-S.left.x/Math.max(1,S.span.x)),k=Math.round(f*N),a=Math.PI*(1-f)
  if(k!==lit){ticks.forEach((t,i)=>t.classList.toggle('on',i<k));lit=k}
  knob.setAttribute('transform','translate('+(150+94*Math.cos(a))+' '+(140-94*Math.sin(a))+')')
  text(big,cur.left==null?'—':Math.abs(Math.round(S.left.x))+' j')
 }
 // Étiquettes : chacune sous son bloc ; si la place manque, « Aux IA » se décale à gauche de « À toi ».
 function fit(){const G=geom('t');let edge=W-PAD;[2,1].forEach(i=>{const l=labs[i],on=S['s'+i].t>0,w=l.offsetWidth;l._dx=Math.min(0,edge-w-G[i].x);if(on)edge=G[i].x+l._dx-14;l.style.opacity=on?1:0});labs[0]._dx=0;labs[0].style.opacity=labs[0].offsetWidth+PAD<=edge?1:0}
 function target(p,keep){
  const rest=100-p.pct,n=p.ia+p.toi
  to('pct',p.pct);to('ia',p.ia);to('toi',p.toi);if(!keep)to('m',p.pct/100)
  to('s0',p.pct);to('s1',n?rest*p.ia/n:rest);to('s2',n?rest*p.toi/n:0);to('left',p.left??0);to('span',p.span||1);S.ph.t+=110
 }
 function choose(p,keep){
  cur=p;target(p,keep);sub.textContent=p.next?'Prochain : '+p.next:p.state
  when.textContent=p.left==null?'Sans échéance':p.done?'Publié':p.left<0?'En retard':p.left===0?'C’est aujourd’hui':'avant l’échéance';dates.textContent=p.dates
  cv.setAttribute('aria-label',p.full+' : '+p.pct+' % fait, '+p.ia+' tâches pour les IA, '+p.toi+' pour toi')
  chips.querySelectorAll('button').forEach(b=>{const on=b.dataset.id===p.id;b.setAttribute('aria-pressed',on);if(on)chips.scrollTo({left:b.offsetLeft-chips.clientWidth/2+b.offsetWidth/2,behavior:calm.matches?'auto':'smooth'})})
  labs[0].firstChild.textContent=p.pct+' %';labs[1].firstChild.textContent=p.ia;labs[2].firstChild.textContent=p.toi;labs.forEach(l=>l.firstChild._s=null)
  if(W)fit();wake();onPick?.(p.id)
 }
 function size(){const w=melt.clientWidth;if(!w||w===W)return;W=w;dpr=Math.min(2.5,devicePixelRatio||1);cv.width=W*dpr;cv.height=126*dpr;flag._w=0;if(cur)fit();wake()}
 new ResizeObserver(size).observe(melt)
 chips.hidden=!showChips
 chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(list.find(p=>p.id===b.dataset.id))})
 q('.cl-when button').addEventListener('click',()=>cur&&onOpen?.(cur.id))
 // ----- glisser : la barre suit le doigt et choisit le projet le plus proche -----
 let g=null
 const near=f=>list.reduce((b,p)=>Math.abs(p.pct-f*100)<Math.abs(b.pct-f*100)?p:b,cur)
 melt.addEventListener('pointerdown',e=>{if(!e.button&&cur)g={x:e.clientX,y:e.clientY,on:false}})
 melt.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x
  if(!g.on){if(Math.abs(dx)<7||Math.abs(e.clientY-g.y)>Math.abs(dx))return;g.on=true;g.off=PAD+S.m.x*inner()-e.clientX;melt.setPointerCapture(e.pointerId)}
  const f=clamp((e.clientX+g.off-PAD)/inner());put('m',f);const p=near(f);if(p!==cur)choose(p,true);else wake()})
 const end=()=>{if(g?.on)to('m',cur.pct/100),wake();g=null}
 melt.addEventListener('pointerup',end);melt.addEventListener('pointercancel',end)
 return{
  data(rows){list=rows;host.hidden=!rows.length;chips.innerHTML=rows.map(p=>'<button type="button" data-id="'+esc(p.id)+'" aria-pressed="false" aria-label="'+esc(p.full)+', '+p.pct+' %">'+p.pct+' %<small>'+esc(p.name)+'</small></button>').join('');if(rows.length)choose(rows.find(p=>p.id===cur?.id)||rows.reduce((b,p)=>p.ia+p.toi>b.ia+b.toi?p:b))},
  pick(id){const p=list.find(p=>p.id===id);if(p&&p!==cur)choose(p)},
  replay(){if(!cur)return;for(const k of['pct','ia','toi','m','left']){S[k].x=calm.matches?S[k].t:0;S[k].v=0}S.ph.t+=300;size();wake()}
 }
}
window.Coulee={mount}
})()
