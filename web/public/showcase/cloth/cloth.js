(() => {
  'use strict';
  const canvas = document.querySelector('canvas');
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true, premultipliedAlpha:false});
  if (!gl) {
    const error = document.querySelector('.error');
    error.hidden = false;
    error.textContent = 'Enable hardware acceleration to run this fabric study.';
    return;
  }
  const cols = 37, rows = 43, length = 1.12;
  const particles = [], seams = [], faces = [], stays = [], edgeIndex = new Map();
  const positions = new Float32Array(cols * rows * 3);
  const normals = new Float32Array(positions.length);
  const windForce = new Float32Array(positions.length);
  const stepSeconds = 1 / 60;
  let airSetting = 1;
  const uv = new Float32Array(cols * rows * 2);
  const elements = new Uint16Array((rows-1)*(cols-1)*6);
  const styles = {
    Silk:{base:'#a23224',ink:'#f5d6a1',drag:.988,density:.13,gloss:1.0,alpha:1},
    Linen:{base:'#d4be8c',ink:'#373729',drag:.978,density:.29,gloss:.18,alpha:1},
    Gauze:{base:'#325961',ink:'#e9e1b6',drag:.981,density:.065,gloss:.37,alpha:.77}
  };
  let fabric=styles.Silk, mode='grab', held=null, trail=null, activePointer=null;
  let width=0,height=0,scale=1,cx=0,top=0,t=0;
  const grabBtn=document.querySelector('#grab'),cutBtn=document.querySelector('#cut');
  const hint=document.querySelector('#hint'),status=document.querySelector('#status');
  const pins=[0,cols-1].map(() => {
    const pin=document.createElement('div');
    pin.style.cssText='position:absolute;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#ffe0a1 2%,#b1874b 34%,#544633 69%);box-shadow:1px 2px 3px #42342066;pointer-events:none';
    document.querySelector('.stage').append(pin); return pin;
  });
  const edgeKey=(a,b)=>Math.min(a,b)*cols*rows+Math.max(a,b);
  function seam(a,b,rest) {
    const s={a,b,rest,on:true};
    seams.push(s);edgeIndex.set(edgeKey(a,b),s);return s;
  }
  function face(a,b,c) {
    faces.push({a,b,c,edges:[edgeIndex.get(edgeKey(a,b)),edgeIndex.get(edgeKey(a,c)),edgeIndex.get(edgeKey(b,c))]});
  }
  const dx=1/(cols-1),dy=length/(rows-1);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const k=j*cols+i;
    uv[k*2]=i/(cols-1);uv[k*2+1]=j/(rows-1);
    particles.push({fixed:j===0&&(i===0||i===cols-1)});
    if(i)seam(k-1,k,dx);
    if(j)seam(k-cols,k,dy);
    if(i&&j) {
      seam(k-cols-1,k,Math.hypot(dx,dy));
      face(k-cols-1,k-cols,k); face(k-cols-1,k,k-1);
    }
  }
  // Stretch resistance along the grain. A scissor stroke releases every stay
  // whose thread was cut, so a detached fragment has no invisible anchors.
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
    const k=row*cols+col;
    for(const [stride,room,spacing] of [[1,col,dx],[cols,row,dy]]) {
      if(room<4)continue;
      const path=Array.from({length:4},(_,j)=>edgeIndex.get(edgeKey(k-j*stride,k-(j+1)*stride)));
      stays.push({a:k-4*stride,b:k,rest:4*spacing,path});
    }
  }
  function reset(){
    for(let k=0;k<particles.length;k++) {
      const u=uv[k*2],v=uv[k*2+1],p=particles[k];
      p.x=p.px=(u-.5)*.84;
      p.y=p.py=v*length+.105*Math.sin(u*Math.PI);
      p.z=p.pz=.042*Math.sin(u*7*Math.PI+v*1.75)*Math.sin(Math.PI*u)+v*.028*Math.cos(u*8);
    }
    for(const s of seams)s.on=true;
    held=trail=null;activePointer=null;
    canvas.dataset.cutEdges='0';canvas.dataset.held='false';
  }

  function art(style){
    const tex=document.createElement('canvas');tex.width=2048;tex.height=2048;
    const c=tex.getContext('2d');c.scale(2,2);
    c.fillStyle=style.base;c.fillRect(0,0,1024,1024);
    c.strokeStyle=c.fillStyle=style.ink;
    for(const [inset,lw] of [[34,2],[44,7],[60,2],[88,1]]) {
      c.lineWidth=lw;c.strokeRect(inset,inset,1024-2*inset,1024-2*inset);
    }
    // Alternating diamonds in each selvedge are printed into the moving warp.
    for(let side=0;side<4;side++){
      c.save();c.translate(512,512);c.rotate(side*Math.PI/2);
      for(let x=-427;x<435;x+=18){
        c.beginPath();c.moveTo(x,-438);c.lineTo(x+5,-445);c.lineTo(x+10,-438);c.lineTo(x+5,-431);c.fill();
      }c.restore();
    }
    c.translate(512,493);
    function shape(d,fill){c.fillStyle=fill;c.fill(new Path2D(d));}
    c.strokeStyle=style.ink;c.lineWidth=2.4;
    c.beginPath();c.arc(0,-15,212,0,Math.PI*2);c.stroke();
    for(let i=0;i<64;i++){
      const a=i*Math.PI/32;const rad=i%8===0?246:i%4===0?233:221;
      c.beginPath();c.moveTo(215*Math.sin(a),-15+215*Math.cos(a));
      c.lineTo(rad*Math.sin(a),-15+rad*Math.cos(a));c.stroke();
    }
    // A hood cut from a single piece of fabric, the lining showing at its fold.
    shape('M -169 172 Q -105 63 -88 -57 Q -77 -124 -16 -186 Q 57 -170 90 -92 Q 108 -24 107 35 Q 110 109 172 174 Q 98 182 44 162 Q -3 219 -70 166 Q -113 192 -169 172 Z',style.ink);
    shape('M -64 -47 Q -45 -110 -10 -144 Q 41 -126 68 -49 Q 34 -80 -2 -60 Q -45 -33 -59 31 Q -70 12 -64 -47 Z',style.base);
    shape('M -14 -64 Q 8 -88 44 -70 Q 34 -27 3 -13 Q -10 -23 -14 -64 Z',style.base);
    shape('M -76 147 Q -48 95 -47 54 Q -43 112 -62 156 Z M 82 140 Q 48 95 42 50 Q 40 110 68 147 Z',style.base);
    c.fillStyle=style.ink;c.textAlign='center';c.font='italic 64px Baskerville, Georgia, serif';
    c.fillText('calmmage',0,360);
    c.font='20px Georgia'; c.fillText('✦',0,-310);
    return tex;
  }
  const vertex=`
    attribute vec3 pos,norm;attribute vec2 texCoord;
    uniform vec2 viewport,origin;uniform float size;
    varying vec3 n;varying vec2 uv;
    void main(){
      vec2 point=origin+size*vec2(pos.x+.19*pos.z,pos.y-.22*pos.z);
      gl_Position=vec4(point/viewport*vec2(2.,-2.)+vec2(-1.,1.),-pos.z*.4,1.);
      n=norm;uv=texCoord;
    }`;
  const frag=`
    precision highp float;
    varying vec3 n;varying vec2 uv;uniform sampler2D stamp;
    uniform float gloss,opacity,threadDetail;
    void main(){
      vec3 normal=normalize(n);
      if(normal.z<0.)normal=-normal;
      float diffuse=max(0.,dot(normal,normalize(vec3(-.48,-.33,.80))));
      float shine=pow(max(0.,dot(normal,normalize(vec3(-.46,-.26,.90)))),18.)*gloss;
      // Warp and weft alternate over and under. Mip-aware strength
      // keeps the fine twill from shimmering on smaller displays.
      vec2 yarn=uv*vec2(660.,720.);
      float warp=sin(yarn.x*6.283),weft=sin(yarn.y*6.283);
      float twill=sin((yarn.x-yarn.y)*2.094);
      float pile=mix(warp,weft,smoothstep(-.4,.4,twill));
      float bias=sin(uv.y*210.+uv.x*30.)*.006;
      vec3 silkLight=vec3(.99,.79,.63)*pow(clamp(1.-abs(dot(normal,normalize(vec3(.78,-.03,.62)))),0.,1.),6.)*.12*gloss;
      vec3 color=texture2D(stamp,uv).rgb*(.49+.58*diffuse+.037*threadDetail*pile+bias)+vec3(.23,.17,.11)*shine+silkLight;
      gl_FragColor=vec4(color,opacity);
    }`;
  function shader(type,source){
    const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  const prog=gl.createProgram();
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const uniforms={};
  for(const key of ['viewport','origin','size','threadDetail','gloss','opacity'])uniforms[key]=gl.getUniformLocation(prog,key);
  function buffer(name,size,data){
    const b=gl.createBuffer(),loc=gl.getAttribLocation(prog,name);
    gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);return b;
  }
  const positionBuffer=buffer('pos',3,positions),normalBuffer=buffer('norm',3,normals);
  buffer('texCoord',2,uv);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  function upload(){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art(fabric));gl.generateMipmap(gl.TEXTURE_2D);
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    const dpr=Math.min(devicePixelRatio,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)/Math.max(width,height));
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    gl.viewport(0,0,canvas.width,canvas.height);
    top=width<680?Math.min(106,height*.17):height*.105;
    scale=Math.min((width-36)/1.0,(height-top-106)/1.40);
    const storm = Math.abs(airSetting) === 2;
    if (storm) scale=Math.min(scale,(width-40)/2.75);
    cx=width*(width<680||storm?.5:.55);
    for(let i=0;i<2;i++){
      pins[i].style.left=(cx+(i-.5)*.84*scale-4.5)+'px';
      pins[i].style.top=(top-4.5)+'px';
    }
  }
  // Triangle pressure is proportional to exposed area and signed relative
  // airspeed squared. All movement, including gust travel and release, goes
  // through particle inertia and the same rest-length constraints as a grab.
  function loadWind() {
    windForce.fill(0);
    const speed = Math.sign(airSetting) * (Math.abs(airSetting) === 2 ? 2.5 : .7);
    for (const face of faces) {
      if (!face.edges[0].on || !face.edges[1].on || !face.edges[2].on) continue;
      const a = particles[face.a], b = particles[face.b], c = particles[face.c];
      const ux=b.x-a.x, uy=b.y-a.y, uz=b.z-a.z;
      const vx=c.x-a.x, vy=c.y-a.y, vz=c.z-a.z;
      const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
      const twiceArea=Math.hypot(nx,ny,nz);
      if (twiceArea < 1e-8) continue;
      const crosswind = t*2.3 - a.x*Math.sign(speed)*2.7 + a.y*.8;
      const gust = .85 + .24*Math.sin(crosswind) + .12*Math.sin(2.2*crosswind+1);
      const wx=speed*gust - ((a.x-a.px)+(b.x-b.px)+(c.x-c.px))/(3*stepSeconds);
      const wy=-Math.abs(speed)*.08*gust - ((a.y-a.py)+(b.y-b.py)+(c.y-c.py))/(3*stepSeconds);
      const wz=speed*(.38+.34*Math.sin(crosswind)) - ((a.z-a.pz)+(b.z-b.pz)+(c.z-c.pz))/(3*stepSeconds);
      const normalSpeed=Math.max(-9,Math.min(9,(wx*nx+wy*ny+wz*nz)/twiceArea));
      const pressure=.5*1.2*.95*normalSpeed*Math.abs(normalSpeed)/6;
      const skin=.5*1.2*.018*twiceArea*Math.min(9,Math.hypot(wx,wy,wz))/6;
      const fx=nx*pressure+wx*skin, fy=ny*pressure+wy*skin, fz=nz*pressure+wz*skin;
      for (const k of [face.a,face.b,face.c]) {
        windForce[k*3]+=fx;windForce[k*3+1]+=fy;windForce[k*3+2]+=fz;
      }
    }
  }
  function step(){
    t+=stepSeconds;
    loadWind();
    const response=stepSeconds*stepSeconds/(fabric.density*dx*dy);
    for(let k=0;k<particles.length;k++){
      const p=particles[k];if(p.fixed)continue;
      const x=p.x,y=p.y,z=p.z;
      p.x+=(x-p.px)*fabric.drag+windForce[k*3]*response;
      p.y+=(y-p.py)*fabric.drag+.00063+windForce[k*3+1]*response;
      p.z+=(z-p.pz)*fabric.drag+windForce[k*3+2]*response;
      p.px=x;p.py=y;p.pz=z;
      if(p.y>2.2){p.y=2.2;p.py=2.2;}
    }
    for(let it=0;it<6;it++){
      // Alternate sweep direction to keep the two pinned edges equally taut.
      for(let j=0;j<seams.length;j++){
        const s=seams[it%2?seams.length-1-j:j];if(!s.on)continue;
        const a=particles[s.a],b=particles[s.b],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
        const len=Math.hypot(x,y,z)||1,err=(len-s.rest)/len;
        const aw=a.fixed?0:b.fixed?1:.5,bw=b.fixed?0:a.fixed?1:.5;
        a.x+=x*err*aw;a.y+=y*err*aw;a.z+=z*err*aw;
        b.x-=x*err*bw;b.y-=y*err*bw;b.z-=z*err*bw;
      }
      if(it%2===0)for(const s of stays){
        if(s.path.some(edge=>!edge.on))continue;
        const a=particles[s.a],b=particles[s.b],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
        const len=Math.hypot(x,y,z);
        if(len<=s.rest)continue;
        const err=.72*(len-s.rest)/len;
        const aw=a.fixed?0:b.fixed?1:.5,bw=b.fixed?0:a.fixed?1:.5;
        a.x+=x*err*aw;a.y+=y*err*aw;a.z+=z*err*aw;b.x-=x*err*bw;b.y-=y*err*bw;b.z-=z*err*bw;
      }
      if(held){
        held.p.x=(held.x-cx)/scale-.19*held.z;
        held.p.y=(held.y-top)/scale+.22*held.z;held.p.z=held.z;
      }
    }
  }
  function draw(){
    normals.fill(0);let count=0;
    for(let k=0;k<particles.length;k++){
      const p=particles[k];positions[k*3]=p.x;positions[k*3+1]=p.y;positions[k*3+2]=p.z;
    }
    for(const f of faces){
      if(f.edges.some(e=>!e.on))continue;
      const a=particles[f.a],b=particles[f.b],c=particles[f.c];
      const ax=b.x-a.x,ay=b.y-a.y,az=b.z-a.z,bx=c.x-a.x,by=c.y-a.y,bz=c.z-a.z;
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
      for(const k of [f.a,f.b,f.c]){
        normals[3*k]+=nx;normals[3*k+1]+=ny;normals[3*k+2]+=nz;elements[count++]=k;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,positionBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,positions);
    gl.bindBuffer(gl.ARRAY_BUFFER,normalBuffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,normals);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,elements.subarray(0,count),gl.DYNAMIC_DRAW);
    gl.uniform2f(uniforms.viewport,width,height);gl.uniform2f(uniforms.origin,cx,top);gl.uniform1f(uniforms.size,scale);
    gl.uniform1f(uniforms.opacity,fabric.alpha);gl.uniform1f(uniforms.gloss,fabric.gloss);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(uniforms.threadDetail,Math.min(1,.2+scale*(canvas.width/width)/1500));
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
  }
  function projected(p){return [cx+scale*(p.x+.19*p.z),top+scale*(p.y-.22*p.z)];}
  function hit(x,y){
    let winner=null,best=Math.max(20,scale*.04)**2;
    for(const p of particles){
      if(p.fixed)continue;
      const [px,py]=projected(p),d=(px-x)**2+(py-y)**2;
      if(d<best){best=d;winner=p;}
    }return winner;
  }
  function cut(x,y){
    const [sx,sy]=trail||[x,y],dx=x-sx,dy=y-sy,dist=dx*dx+dy*dy;
    const radius=Math.max(4,scale*.012);
    for(const s of seams){
      if(!s.on)continue;
      const [ax,ay]=projected(particles[s.a]),[bx,by]=projected(particles[s.b]);
      const mx=(ax+bx)*.5,my=(ay+by)*.5;
      const u=dist?Math.max(0,Math.min(1,((mx-sx)*dx+(my-sy)*dy)/dist)):0;
      if((mx-sx-u*dx)**2+(my-sy-u*dy)**2<radius**2)s.on=false;
    }
    canvas.dataset.cutEdges=String(seams.filter(s=>!s.on).length);
    trail=[x,y];draw();
  }
  function tool(next){
    mode=next;held=trail=null;canvas.classList.toggle('cut',next==='cut');
    grabBtn.setAttribute('aria-pressed',String(next==='grab'));cutBtn.setAttribute('aria-pressed',String(next==='cut'));
    hint.textContent=mode==='grab'?'Grab a fold and pull.':'Draw through the fabric to cut it.';
  }
  reset();upload();resize();window.addEventListener('resize',resize);
  document.querySelector('#air').onchange=e=>{airSetting=Number(e.target.value);resize();settle=120;};
  grabBtn.onclick=()=>tool('grab');cutBtn.onclick=()=>tool('cut');
  document.querySelector('#fabric').onchange=e=>{fabric=styles[e.target.value];upload();reset();draw();};
  document.querySelector('#reset').onclick=()=>{reset();draw();status.textContent='Fabric mended.';};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT')return;
    if(e.key.toLowerCase()==='g')tool('grab');if(e.key.toLowerCase()==='c')tool('cut');
    if(e.key.toLowerCase()==='r')document.querySelector('#reset').click();
  });
  canvas.onpointerdown=e=>{
    if(activePointer!==null||e.button!==0)return;
    activePointer=e.pointerId;canvas.setPointerCapture(activePointer);
    if(mode==='cut'){trail=null;cut(e.offsetX,e.offsetY);return;}
    const p=hit(e.offsetX,e.offsetY);
    if(p){held={p,x:e.offsetX,y:e.offsetY,z:p.z+.10};canvas.dataset.held='true';}
  };
  canvas.onpointermove=e=>{
    if(e.pointerId!==activePointer)return;
    if(mode==='cut')cut(e.offsetX,e.offsetY);
    if(held){held.x=e.offsetX;held.y=e.offsetY;}
  };
  canvas.onlostpointercapture=()=>{
    if(trail)status.textContent='Cut complete.';
    held=trail=null;activePointer=null;canvas.dataset.held='false';
  };
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let previous=0,lag=0,settle=75;
  function animate(now){
    lag+=Math.min(50,now-(previous||now));previous=now;
    if(!document.hidden&&(!motion.matches||activePointer!==null||settle>0)){
      while(lag>=1000/60){step();lag-=1000/60;if(settle>0)settle--;}
      draw();
    }else lag=0;
    requestAnimationFrame(animate);
  }
  canvas.addEventListener('pointerup',()=>{settle=75;});
  requestAnimationFrame(animate);
})();
