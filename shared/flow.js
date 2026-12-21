// Flow navigation. The original controls own all navigation, permissions and dialogs.
;(()=>{
const personal=document.documentElement.dataset.space==='perso'
const app=document.currentScript.dataset.flowApp
// Embedded modules use their parent's navigation, including its access checks.
const embedded=app && window!==window.top
const root=new URL('../',document.currentScript.src)
const links=[
 ['','Famille','M3 10 12 3l9 7v11h-7v-7h-4v7H3Z'],
 ['household','Maison','M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10'],
 ['carnet','Carnet','M3 11l3-6h12l3 6v7H3Zm0 0h18M6 18v2m12-2v2M6 14h2m8 0h2'],
 ['core-memory-meals/public','Recettes','M4 3v6q3 4 6 0V3M7 3v18M19 21V3q-6 4-5 12h5'],
 ['cockpit','Projets','M3 20V10h6v10zm6 0V4h6v16zm6 0V8h6v12Z'],
 ['moi','Perso','M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0']
]
function appNav(){
 const bar=document.createElement('nav')
 bar.className='dock flow-app'
 bar.setAttribute('aria-label','Mes apps')
 for(const [path,name,d] of links){
  const a=document.createElement('a')
  a.href=new URL(path?path+'/':'./',root)
  a.setAttribute('aria-label',name)
  if(app===path)a.setAttribute('aria-current','page')
  a.innerHTML='<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
  bar.append(a)
 }
 document.body.append(bar)
 document.documentElement.classList.add('flow-standalone')
 return bar
}

const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
const FS = `#version 300 es
precision highp float;
uniform vec2 uRes;uniform float uDpr,uT;uniform vec3 uView,uB,uAcc,uTap;uniform float uSw;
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
 float bar=sdBox(p-vec2(540.,600.),vec2(404.,62.),46.);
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
  float sx=136.+808.*uSw+(p.y-600.)*.7;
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
if(!embedded)mount(app?appNav():document.querySelector(personal?'nav.dashboard-nav':'nav.dock'))
if(app==='carnet')mount(document.querySelector('nav.nav'),true)

function mount(nav,local=false){
if(!nav)return
nav.classList.add('flow-bar')
if(local){
 nav.classList.add('flow-car')
 nav.setAttribute('aria-label','Carnet voiture')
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
 U=Object.fromEntries('uRes uDpr uT uView uB uAcc uTap uSw'.split(' ').map(k=>[k,gl.getUniformLocation(program,k)]))
 return true
}
const names=local?[...nav.querySelectorAll('button[data-view]')].map(b=>b.textContent.trim()):app?links.map(link=>link[1]):personal?['Accueil','IA','Code','Projets','Idées','Cours','Micro']:['Accueil','Tâches','Linge','Carnet','Olympe','Recettes','Micro']
const theme=getComputedStyle(document.documentElement)
const hex=[theme.getPropertyValue('--d-teal'),theme.getPropertyValue('--green'),'#0a6b47'].map(v=>v.trim()).find(v=>/^#[0-9a-f]{6}$/i.test(v))
const green=hex.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255)
const items=[...nav.querySelectorAll(local?'button[data-view]':'a,button')].map((el,i)=>{
 const label=document.createElement('span')
 label.className='flow-name';label.setAttribute('aria-hidden','true');label.textContent=names[i]
 el.append(label)
 return {el,label,svg:el.querySelector('svg'),paths:[...el.querySelectorAll('svg path')]}
})
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>(x=clamp(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2)
const current=()=>items.find(it=>it.el.matches("[data-module-active]"))||items.find(it=>it.el.matches('[aria-current=page],[aria-current=true]'))||items[0]
let list=[],scale,from,to,start,duration,queued,raf,enabled=false
function paint(t){
 const age=t-start,k=duration?clamp(age/duration):1,u=ease(k),s=age-duration
 const x=from.x+(to.x-from.x)*u
 const rise=!duration?1:k<1?1-.9*Math.pow(Math.sin(Math.PI*Math.min(1,k*1.08)),.7):1+.06*Math.exp(-s*9)*Math.sin(s*22)
 const sx=1+.55*Math.sin(Math.PI*k)*(Math.abs(list.indexOf(from)-list.indexOf(to))>1?1.25:1)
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
  it.svg.style.transform='translateY('+(-72*scale*a)+'px) scale('+(1+.1*a)+')'
  it.svg.style.opacity=.56+.44*clamp(a*1.3)
  it.label.style.opacity=la*.96
  it.label.style.transform='translateY('+(scale*(5+10*(1-la)))+'px)'
  it.label.style.filter='blur('+(1-la)*5+'px)'
  for(const path of it.paths)path.style.strokeDashoffset=it===to?1-draw:0
 }
}
function frame(ms){
 const t=ms/1000
 raf=0
 if(t>=start+duration&&queued){const dest=queued;queued=null;if(dest!==to)return select(dest)}
 paint(t)
 if(t<start+duration+.9)raf=requestAnimationFrame(frame)
}
function select(it){
 if(!enabled||!list.includes(it))return
 const now=performance.now()/1000
 if(duration&&now<start+duration){queued=it;return}
 queued=null
 if(it===to)return
 cancelAnimationFrame(raf)
 from=to;to=it;start=now
 const n=Math.abs(list.indexOf(from)-list.indexOf(to))
 duration=reduce.matches?0:n===1 ? .7 : n<4 ? .9 : 1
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
 if(gl?.isContextLost()||(!U&&!setup()))return
 enabled=true
 if(!canvas.isConnected)nav.prepend(canvas)
 nav.classList.add('flow')
 list=items.filter(it=>it.el.offsetWidth)
 const width=nav.getBoundingClientRect().width
 scale=width/808
 const h=228*scale,dpr=Math.min(2,devicePixelRatio)
 canvas.style.width=width+24+'px';canvas.style.height=h+'px'
 canvas.width=Math.round((width+24)*dpr);canvas.height=Math.round(h*dpr)
 gl.viewport(0,0,canvas.width,canvas.height)
 gl.uniform2f(U.uRes,canvas.width,canvas.height);gl.uniform1f(U.uDpr,dpr)
 gl.uniform3f(U.uView,width/2+12,h-132*scale,scale)
 const center=nav.getBoundingClientRect().left+width/2
 for(const it of list){
  const r=it.el.getBoundingClientRect()
  it.x=540+(r.left+r.width/2-center)/scale
  for(const p of it.paths)p.setAttribute('pathLength',1)
 }
 queued=null;from=to=current();duration=start=0
 paint(0)
}
nav.addEventListener('flowchange',()=>select(current()))
nav.addEventListener('click',e=>select(items.find(it=>it.el.contains(e.target))))
nav.addEventListener('keydown',e=>{
 if(enabled&&e.key===' '&&!e.repeat&&e.target.matches('a')){e.preventDefault();e.target.click()}
})
document.addEventListener('close',()=>select(current()),true)
new MutationObserver(records=>{
 if(records.some(r=>r.attributeName==='hidden'&&items.some(it=>it.el===r.target)))layout()
 else if(records.some(r=>r.attributeName==='aria-current'))select(current())
}).observe(nav,{subtree:true,attributes:true,attributeFilter:['hidden','aria-current']})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();U=null;layout()})
canvas.addEventListener('webglcontextrestored',layout)
addEventListener('resize',layout)
addEventListener('pageshow',layout)
reduce.addEventListener('change',layout)
layout()
}
})()
