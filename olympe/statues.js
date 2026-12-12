/* Les quatre projections sont ordonnées face, profil gauche à l'écran,
   dos et second profil. Les repères verticaux alignent les articulations. */
(() => {
  const sources = {
    metis:[["metis",40,386,16,141,187,356,570,998],["metis",401,748,14,141,186,353,567,1001],["metis",775,1130,14,143,188,360,567,1003],["metis",1160,1500,15,139,185,357,568,1001]],
    zeus:[["champions",12,422,25,136,223,427,588,1004],["champions",427,750,23,137,218,421,585,1004],["revers",10,411,25,135,225,428,588,1002],["revers",420,744,24,137,219,423,586,1002]],
    athena:[["champions",780,1156,6,174,253,416,582,1004],["champions",1166,1525,6,179,263,416,579,1004],["revers",760,1130,6,175,250,416,586,1002],["revers",1142,1527,6,177,258,412,585,1002]]
  };
  const PI=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const linear=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
  const cache=new Map();
  function readPlate(file){
    if(!cache.has(file)){
      const image=new Image();
      image.src=window.statueAssets?.[file] || "statues/"+file+".webp";
      cache.set(file,image.decode().then(()=>{
        const frame=document.createElement("canvas");
        frame.width=image.naturalWidth; frame.height=image.naturalHeight;
        const c=frame.getContext("2d");
        c.drawImage(image,0,0);
        return c.getImageData(0,0,frame.width,frame.height);
      }).catch(e=>{cache.delete(file);throw e;}));
    }
    return cache.get(file);
  }
  const rows=1024, cols=1024;
  function scan(plate, [file,left,right,...ref], target){
    const lines=[];
    const {width,data}=plate;
    for(let j=0;j<rows;j++){
      const h=linear(target[0],target[5],j/(rows-1));
      let i=0;
      while(i<4 && h>target[i+1])i++;
      const v=Math.round(linear(ref[i],ref[i+1],(h-target[i])/(target[i+1]-target[i])));
      const offset=v*width*4;
      let lo=left,hi=right;
      while(lo<right && data[offset+4*lo]<38)lo++;
      while(hi>lo && data[offset+4*hi]<38)hi--;
      if(hi-lo<5){
        if(j>0){lines.push(lines[j-1]);continue;}
        lo=(left+right)/2-4;hi=lo+8;
      }
      lines.push({offset,center:(lo+hi)/2,r:Math.max(1,(hi-lo)/2)});
    }
    const mid=(left+right)/2;
    return lines.map((line,j)=>{
      let radius=0,center=0;
      for(let i=-3;i<=3;i++){
        const t=lines[clamp(j+i,0,rows-1)],w=(4-Math.abs(i))/16;
        radius+=t.r*w;center+=t.center*w;
      }
      return {r:radius,c:center-mid,offset:line.offset,x:line.center,half:line.r,data};
    });
  }

  // Sections elliptiques ajustées aux silhouettes, plis et creux du marbre.
  async function sculpture(key,T){
    const refs=sources[key];
    const plates=await Promise.all(refs.map(r=>readPlate(r[0])));
    const views=refs.map((ref,i)=>scan(plates[i],ref,refs[0].slice(3)));
    const texture=new Uint8Array(rows*cols*4);
    const axial=new Uint8Array(texture.length),lateral=new Uint8Array(texture.length);
    const rings=[];
    const noseCenter={metis:.28,athena:.095,zeus:0}[key];
    for(let j=0;j<rows;j++){
      const t=j/(rows-1);
      const [front,left,back,right]=views.map(v=>v[j]);
      const rx=front.r*.88+back.r*.12, rz=(left.r+right.r)/2;
      const cx=front.c*.88-back.c*.12, cz=(right.c-left.c)/2;
      rings.push([rx,rz,cx,cz]);
      for(let i=0;i<cols;i++){
        const a=i/cols*2*PI, x=Math.sin(a), z=Math.cos(a);
        const primary=z>=0?front:back, other=x>=0?left:right;
        const sx=(z>=0?x:-x);
        
        const sz=x>=0?-z:z;
        const u=primary.offset+4*Math.round(primary.x+(primary.half-1)*sx);
        const v=other.offset+4*Math.round(other.x+(other.half-1)*sz);
        const torso=smooth((t-.17)/.08);
        const bias=linear(z>0 ? .80 : .65, .79, torso);
        let m=smooth((Math.abs(x)-bias)/.14);
        if(primary.data[u]<24 && Math.abs(x)>.68)m=1;
        if(other.data[v]<24)m=0;
        const k=4*(j*cols+i);
        for(let channel=0;channel<3;channel++){
          const a0=primary.data[u+channel],a1=other.data[v+channel];
          axial[k+channel]=a0;
          lateral[k+channel]=a1;
          texture[k+channel]=linear(a0,a1,m);
        }
        texture[k+3]=axial[k+3]=lateral[k+3]=255;
      }
    }
    const geometry=new T.BufferGeometry(),pos=[],uv=[],indices=[];
    const sides=162, bands=396;
    const luma=(i,j)=>texture[4*(clamp(j,0,rows-1)*cols+(i+cols)%cols)+1]/255;
    const gauss=x=>Math.exp(-x*x);
    const origin=rings[565];
    for(let j=0;j<=bands;j++){
      const t=j/bands, y=Math.round(t*(rows-1));
      const [rx,rz,cx,cz]=rings[y];
      for(let i=0;i<=sides;i++){
        const a=i*2*PI/sides, u=Math.round(i*cols/sides);
        const x=Math.sin(a),z=Math.cos(a);
        const light=luma(u,y);
        const detail=light-(luma(u-13,y)+luma(u+13,y)+luma(u,y-9)+luma(u,y+9))*.25;
        const drape=smooth((t-.18)/.10);
        const depth=(detail*5+(light-.5)*1.7)*(.32+.68*drape);
        const top=(j===0||j===bands)?0:1;
        let xx=x*(rx+depth),zz=z*(rz+depth);
        if(z>0){
          const nose={metis:.086,athena:.143,zeus:.092}[key];
          const face=gauss((t-nose)/.055);
          zz+=face*(11*gauss((x-noseCenter)/.16)*gauss((t-nose)/.024)-5);
          // Élargir le volume du front et des pommettes.
          zz+=face*7*gauss((Math.abs(x)-.45)/.30);
          const arm=gauss((x+.64)/.07)*smooth((t-.27)/.12)*(1-smooth((t-.53)/.07));
          zz-=arm*22;
          zz+=gauss((t-.412)/.038)*(gauss((x-.36)/.43)*22-11);
          if(t>.945)zz-=34*gauss(x/.24)*smooth((t-.945)/.04);
        }
        pos.push((cx-origin[2]+xx*top)*.002,(1-t)*2,(cz-origin[3]+zz*top)*.002);
        uv.push(i/sides,t);
        if(j<bands && i<sides){
          const n=j*(sides+1)+i;
          indices.push(n,n+sides+1,n+1,n+1,n+sides+1,n+sides+2);
        }
      }
    }
    geometry.setAttribute("position",new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const normals=geometry.attributes.normal;
    for(let j=0;j<=bands;j++){
      const a=j*(sides+1),b=a+sides;
      const v=new T.Vector3().fromBufferAttribute(normals,a).add(new T.Vector3().fromBufferAttribute(normals,b)).normalize();
      [a,b].forEach(n=>normals.setXYZ(n,v.x,v.y,v.z));
    }
    function marble(data){
      const map=new T.DataTexture(data,cols,rows);
      map.wrapS=T.RepeatWrapping;
      map.colorSpace=T.SRGBColorSpace;
      map.minFilter=T.LinearMipmapLinearFilter;
      map.magFilter=T.LinearFilter;
      map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true;
      return map;
    }
    // Déplacer le raccord des projections vers la partie la moins visible du maillage.
    const map=marble(axial),side=marble(lateral);
    const material=new T.MeshStandardMaterial({map,roughness:.83,metalness:.025,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.49});
    const weight={value:0};
    material.onBeforeCompile=shader=>{
      shader.uniforms.profil={value:side};
      shader.uniforms.raccord=weight;
      shader.fragmentShader="uniform sampler2D profil; uniform float raccord;\n"+shader.fragmentShader
        .replace("#include <map_fragment>", `
          float f=abs(sin(vMapUv.x*6.2831853));
          float joinLine=mix(1.11,-.14, raccord*raccord*raccord);
          float blendSide=smoothstep(joinLine-.14,joinLine+.14,f);
          vec4 stone=mix(texture2D(map,vMapUv),texture2D(profil,vMapUv),blendSide);
          diffuseColor *= stone;
        `)
        .replace("#include <emissivemap_fragment>","totalEmissiveRadiance *= stone.rgb;");
    };
    const mesh=new T.Mesh(geometry,material);
    mesh.userData.projection=weight;
    return mesh;
  }

  let engine,library;
  function three(){
    if(window.THREE)return Promise.resolve(window.THREE);
    if(!library)library=new Promise((resolve,reject)=>{
      const tag=document.createElement("script");tag.src="vendor/three.min.js";
      tag.onload=()=>resolve(window.THREE);tag.onerror=()=>{library=null;reject(Error("Three.js indisponible"));};
      document.head.appendChild(tag);
    });
    return library;
  }
  function stage(T){
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    const scene=new T.Scene(),camera=new T.OrthographicCamera();
    const base=new T.Group();
    const bronze=new T.MeshStandardMaterial({color:0xb68543,metalness:.63,roughness:.36});
    const stone=new T.MeshStandardMaterial({color:0x282725,metalness:.15,roughness:.6});
    function ring(top,bottom,y,h,material){
      const mesh=new T.Mesh(new T.CylinderGeometry(top,bottom,h,96),material);
      mesh.position.y=y;base.add(mesh);
    }
    ring(.54,.58,-.02,.04,stone);
    ring(.58,.58,-.046,.012,bronze);
    ring(.57,.60,-.08,.056,stone);
    ring(.6,.615,-.116,.018,bronze);
    ring(.62,.65,-.143,.036,stone);
    for(let j=0;j<60;j++){
      const angle=2*PI*j/60;
      const block=new T.Mesh(new T.BoxGeometry(.008,.029,.009),bronze);
      block.position.set(.587*Math.sin(angle),-.082,.587*Math.cos(angle));
      block.rotation.y=angle;base.add(block);
    }
    scene.add(base,new T.HemisphereLight(0xfff7ee,0xa59076,1.04));
    for(const [x,y,z,color,intensity] of [[-3,4,3,0xfff4e4,1.32],[2,1,-2,0xffbd61,2.7],[2,2,3,0xd2e2ff,.47]]){
      const lamp=new T.DirectionalLight(color,intensity);
      lamp.position.set(x,y,z);scene.add(lamp);
    }
    return {scene,camera,renderer,models:new Map()};
  }

  let release=()=>{};
  window.unmountStatue=()=>release();
  window.mountStatue=async(host,key)=>{
    release();
    let active=true,raf=0,resize,stop=()=>{};
    release=()=>{active=false;cancelAnimationFrame(raf);resize?.disconnect();stop();};
    const fallback=host.querySelector("img"),hint=host.parentElement.querySelector(".stance");
    try{
      const T=await three();
      if(!active)return;
      engine ||= stage(T);
      const {renderer,scene,camera,models}=engine;
      if(!models.has(key))models.set(key,sculpture(key,T).catch(err=>{models.delete(key);throw err;}));
      const model=await models.get(key);
      if(!active)return;
      const view=renderer.domElement;
      scene.add(model);
      host.append(view);fallback.hidden=true;
      const controls=host.parentElement.querySelector(".statue-controls");
      controls.hidden=false;
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
      let angle=reduced?0:-.64,zoom=0,drag=null,elevation=.065;
      function draw(){
        const ratio=host.clientWidth/Math.max(1,host.clientHeight);
        const h=linear(Math.max(2.45,1.32/ratio),Math.max(1.05,.79/ratio),zoom)/2;
        const target=linear(.92,1.54,zoom);
        Object.assign(camera,{left:-h*ratio,right:h*ratio,top:h,bottom:-h,near:.1,far:20});
        camera.position.set(0,target+6*Math.sin(elevation),6*Math.cos(elevation));
        camera.lookAt(0,target,0);camera.updateProjectionMatrix();
        model.rotation.y=angle;model.userData.projection.value=Math.abs(Math.sin(angle));
        renderer.render(scene,camera);
      }
      function fit(){
        renderer.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),false);
        draw();
      }
      function animate(to,next,duration){
        cancelAnimationFrame(raf);
        const from=angle,old=zoom,start=performance.now();
        const tick=now=>{
          if(!active)return;
          const dt=reduced?1:clamp((now-start)/duration,0,1);
          angle=linear(from,to,smooth(dt));zoom=linear(old,next,smooth(dt));draw();
          if(dt<1)raf=requestAnimationFrame(tick);
        };
        tick(start);
      }
      const turn=controls.querySelector("[data-turn]"),focus=controls.querySelector("[data-zoom]");
      turn.onclick=()=>animate(angle+PI/2,zoom,520);
      focus.onclick=()=>{
        const next=zoom>.5?0:1;
        focus.textContent=next?"En pied":"Buste";
        animate(angle,next,440);
      };
      view.onpointerdown=e=>{
        if(!e.isPrimary)return;
        cancelAnimationFrame(raf);
        view.setPointerCapture(e.pointerId);
        drag={x:e.clientX,y:e.clientY,angle,elevation};
      };
      view.onpointermove=e=>{
        if(!drag||!e.isPrimary)return;
        angle=drag.angle+(e.clientX-drag.x)*PI*2/host.clientWidth;
        elevation=clamp(drag.elevation+(e.clientY-drag.y)/host.clientHeight,-.19,.27);
        cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
      };
      view.onpointerup=view.onpointercancel=()=>{drag=null;};
      const lost=()=>{release();engine=null;fallback.hidden=false;controls.hidden=true;hint.textContent="Portrait";};
      view.addEventListener("webglcontextlost",lost);
      stop=()=>{
        view.removeEventListener("webglcontextlost",lost);scene.remove(model);view.remove();
        view.onpointerdown=view.onpointermove=view.onpointerup=view.onpointercancel=null;
      };
      fit();resize=new ResizeObserver(fit);resize.observe(host);
      hint.textContent="Glisse pour pivoter";
      animate(0,0,700);
    }catch(err){
      if(active){release();fallback.hidden=false;hint.textContent="Portrait";console.warn(err.message);}
    }
  };
})();
