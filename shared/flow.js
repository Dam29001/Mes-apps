// Flow navigation. The original controls own all navigation, permissions and dialogs.
;(()=>{
const personal=document.documentElement.dataset.space==='perso'
const app=document.currentScript.dataset.flowApp
// Embedded modules use their parent's navigation, including its access checks.
if(app)document.documentElement.dataset.flowApp=app
const embedded=app && window!==window.top
const root=new URL('../',document.currentScript.src)
const links=[
 ['','Accueil','M3 10 12 3l9 7v11h-7v-7h-4v7H3Z'],
 ['#projets','Projets','M3 20V10h6v10zm6 0V4h6v16zm6 0V8h6v12Z'],
 ['#taches','Tâches','M4 5l2 2 3-4m2 3h10M4 12l2 2 3-4m2 3h10M4 19l2 2 3-4m2 3h10'],
 ['#linge','Linge','M5 3h14v18H5Zm3 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0ZM8 6h2'],
 ['household','Maison','M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10'],
 ['carnet','Carnet','M3 11l3-6h12l3 6v7H3Zm0 0h18M6 18v2m12-2v2M6 14h2m8 0h2'],
 ['core-memory-meals/public','Recettes','M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-6 4-5 12h5'],
 ['cockpit','Idées','M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z'],
 ['olympe','Olympe','M2 12h2m16 0h2M4 8v8h3V8zm13 0v8h3V8zM7 12h10M7 6v12m10-12v12'],
 ['moi','Perso','M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0']
]
function appNav(){
 const bar=document.createElement('nav')
 bar.className='dock flow-app'
 bar.setAttribute('aria-label','Mes apps')
 for(const [path,name,d] of links.filter(([p])=>p!=='moi'&&p!=='cockpit').sort((a,b)=>{const order=['','#projets','#taches','#linge','household','carnet','olympe','core-memory-meals/public'];return order.indexOf(a[0])-order.indexOf(b[0])})){
  const a=document.createElement('a')
  a.href=new URL(path.startsWith('#')?'./'+path:path==='cockpit'?'cockpit/#idees':path?path+'/':'./',root)
  a.setAttribute('aria-label',name)
  if(app===path)a.setAttribute('aria-current','page')
  a.innerHTML='<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  bar.append(a)
 }
 const spaces=document.createElement('nav')
 spaces.className='flow-standalone-spaces'
 spaces.setAttribute('aria-label','Dashboards')
 for(const [path,name] of [['','Famille'],['moi/','Perso']]){
  const a=document.createElement('a');a.href=new URL(path,root);a.textContent=name;spaces.append(a)
 }
 document.body.prepend(spaces)
 document.body.append(bar)
 document.documentElement.classList.add('flow-standalone')
 return bar
}

if(embedded)document.documentElement.classList.add('in-dashboard')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
const FS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uDpr,uT;uniform vec3 uView,uB,uAcc,uTap;uniform float uSw,uLength;
out vec4 o;
const float TAU=6.2831853;
float sq(float x){return x*x;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float sdBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec2 bead(){return vec2(uB.x,572.-uB.y*46.);}
float shape(vec2 p){
 float bar=sdBox(p-vec2(540.,600.),vec2(uLength*.5,62.),46.);
 vec2 q=p-bead();float sx=uB.z;q.x/=sx;q.y*=mix(1.,sx,.35);
 float bd=(length(q)-46.)*min(1.,1./mix(1.,sx,.35));
 return smin(bar,bd,38.);}
vec3 bg(vec2 p){
 float ph=TAU*uT/8.;
 vec3 c=vec3(.012,.012,.018);
 vec2 u=p/1080.;
 float n=fbm(u*2.2+vec2(cos(ph),sin(ph))*.18);
 c+=vec3(.05,.06,.11)*smoothstep(.35,.85,n)*.7;
 vec2 d=p-vec2(uB.x,650.);
 c+=uAcc*exp(-dot(d*vec2(1.,1.5),d*vec2(1.,1.5))/(2.*230.*230.))*.42;
 vec2 d2=p-vec2(1080.-uB.x,430.);
 c+=uAcc.zxy*exp(-dot(d2,d2)/(2.*300.*300.))*.1;
 return c;}
void main(){
 vec2 p=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr-uView.xy)/uView.z+vec2(540.);
 float d=shape(p);float e=1.5;
 vec2 g=vec2(shape(p+vec2(e,0.))-d,shape(p+vec2(0.,e))-d)/e;
 float inM=smoothstep(.8,-.8,d);
 vec3 col=bg(p);
 col*=1.-.5*exp(-max(d,0.)/34.)*(1.-inM)*smoothstep(520.,640.,p.y+40.);
 if(inM>0.){
  float edge=exp(d/15.);
  vec2 off=-g*edge*46.;
  vec3 fr=vec3(0.);
  for(int i=0;i<4;i++){float an=float(i)*1.5708+.6;fr+=bg(p+off+vec2(cos(an),sin(an))*40.);}
  fr*=.25;
  vec3 glass=fr*.5+vec3(.03,.03,.04);
  glass+=fr*edge*.4;
  // light source living inside the glass, travelling with the active tab
  vec2 b=bead();vec2 q=p-vec2(b.x,b.y+10.);
  float l=length(q*vec2(1./uB.z,1.15));
  glass+=uAcc*(exp(-l/78.)*.5+exp(-l/26.)*.55*uB.y)+vec3(1.)*exp(-l/12.)*.12*uB.y;
  // tap ripple
  float r=length(p-vec2(uTap.x,600.));
  glass+=(uAcc*.6+.2)*exp(-sq((r-20.-uTap.y*90.)/3.))*max(0.,1.-uTap.y/.45)*.22*step(0.,uTap.y);
  // rim
  float rim=exp(-sq((d+1.3)/1.1));
  float lit=.2+.8*pow(clamp(dot(normalize(g+1e-4),normalize(vec2(-.35,-.94))),0.,1.),1.4);
  glass+=(vec3(1.)*.55+uAcc*.35)*rim*lit;
  float ang=atan(g.y,g.x);
  glass+=(.5+.5*cos(ang*2.+p.x*.006+vec3(0.,2.1,4.2)))*rim*.16;
  // one soft light sweep across the glass after each landing
  float sx=540.+uLength*(uSw-.5)+(p.y-600.)*.7;
  glass+=vec3(1.)*exp(-sq((p.x-sx)/46.))*sin(3.14159*uSw)*.06;
  glass+=vec3(1.)*.05*smoothstep(-30.,-4.,d)*clamp((600.-p.y)/62.,0.,1.);
  // small specular on the bead cap
  vec2 s=p-(b+vec2(-14.,-20.)*uB.y);
  glass+=vec3(1.)*exp(-dot(s*vec2(.6,1.4),s*vec2(.6,1.4))/60.)*.22*uB.y;
  glass+=(h21(p)-.5)*.012;
  col=mix(col,glass,inM);
 }
 col*=1.-.35*smoothstep(420.,900.,length(p-vec2(540.)));
 col=1.-exp(-col*1.25);
 col+=(h21(p+fract(uT*7.))-.5)/255.;
 o=vec4(col,1.);}`

// Composite only the glass over the dashboard, with a feathered halo.
// One clock for page entry and the glass. A new choice supersedes the previous one.
const ms=540
const ease=x=>{x=Math.min(1,Math.max(0,x));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
let entering
window.flowEnter=(el,dir=1,at=performance.now())=>{
 entering?.cancel()
 if(!el||reduce.matches||!el.animate)return
 const frames=Array.from({length:33},(_,i)=>{
  const u=ease(i/32)
  return {opacity:.32+.68*u,transform:'translate3d('+dir*26*(1-u)+'px,0,0)'}
 })
 entering=el.animate(frames,{duration:ms})
 entering.startTime=at
}
// Keep original tab controls and their listeners. The common rail mirrors their
// current state, including tabs added later and recipe shortcuts.
const mainBar=!embedded?(app?appNav():document.querySelector(personal?'nav.dashboard-nav':'nav.dock')):null
// The family dock originally omitted two destinations available in its desktop rail.
if(mainBar&&!app&&!personal){
 const views=mainBar.querySelector('.dock-views')
 const project=document.createElement('a')
 project.href='#projets';project.dataset.go='projets';project.setAttribute('aria-label','Projets')
 project.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M3 20V10h6v10zm6 0V4h6v16zm6 0V8h6v12Z"/></svg>'
 views?.children[0]?.after(project)
 const household=document.querySelector('nav.rail a[href="household/"]')
 const car=mainBar.querySelector('a[href="carnet/"]')
 if(household&&car){const link=household.cloneNode(true);link.setAttribute("aria-label","Maison");car.before(link)}
 // go() already ran, so synchronise the new Projects control on deep links.
 if(location.hash==='#projets')project.setAttribute('aria-current','page')
}
// Shared destinations remain available in the personal rail, while personal-only
// controls are kept separate and continue using their existing access checks.
if(mainBar&&personal&&!app){
 for(const [path,name,d] of links.filter(([p])=>p!=='moi'&&p!=='cockpit')){
  const a=document.createElement('a')
  a.href=new URL(path.startsWith('#')?'./'+path:path?path+'/':'./',root)
  a.setAttribute('aria-label',name==='Accueil'?'Agenda famille':name)
  a.innerHTML='<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  mainBar.append(a)
 }
}
if(mainBar)mount(mainBar)
const localSelector='nav.nav,nav[role=tablist],nav.bottomnav'
window.flowAttachTabs=(bar,doc)=>{
 if(!bar||!doc)return ()=>{}
 const group=document.createElement('div')
 group.className='flow-subtabs';group.setAttribute('role','group');group.setAttribute('aria-label','Onglets de l’application')
 bar.append(group)
 let source,observer,buttons=[],proxies=[]
 function sync(){
  if(!source)return
  proxies.forEach((p,i)=>{
   const b=buttons[i]
   p.hidden=source.hidden||b.hidden||b.disabled
   p.toggleAttribute('data-proxy-active',b.matches('[aria-current=true],[aria-current=page],[aria-selected=true],.active'))
   if(p.hasAttribute('data-proxy-active'))p.setAttribute('aria-current','page');else p.removeAttribute('aria-current')
  })
  bar.dispatchEvent(new Event('flowchange'))
 }
 function attach(){
  const nav=doc.querySelector(localSelector)
  if(nav===source)return sync()
  observer?.disconnect()
  if(source)source.removeAttribute('data-flow-proxied')
  source=nav;group.replaceChildren();buttons=[];proxies=[]
  if(!nav)return
  // Hide only the original presentation, never its controls or handlers.
  nav.setAttribute('data-flow-proxied','')
  buttons=[...nav.querySelectorAll('button')].filter(b=>b.querySelector('svg'))
  for(const b of buttons){
   const proxy=document.createElement('button');proxy.type='button';proxy.dataset.flowProxy=''
   const label=b.getAttribute('aria-label')||b.title||b.textContent.trim()
   proxy.setAttribute('aria-label',label)
   proxy.dataset.flowLabel=label
   const icon=b.querySelector('svg').cloneNode(true)
   icon.removeAttribute('style');icon.removeAttribute('width');icon.removeAttribute('height')
   icon.classList.add('i')
   // Resolve local SVG symbols in the original document before cloning.
   for(const use of icon.querySelectorAll('use')){
    const ref=use.getAttribute('href')||use.getAttribute('xlink:href')
    const symbol=ref?.startsWith('#')?doc.getElementById(ref.slice(1)):null
    if(symbol)use.replaceWith(...[...symbol.children].map(n=>n.cloneNode(true)))
   }
   proxy.append(icon)
   proxy.onclick=()=>{
    const old=buttons.findIndex(el=>el.matches('[aria-current=true],[aria-current=page],[aria-selected=true],.active'))
    const next=buttons.indexOf(b)
    b.click()
    const key=b.dataset.view||b.dataset.tab||b.id.replace(/^tb-/,'')
    const page=doc.querySelector('#content')||doc.getElementById('v-'+key)
    if(old!==next)doc.defaultView?.flowEnter?.(page,old>next?-1:1)
   }
   group.append(proxy);proxies.push(proxy)
  }
  observer=new MutationObserver(records=>{
   if(records.some(r=>r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('button')||n.querySelector('button'))))){const previous=source;source=null;previous.removeAttribute('data-flow-proxied');attach()}
   else sync()
  })
  observer.observe(nav,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current','aria-selected','class','hidden','disabled']})
  sync()
 }
 attach()
 // Recettes can replace the shortcut bar when its configuration changes.
 doc.addEventListener('flowrecipes',attach)
 return ()=>{observer?.disconnect();doc.removeEventListener('flowrecipes',attach);source?.removeAttribute('data-flow-proxied');group.remove()}
}
if(app&&!embedded)window.flowAttachTabs(mainBar,document)
// Embedded controls are mirrored by the host dashboard after iframe load.

function mount(nav,local=false){
if(!nav)return
nav.classList.add('flow-bar','flow-side')
if(local){
 nav.classList.add('flow-local')
 if(app==='household')for(const button of nav.querySelectorAll('[data-tab=jour],[data-tab=projets]'))button.hidden=true
 if(!nav.hasAttribute('aria-label'))nav.setAttribute('aria-label',app==='olympe'?'Olympe':'Carnet voiture')
}
const canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
let gl,U
function setup(){
 gl=canvas.getContext('webgl2',{antialias:false,premultipliedAlpha:false})
 if(!gl)return false
 const program=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS.replace('vec4(col,1.)','vec4(col,max(inM,.42*(1.-smoothstep(0.,23.,d))))')]]){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const a=gl.getAttribLocation(program,'a')
 gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
 U=Object.fromEntries('uRes uDpr uT uView uB uAcc uTap uSw uLength'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]))
 return true
}
const labels={
 'Dashboard perso':'Accueil','Activité IA':'IA','Tâches de code':'Code','Cockpit des projets':'Projets',
 'Idées (Cockpit)':'Idées','AI Learning':'Cours','Brainstorm':'Micro','Carnet voiture':'Carnet'
}
const theme=getComputedStyle(document.documentElement)
const hex=[theme.getPropertyValue('--d-teal'),theme.getPropertyValue('--green'),'#0a6b47'].map(v=>v.trim()).find(v=>/^#[0-9a-f]{6}$/i.test(v))
const green=hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)
let items=[]
function collect(){
 items=[...nav.querySelectorAll(local?'button':'a,button')].map(el=>{
  const svg=el.querySelector('svg')
  if(!svg)return null
  let label=el.querySelector('.flow-name')
  if(!label){
   const title=el.getAttribute('aria-label')||el.title||el.textContent.trim()
   label=document.createElement('span')
   label.className='flow-name'
   label.setAttribute('aria-hidden','true')
   label.textContent=el.dataset.flowLabel||(local?el.textContent.trim():labels[title]||title)
   el.append(label)
  }
  return {el,label,svg,paths:[...el.querySelectorAll('svg path')]}
 }).filter(Boolean)
}
collect()
function reveal(item){
 if(local||!item||!enabled)return
 const box=nav.getBoundingClientRect(),r=item.el.getBoundingClientRect()
 const dy=Math.max(0,r.bottom-box.bottom+4)||Math.min(0,r.top-box.top-4)
 if(Math.abs(dy)>1)nav.scrollBy({top:dy,behavior:reduce.matches?'instant':'smooth'})
}
nav.addEventListener('focusin',e=>reveal(items.find(item=>item.el===e.target)))
const clamp=x=>Math.max(0,Math.min(1,x))

const current=()=>items.find(it=>it.el.matches('[data-proxy-active]')&&!it.el.hidden)||items.find(it=>it.el.matches("[data-module-active]"))||items.find(it=>it.el.matches('[aria-current=page],[aria-current=true],[aria-selected=true]'))||list[0]||items[0]
let list=[],scale,from,to,start,duration,raf,enabled=false
function paint(t){
 const age=t-start,k=duration?clamp(age/duration):1,u=ease(k),s=age-duration
 const x=from.x+(to.x-from.x)*u
 const rise=!duration?1:k<1?1-.9*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.08)),.7):1+.06*Math.exp(-s*9)*Math.sin(s*22)
 const sx=1+.55*Math.sin(Math.PI*k)*(Math.abs(from.x-to.x)>210?1.25:1)
 const draw=!duration?1:k<.5?1-ease((k-.25)/.25):1-Math.pow(1-clamp((age-duration*.5)/.6),5)
 gl.uniform3f(U.uB,x,rise,sx)
 gl.uniform1f(U.uT,t%8)
 gl.uniform3fv(U.uAcc,green)
 gl.uniform3f(U.uTap,to.x,duration?age:-1,0)
 gl.uniform1f(U.uSw,duration?clamp((age-duration*.9)/.9):0)
 gl.drawArrays(gl.TRIANGLES,0,3)
 for(const it of list){
  const a=Math.pow(clamp(1-Math.abs(x-it.x)/96),1.5)*clamp(rise)
  const la=Math.pow(clamp((a-.55)/.45),1.5)
  it.svg.style.transform=(local?'translateY(':'translateX(')+((local?-72:72)*scale*a)+'px) scale('+(1+.1*a)+')'
  it.svg.style.opacity=.56+.44*clamp(a*1.3)
  it.label.style.opacity=la*.96
  it.label.style.transform=(local?'translateY(':'translateX(')+((local?1:-1)*scale*(5+10*(1-la)))+'px)'
  it.label.style.filter='blur('+(1-la)*5+'px)'
  for(const path of it.paths)path.style.strokeDashoffset=it===to?1-draw:0
 }
}
function frame(ms){
 const t=ms/1000
 raf=0
 paint(t)
 if(t<start+duration+.9)raf=requestAnimationFrame(frame)
}
function select(it){
 if(!enabled||!list.includes(it))return
 const now=performance.now()/1000
 reveal(it)
 if(it===to)return
 cancelAnimationFrame(raf)
 const dir=list.indexOf(it)>list.indexOf(to)?1:-1
 const progress=duration?ease((now-start)/duration):1
 const x=from.x+(to.x-from.x)*progress
 from={x};to=it;start=now
 duration=reduce.matches?0:ms/1000
 if(local){
  const key=it.el.dataset.view||it.el.dataset.tab||it.el.id.replace(/^tb-/,'')
  const target=app==='core-memory-meals/public'?document.querySelector('#content'):document.getElementById('v-'+key)
  window.flowEnter(target,dir,now*1000)
 }
 paint(now)
 if(duration)raf=requestAnimationFrame(frame)
}
function layout(){
 cancelAnimationFrame(raf)
 enabled=false
 nav.classList.remove('flow')
 for(const it of items){
  it.svg.style.removeProperty('transform')
  it.svg.style.removeProperty('opacity')
  for(const path of it.paths)path.style.removeProperty('stroke-dashoffset')
 }
 const side=!local
 const length=items.filter(it=>!it.el.hidden).length*46+8
 if(side){
  nav.style.setProperty('--flow-length',length+'px')
  const tabs=document.querySelector('#moduleView[open]>header')||document.querySelector('.topwrap,.flow-standalone-spaces')
  const top=tabs?tabs.getBoundingClientRect().bottom:48
  nav.style.setProperty('--flow-start',Math.round(top+8)+'px')
 }
 if(gl?.isContextLost()||(!U&&!setup())){nav.classList.add('flow-fallback');return}
 nav.classList.remove('flow-fallback')
 enabled=true
 if(!canvas.isConnected)nav.prepend(canvas)
 nav.classList.add('flow')
 list=items.filter(it=>it.el.offsetWidth)
 if(!list.length){enabled=false;return}
 nav.classList.toggle('flow-side',side)
 const box=nav.getBoundingClientRect()
 const width=side?length:box.width
 scale=side?328/808:width/808
 gl.uniform1f(U.uLength,width/scale)
 const h=228*scale,dpr=Math.min(2,devicePixelRatio)
 if(side)canvas.style.transform='translate(-50%,-50%) translateX('+(42*scale)+'px) rotate(90deg)'
 canvas.style.width=width+24+'px';canvas.style.height=h+'px'
 canvas.width=Math.round((width+24)*dpr);canvas.height=Math.round(h*dpr)
 gl.viewport(0,0,canvas.width,canvas.height)
 gl.uniform2f(U.uRes,canvas.width,canvas.height);gl.uniform1f(U.uDpr,dpr)
 gl.uniform3f(U.uView,width/2+12,h-132*scale,scale)
 const center=(side?box.top-nav.scrollTop:box.left)+width/2
 for(const it of list){
  const r=it.el.getBoundingClientRect()
  it.x=540+((side?r.top+r.height/2:r.left+r.width/2)-center)/scale
  for(const p of it.paths)p.setAttribute('pathLength',1)
 }
 from=to=current();duration=start=0
 reveal(to)
 paint(0)
}
nav.addEventListener('flowchange',()=>select(current()))
nav.addEventListener('click',e=>{
 if(local||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 const item=items.find(it=>it.el.contains(e.target))
 if(item&&!item.el.hasAttribute('data-flow-proxy')&&!item.el.hasAttribute('data-module-link')&&!item.el.hasAttribute('data-go'))select(item)
})
nav.addEventListener('keydown',e=>{
 if(enabled&&e.key===' '&&!e.repeat&&e.target.matches('a')){e.preventDefault();e.target.click()}
})
const onClose=()=>select(current())
document.addEventListener('close',onClose,true)
const observer=new MutationObserver(records=>{
 if(!local&&records.some(r=>r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('a,button')||n.querySelector('a,button'))))){
  collect()
  layout()
 }else if(records.some(r=>r.attributeName==='hidden'&&(r.target===nav||items.some(it=>it.el===r.target))))layout()
 else if(records.some(r=>r.attributeName!=='hidden'))select(current())
})
observer.observe(nav,{subtree:true,childList:!local,attributes:true,attributeFilter:['hidden','aria-current','aria-selected','data-proxy-active','data-module-active']})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();U=null;layout()})
canvas.addEventListener('webglcontextrestored',layout)
const header=document.querySelector('.topwrap,.flow-standalone-spaces')
const headerObserver=header&&window.ResizeObserver?new ResizeObserver(layout):null
headerObserver?.observe(header)
addEventListener('resize',layout)
addEventListener('pageshow',layout)
reduce.addEventListener('change',layout)
layout()
return ()=>{
 cancelAnimationFrame(raf)
 observer.disconnect()
 headerObserver?.disconnect()
 document.removeEventListener('close',onClose,true)
 removeEventListener('resize',layout)
 removeEventListener('pageshow',layout)
 reduce.removeEventListener('change',layout)
 gl?.getExtension('WEBGL_lose_context')?.loseContext()
}
}
})()
