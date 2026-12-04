import {SIZE,BIOMES,generate,path,paint,scene,choose,exportStory,validate,xy,index,inside,walkable} from './world.mjs';
const $=s=>document.querySelector(s), canvas=$('#map'), ctx=canvas.getContext('2d'), KEY='story-worlds-v1';
let world=generate(), mode='paint', view='terrain', brush='meadow', undo=[], hover=null, shapes=[], route=[], moving=false, drawing=false, dirtyStroke=false, pending=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function say(text){$('#notice').textContent=text;}
try{const saved=JSON.parse(localStorage.getItem(KEY));if(validate(saved))world=saved;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(world));$('#save-state').textContent='Saved on this browser';}catch{$('#save-state').textContent='Browser storage unavailable — save a world file';}}
function download(text,name,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const filename=()=>world.seed.replace(/[^a-z0-9_-]/gi,'-').slice(0,60)||'world';
function saveWorld(){download(JSON.stringify(world,null,2),filename()+'.json','application/json');}
function setMode(next){if(moving)return;mode=next;$('#paint').setAttribute('aria-pressed',mode==='paint');$('#explore').setAttribute('aria-pressed',mode==='explore');$('#palette').hidden=mode!=='paint';$('#instruction').textContent=mode==='paint'?'Choose a terrain, then paint the map. Arrow keys move the brush; Space paints.':'Choose a place below, tap dry ground, or use arrow keys to walk.';draw();}
for(const [id,b] of Object.entries(BIOMES)){const button=el('button');button.dataset.biome=id;button.setAttribute('aria-pressed',id===brush);const swatch=el('i');swatch.style.background=b.color;swatch.setAttribute('aria-hidden','true');button.append(swatch,document.createTextNode(b.name));button.onclick=()=>{brush=id;for(const n of $('#palette').children)n.setAttribute('aria-pressed',n.dataset.biome===id);};$('#palette').append(button);}
$('#paint').onclick=()=>setMode('paint');$('#explore').onclick=()=>setMode('explore');
for(const id of ['terrain','plan'])$('#'+id).onclick=()=>{view=id;canvas.dataset.view=view;for(const v of ['terrain','plan'])$('#'+v).setAttribute('aria-pressed',v===id);draw();};
function render(){
 $('#seed').value=world.seed;$('#undo').disabled=!undo.length||moving;
 $('#download-story').disabled=!world.chapters.length;
 const places=$('#places');places.replaceChildren();
 for(const a of world.anchors){const done=world.chapters.some(c=>c.id===a.id),reachable=path(world,world.hero,a.tile);const b=el('button');b.append(el('span',a.glyph+' · '+a.title),el('small',done?'Read your chapter':reachable?'Visit this place':'Needs a dry path'));b.disabled=moving;b.onclick=()=>travel(a.tile);places.append(b);}
 const box=$('#scene');box.replaceChildren();
 const here=world.anchors.find(a=>a.tile===world.hero);
 if(here){const old=world.chapters.find(c=>c.id===here.id),s=old||scene(world,here.id);box.append(el('h3',s.title),el('p',BIOMES[s.biome].name+' · '+(old?'Written in your journal':'Shaped by the terrain here'),'setting'),el('p',s.text));
 if(old)box.append(el('p',old.result));
 else{const choices=el('div',undefined,'choices');for(const c of s.choices){const b=el('button',c.label);b.onclick=()=>{choose(world,here.id,c.id);save();render();say(world.chapters.length===3?'Your three chapters are written. Save your story, or return to a place.':'Chapter saved. Visit another place to see what your choice changes.');$('#scene h3').tabIndex=-1;$('#scene h3').focus({preventScroll:true});};choices.append(b);}box.append(choices);}
 }else{box.append(el('h3',world.chapters.length===3?'A world to return to':'Begin at the quiet landing'),el('p',world.chapters.length===3?'Your story is saved below. You can still reshape this world and revisit its places.':'Paint a world of your own, then visit the landing. Carry a gift into the grove and discover what waits at the far beacon.'));}
 const journal=$('#journal');journal.replaceChildren();
 for(const c of world.chapters){const d=el('details');d.append(el('summary',c.title),el('p',c.text),el('p',c.result));journal.append(d);}
 draw();
}
function polygon(points,fill,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.5;ctx.stroke();}}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);shapes=[];
 const iso=view==='terrain',s=iso?Math.min((w-24)/40,(h-75)/22):Math.min((w-30)/20,(h-40)/20),originX=iso?w/2:(w-20*s)/2,originY=iso?(h-20*s)/2+16:(h-20*s)/2;
 const centre=i=>{const {x,y}=xy(i),z=BIOMES[world.tiles[i]].height;return iso?[originX+(x-y)*s,originY+(x+y)*s/2-z*s*.8]:[originX+(x+.5)*s,originY+(y+.5)*s];};
 const order=Array.from({length:400},(_,i)=>i).sort((a,b)=>{const aa=xy(a),bb=xy(b);return aa.x+aa.y-bb.x-bb.y;});
 for(const i of order){const b=BIOMES[world.tiles[i]],[x,y]=centre(i),z=b.height*s*.8;
 const points=iso?[[x,y-s/2],[x+s,y],[x,y+s/2],[x-s,y]]:[[x-s/2,y-s/2],[x+s/2,y-s/2],[x+s/2,y+s/2],[x-s/2,y+s/2]];
 if(iso&&z>0){polygon([[x-s,y],[x,y+s/2],[x,y+s/2+z],[x-s,y+z]],'#60715a');polygon([[x,y+s/2],[x+s,y],[x+s,y+z],[x,y+s/2+z]],'#768363');}
 polygon(points,b.color,world.tiles[i]==='water'?'#498c98':'#718878');
 if(world.tiles[i]==='forest'){ctx.fillStyle='#315745';ctx.beginPath();ctx.arc(x,y,Math.max(1.5,s*.21),0,Math.PI*2);ctx.fill();}
 if(world.tiles[i]==='mountain'){polygon([[x,y-s*.36],[x+s*.3,y+s*.16],[x-s*.3,y+s*.16]],'#dce0d7');}
 shapes.push({i,points,x,y});
 }
 if(route.length){ctx.beginPath();route.forEach((i,n)=>{const [x,y]=centre(i);n?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.lineWidth=2;ctx.strokeStyle='#fff7d8';ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);}
 for(const a of world.anchors){const [x,y]=centre(a.tile);ctx.beginPath();ctx.arc(x,y-9,12,0,Math.PI*2);ctx.fillStyle=world.chapters.some(c=>c.id===a.id)?'#436c65':'#f6efdf';ctx.fill();ctx.strokeStyle='#4c4738';ctx.lineWidth=1;ctx.stroke();ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=world.chapters.some(c=>c.id===a.id)?'#fff':'#4c4738';ctx.fillText(a.glyph,x,y-9);}
 const [hx,hy]=centre(world.hero);ctx.beginPath();ctx.arc(hx,hy+3,6,0,Math.PI*2);ctx.fillStyle='#a66842';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff8de';ctx.stroke();
 if(hover!==null){const shape=shapes.find(s=>s.i===hover);ctx.beginPath();shape.points.forEach(([x,y],n)=>n?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
}
function pick(e){const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;for(const s of [...shapes].reverse()){let hit=false;for(let i=0,j=s.points.length-1;i<s.points.length;j=i++){const [xi,yi]=s.points[i],[xj,yj]=s.points[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit;}if(hit)return s.i;}return null;}
function stroke(i){if(i===null||moving)return;if(!dirtyStroke){undo.push([...world.tiles]);if(undo.length>30)undo.shift();dirtyStroke=true;}if(paint(world,i,brush)){save();render();}else if(i===world.hero&&!walkable(brush))say('Your traveller needs dry ground. Move them before painting water or mountains here.');}
canvas.onpointerdown=e=>{if(moving)return;hover=pick(e);canvas.focus();if(mode==='paint'){drawing=true;dirtyStroke=false;canvas.setPointerCapture(e.pointerId);stroke(hover);}else if(hover!==null)travel(hover);};
canvas.onpointermove=e=>{hover=pick(e);if(hover!==null){const p=xy(hover);$('#coordinates').textContent=(p.x+1)+', '+(p.y+1)+' · '+BIOMES[world.tiles[hover]].name;}if(drawing)stroke(hover);else draw();};
canvas.onpointerup=()=>{drawing=false;dirtyStroke=false;};canvas.onpointercancel=canvas.onpointerup;canvas.onpointerleave=()=>{if(!drawing){hover=null;draw();}};
canvas.onkeydown=e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){e.preventDefault();const p=xy(mode==='paint'?(hover??world.hero):world.hero),x=p.x+d[0],y=p.y+d[1];if(inside(x,y)){if(mode==='paint'){hover=index(x,y);$('#coordinates').textContent=(x+1)+', '+(y+1)+' · '+BIOMES[world.tiles[hover]].name;draw();}else travel(index(x,y));}}else if((e.key===' '||e.key==='Enter')&&mode==='paint'){e.preventDefault();dirtyStroke=false;stroke(hover??world.hero);dirtyStroke=false;}};
async function travel(to){if(moving)return;const p=path(world,world.hero,to);if(!p){say('No dry route reaches that place. Paint a meadow path, then try again.');return;}setMode('explore');moving=true;route=p;render();say('Following the path…');for(const i of p){world.hero=i;draw();if(!reduced)await new Promise(r=>setTimeout(r,55));}route=[];moving=false;save();render();const a=world.anchors.find(a=>a.tile===to);say(a?'You reached '+a.title.toLowerCase()+'. Your story is ready in the journal.':'You found a dry path. Keep exploring.');if(a){$('#scene h3').tabIndex=-1;$('#scene h3').focus({preventScroll:true});if(innerWidth<=760)$('#story').scrollIntoView({behavior:reduced?'instant':'smooth'});}}
$('#undo').onclick=()=>{if(moving||!undo.length)return;const previous=undo.pop();previous[world.hero]=world.tiles[world.hero];world.tiles=previous;world.revision++;save();render();say('Last paint stroke undone. Written chapters stay the same.');};
$('#download-world').onclick=saveWorld;$('#save-before').onclick=saveWorld;
$('#download-story').onclick=()=>download(exportStory(world),filename()+'.md','text/markdown');
function replacement(next,imported=false){if(moving){say('Wait until your traveller arrives, then try again.');return;}pending=next;$('#replace h2').textContent=imported?'Open this world?':'Make a new world?';$('#confirm-new').textContent=imported?'Open this world':'Make new world';$('#replace').showModal();}
$('#seed-form').onsubmit=e=>{e.preventDefault();const seed=$('#seed').value.trim();if(!seed){say('Give your world a seed name first.');$('#seed').focus();return;}replacement(generate(seed));};
$('#cancel-new').onclick=()=>{$('#replace').close();pending=null;$('#seed').value=world.seed;};
$('#replace').onclose=()=>{$('#seed').value=world.seed;};
$('#confirm-new').onclick=()=>{if(!pending)return;world=pending;pending=null;undo=[];hover=null;save();$('#replace').close();render();say('World ready. Paint a path or visit a story place.');};
$('#upload-world').onchange=async e=>{const file=e.target.files[0];try{if(!file)return;if(file.size>200000)throw Error('That file is too large. Open a Story Worlds JSON file under 200 KB.');const next=JSON.parse(await file.text());if(!validate(next))throw Error('That file is not a valid Story Worlds save. Choose a file saved by this demo.');replacement(next,true);}catch(err){say(err instanceof SyntaxError?'Could not read that JSON file. Choose a saved Story Worlds file.':err.message);}finally{e.target.value='';}};
canvas.dataset.view=view;$('.return-map').onclick=e=>{e.preventDefault();canvas.scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'});canvas.focus({preventScroll:true});};new ResizeObserver(draw).observe(canvas);setMode('paint');save();render();
