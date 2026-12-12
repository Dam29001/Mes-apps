/* Médaillon d'Olympe. Un seul contexte WebGL, réutilisé entre les portraits.
   Le maillage du bas-relief est dérivé des valeurs du portrait en niveaux de gris. */
(() => {
  "use strict";
  const TAU = 2*Math.PI;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  let renderer = null;
  function plate(image, name) {
    const map = document.createElement("canvas");
    map.width=1024; map.height=512;
    const c=map.getContext("2d");
    c.fillStyle="black"; c.fillRect(0,0,1024,512);
    c.drawImage(image,8,22,496,496);
    c.translate(768,256);
    c.fillStyle="white"; c.strokeStyle="white";
    c.textAlign="center";
    c.font="168px Georgia,serif"; c.fillText("Ω",0,12);
    c.font="40px Georgia,serif"; c.fillText(name.toLocaleUpperCase("fr"),0,76,270);
    c.font="24px Georgia,serif"; c.fillText("O L Y M P E",0,-150);
    // Branches de laurier gravées au revers.
    for(const side of [-1,1]){
      c.save(); c.scale(side,1); c.lineWidth=3;
      c.beginPath(); c.arc(0,0,186,-.82,1.70); c.stroke();
      for(let j=0;j<13;j++){
        const a=1.5-j*.18;
        c.save(); c.translate(186*Math.cos(a),186*Math.sin(a)); c.rotate(a);
        for(const dir of [-1,1]){
          c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(dir*22,-6,dir*27,-36);
          c.quadraticCurveTo(dir*4,-26,0,0); c.fill();
        }
        c.restore();
      }
      c.restore();
    }
    return map;
  }

  function createRenderer(gl){
    const program = gl.createProgram();
    const compile=(type,code)=>{
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code); gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader); gl.deleteShader(shader);
    };
    compile(gl.VERTEX_SHADER,`
      attribute vec3 pos, normal;
      attribute vec2 uv;
      attribute float surface;
      uniform vec2 turn;
      varying vec3 N, eye;
      varying vec2 tex;
      varying float material;
      vec3 rotate(vec3 p) {
        vec2 a = sin(turn), b = cos(turn);
        vec3 q = vec3(p.x*b.x+p.z*a.x,p.y,-p.x*a.x+p.z*b.x);
        return vec3(q.x,q.y*b.y-q.z*a.y,q.y*a.y+q.z*b.y);
      }
      void main(){
        vec3 p=rotate(pos);
        N=rotate(normal); eye=vec3(0.,0.,5.)-p;
        tex=uv; material=surface;
        gl_Position=vec4(4.55*p.xy,-p.z,5.-p.z);
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec3 N,eye;
      varying vec2 tex;
      varying float material;
      uniform sampler2D plates;
      void main(){
        vec3 n=normalize(N), v=normalize(eye);
        vec3 light=normalize(vec3(-.52,.74,.72));
        vec3 reflected=reflect(-v,n);
        float diffuse=max(dot(n,light),0.);
        float strip=pow(max(0.,1.-abs(reflected.x+.34*reflected.y+.28)),6.);
        float kick=pow(max(dot(reflected,normalize(vec3(.8,.35,.32))),0.),12.);
        float rim=pow(1.-abs(dot(n,v)),3.);
        vec3 col;
        if(material<1.5){
          float value=texture2D(plates,tex).r;
          float field=0.09+0.05*diffuse+0.05*strip;
          vec3 base=vec3(1.,.84,.57)*field;
          if(material<.5){
            vec3 marble=vec3(1.,.93,.8)*(value*(.59+.69*diffuse)+.085);
            col=mix(base,marble,smoothstep(.04,.14,value));
            col+=vec3(1.,.84,.49)*(.09*strip+.34*kick+.14*rim)*value;
          }else{
            col=mix(base,vec3(1.,.76,.38)*(.62+.46*diffuse+.34*strip),value);
          }
        }else{
          float shine=.34+.43*diffuse+.47*strip+.35*kick+.2*rim;
          if(material>2.5)shine*=.45;
          col=vec3(1.,.758,.397)*shine+vec3(1.,.93,.74)*pow(strip,3.)*.38;
        }
        gl_FragColor=vec4(col,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const turn=gl.getUniformLocation(program,"turn");
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.enable(gl.DEPTH_TEST);
    for(const [name,size,offset] of [["pos",3,0],["normal",3,3],["uv",2,6],["surface",1,8]]){
      const i=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,offset*4);
    }
    let count=0;
    function setup(map){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,map);
      gl.generateMipmap(gl.TEXTURE_2D);
      const pixels=map.getContext("2d").getImageData(0,0,1024,512).data;
      const sample=(x,y,side)=>{
        const u=Math.round(255.5*(1+side*x/.87))+(side===1?0:512);
        const v=Math.round(255.5*(1-y/.87));
        return pixels[4*(1024*v+u)]/255;
      };
      const vertices=[], triangles=[];
      // Anneaux indexés de la face, du listel biseauté et de la tranche cannelée.
      const steps=288;
      function ring(point,join=true){
        const start=vertices.length/9;
        for(let j=0;j<steps;j++){
          const angle=TAU*j/steps;
          point(Math.cos(angle),Math.sin(angle),j);
          if(join){
            const a=start+j,b=start+(j+1)%steps;
            triangles.push(a-steps,b-steps,a,a,b-steps,b);
          }
        }
      }
      for(const side of [1,-1]){
        const height=(x,y)=>{
          const r=Math.hypot(x,y);
          if(r>=.858)return 0;
          const shade=sample(x,y,side);
          if(side<0)return .009*shade;
          const smooth=(shade*4+sample(x+.01,y,side)+sample(x-.01,y,side)+sample(x,y+.01,side)+sample(x,y-.01,side))/8;
          return Math.min(1,(.858-r)*18)*Math.min(1,smooth*9)*(.068*(1-r)+.045*smooth);
        };
        const bands=side===1?118:42;
        for(let i=0;i<=bands;i++){
          const r=i*.86/bands;
          ring((u,v)=>{
            const x=r*u,y=r*v,d=.01;
            const nx=(height(x-d,y)-height(x+d,y))/(2*d);
            const ny=(height(x,y-d)-height(x,y+d))/(2*d);
            vertices.push(x,y,side*(.064+height(x,y)),nx,ny,side,
              (side === 1 ? .25 : .75)+side*x/(4*.87),.5-y/(2*.87),side===1?0:1);
          },i>0);
        }
        const profile=[[.86,.064],[.868,.091],[.88,.09],[.89,.066],[.902,.066],[.906,.078],[.952,.078],[.961,.092],[.98,.092],[1,.066]];
        for(let i=1;i<profile.length;i++){
          const [a,h]=profile[i-1], [b,k]=profile[i];
          for(const [r,z] of [profile[i-1],profile[i]]){
            ring((u,v,j)=>{
              const cut=i===6 && j%2===0;
              vertices.push(r*u,r*v,side*(z-(cut ? .008 : 0)),u*(h-k),v*(h-k),side*(b-a),0,0,i===4?3:2);
            },r===b);
          }
        }
      }
      for(const z of [-.066,.066]){
        ring((u,v,j)=>{
          const r=j%2 ? .99 : 1, tilt=j%2 ? -.65 : .65;
          vertices.push(u*r,v*r,z,u+v*tilt,v-u*tilt,0,0,0,2);
        },z>0);
      }
      if(vertices.length/9>65535)throw Error("Maillage trop dense");
      count=triangles.length;
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
    }
    return {setup,draw(yaw,pitch){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(turn,yaw,pitch);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    }};
  }

  window.mountMedallion=async (dialog,name)=>{
    const studio=dialog.querySelector(".studio"), image=studio.querySelector("img"), flip=dialog.querySelector(".turn");
    if(!image)return;
    image.loading="eager";
    try{
      await image.decode();
      if(!studio.isConnected || !dialog.open)return;
      const gl=canvas.getContext("webgl",{alpha:true,antialias:true,preserveDrawingBuffer:true});
      if(!gl || gl.isContextLost())return;
      canvas.width=canvas.height=Math.min(800,Math.round(studio.clientWidth*devicePixelRatio));
      if(!renderer)renderer=createRenderer(gl);
      renderer.setup(plate(image,name));
    }catch(error){console.warn("Portrait statique",error.message);return;}
    const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yaw=0,pitch=0,frame=0,drag=null;
    const draw=(x,y)=>{
      yaw=x; pitch=y;
      renderer.draw(x,y);
    };
    function animate(x,y,duration){
      cancelAnimationFrame(frame);
      if(reduce)return draw(x,y);
      const fromX=yaw,fromY=pitch,t0=performance.now();
      function tick(now){
        if(!dialog.open || !studio.isConnected)return;
        const t=Math.min(1,Math.max(0,(now-t0)/duration));
        const a=t*t*(3-2*t);
        draw(fromX+(x-fromX)*a,fromY+(y-fromY)*a);
        if(t<1)frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }
    studio.append(canvas); image.hidden=true; flip.hidden=false;
    draw(reduce?0:-.86,reduce?0:.16);
    animate(0,0,600);
    const turn=()=>animate((Math.round(yaw/Math.PI)+1)*Math.PI,0,780);
    flip.onclick=turn;
    studio.onpointerdown=e=>{
      if(!e.isPrimary)return;
      cancelAnimationFrame(frame);
      drag={x:e.clientX,y:e.clientY,yaw,pitch};
      studio.setPointerCapture(e.pointerId);
    };
    studio.onpointermove=e=>{
      if(!drag || !e.isPrimary)return;
      draw(drag.yaw+(e.clientX-drag.x)*4/studio.clientWidth,
        Math.max(-.9,Math.min(.9,drag.pitch+(e.clientY-drag.y)*3/studio.clientHeight)));
    };
    studio.onpointerup=studio.onpointercancel=e=>{
      if(!drag || !e.isPrimary)return;
      if(e.type==="pointerup" && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)turn();
      else animate(Math.round(yaw/Math.PI)*Math.PI,0,360);
      drag=null;
    };
    canvas.onwebglcontextlost=e=>{
      e.preventDefault();cancelAnimationFrame(frame);renderer=null;
      image.hidden=false;flip.hidden=true;canvas.remove();
    };
    dialog.addEventListener("close",()=>{
      cancelAnimationFrame(frame);canvas.onwebglcontextlost=null;canvas.remove();
    },{once:true});
  };
})();
