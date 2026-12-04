// Seeded geography and a small authored story system. No external models or services.
export const SIZE=20;
export const BIOMES={water:{name:'Water',color:'#3e8292',height:0},meadow:{name:'Meadow',color:'#a3b785',height:1},forest:{name:'Forest',color:'#537b64',height:1.5},sand:{name:'Sand',color:'#d8bb87',height:1},mountain:{name:'Mountain',color:'#8b9393',height:3},marsh:{name:'Marsh',color:'#708e84',height:1}};
export function hash(s){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
export function rng(seed){let n=hash(seed);return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
export const index=(x,y)=>y*SIZE+x;
export const xy=i=>({x:i%SIZE,y:Math.floor(i/SIZE)});
export const inside=(x,y)=>x>=0&&y>=0&&x<SIZE&&y<SIZE;
export const walkable=b=>b!=='water'&&b!=='mountain';
export function neighbours(i){const {x,y}=xy(i);return[[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>inside(a,b)).map(([a,b])=>index(a,b));}
export function path(world,from,to){if(!world.tiles[to]||!walkable(world.tiles[to]))return null;const q=[from],prev=new Map([[from,null]]);for(let k=0;k<q.length;k++){const i=q[k];if(i===to){let a=[];for(let p=i;p!==null;p=prev.get(p))a.push(p);return a.reverse();}for(const j of neighbours(i))if(!prev.has(j)&&walkable(world.tiles[j])){prev.set(j,i);q.push(j);}}return null;}
export function generate(seed='moss-and-moon'){
 const r=rng(seed),phase=r()*6.28,wetPhase=r()*6.28,ridgePhase=r()*6.28,tiles=[];
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const dx=(x-9.5)/9.5,dy=(y-9.5)/9.5,a=Math.atan2(dy,dx);
  const edge=.77+.12*Math.sin(3*a+phase)+.06*Math.cos(5*a-phase);
  const land=Math.hypot(dx,dy)<edge;
  const wet=Math.sin(x*.5+wetPhase)+Math.cos(y*.47-wetPhase),height=Math.sin(x*.53+y*.31+ridgePhase);
  tiles.push(!land?'water':height>1-0.12&&wet<.4?'mountain':wet>1?'forest':wet<-.8?'sand':wet>.45?'marsh':'meadow');
 }
 const start=index(9,10);tiles[start]='meadow';
 // Three distinct places are always reachable; the traveller can reshape or sever these paths later.
 const anchors=[{id:'shore',title:'The quiet landing',tile:index(2+Math.floor(r()*4),12+Math.floor(r()*4)),glyph:'I'},{id:'grove',title:'The listening grove',tile:index(7+Math.floor(r()*5),2+Math.floor(r()*4)),glyph:'II'},{id:'ridge',title:'The far beacon',tile:index(14+Math.floor(r()*4),6+Math.floor(r()*4)),glyph:'III'}];
 for(const a of anchors){let {x,y}=xy(start),t=xy(a.tile);while(x!==t.x){x+=Math.sign(t.x-x);if(!walkable(tiles[index(x,y)]))tiles[index(x,y)]='meadow';}while(y!==t.y){y+=Math.sign(t.y-y);if(!walkable(tiles[index(x,y)]))tiles[index(x,y)]='meadow';}tiles[a.tile]=a.id==='grove'?'forest':a.id==='shore'?'sand':'meadow';}
 return {version:1,seed:String(seed),tiles,anchors,start,hero:start,chapters:[],flags:[],revision:0};
}
export function paint(world,centre,biome,radius=0){if(!(biome in BIOMES))return false;const {x,y}=xy(centre);let changed=false;for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){if(!inside(x+dx,y+dy))continue;const i=index(x+dx,y+dy);if(i===world.hero&&!walkable(biome))continue;if(world.tiles[i]!==biome){world.tiles[i]=biome;changed=true;}}if(changed)world.revision++;return changed;}
export function surroundings(world,tile){const counts={};for(const i of [tile,...neighbours(tile)])counts[world.tiles[i]]=(counts[world.tiles[i]]||0)+1;return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0];}
const passages={
 water:'Water holds the old path below its surface. A bell sounds from the other bank.',
 meadow:'The grass folds in long waves. Someone has tied a small ribbon to the only dry post.',
 forest:'Between the trees, the wind sounds almost like a person remembering a name.',
 sand:'The dunes have moved since the last map was drawn. Only the old landing stone has stayed.',
 mountain:'The ridge throws a long shadow across the path. Every voice returns as a thin echo.',
 marsh:'Reeds mark the safe ground. Beneath the water, pale roots stitch the islands together.'
};
const episodes={
 shore:{intro:'A keeper is waiting with an unlit lantern and a seed wrapped in cloth. “Only one will travel well,” she says.',choices:[{id:'lantern',label:'Carry the lantern',text:'You take the lantern. The keeper keeps the seed warm in her hands.'},{id:'seed',label:'Carry the seed',text:'You wrap the seed safely. The keeper hangs the lantern by the landing.'}]},
 grove:{intro:'At the centre of the clearing stands a door with no wall around it. A voice asks whether you came to find something, or leave something behind.',choices:[{id:'listen',label:'Stay and listen',text:'You wait until the branches grow quiet. A forgotten name comes back to you.'},{id:'promise',label:'Make a promise',text:'You promise to return when the path is easier to cross. The door opens onto the same sky.'}]},
 ridge:{intro:'At the far beacon, the sea and every path you crossed fit into a single view. The keeper’s gift has changed the journey.',choices:[{id:'return',label:'Leave a way home',text:'You mark a route back to the landing. This world has somewhere to return to.'},{id:'continue',label:'Leave room for another journey',text:'You leave the last page blank. The next traveller can choose a different way.'}]}
};
export function scene(world,id){const a=world.anchors.find(x=>x.id===id);if(!a)throw new Error('Unknown place');const biome=surroundings(world,a.tile),e=episodes[id];let consequence='';if(id!=='shore')consequence=world.flags.includes('lantern')?' The lantern makes the shadows warm enough to enter.':world.flags.includes('seed')?' The seed has opened in your palm; a green thread points toward shelter.':' You arrived without a gift from the landing; the place asks you to look more closely.';if(id==='ridge'&&world.flags.includes('listen'))consequence+=' You speak the name you heard in the grove, and the echo answers.';if(id==='ridge'&&world.flags.includes('promise'))consequence+=' The promise you made feels different from up here: it now has a route.';
 return {id,title:a.title,biome,text:passages[biome]+' '+e.intro+consequence,choices:e.choices,revision:world.revision};}
export function choose(world,id,choiceId){const a=world.anchors.find(x=>x.id===id);if(!a||world.hero!==a.tile)throw new Error('Visit this place first');const s=scene(world,id),choice=s.choices.find(x=>x.id===choiceId);if(!choice)throw new Error('Unknown choice');if(world.chapters.some(x=>x.id===id))throw new Error('This chapter is already written');world.flags.push(choiceId);const entry={...s,choice:choice.label,result:choice.text};delete entry.choices;world.chapters.push(entry);return entry;}
export function exportStory(w){return '# '+w.seed+'\n\nAn authored story shaped by your map and choices.\n\n'+w.chapters.map(c=>'## '+c.title+'\n\n'+c.text+'\n\n'+c.result).join('\n\n');}
export function validate(w){
 if(!w||w.version!==1||typeof w.seed!=='string'||!w.seed.trim()||w.seed.length>70||!Array.isArray(w.tiles)||w.tiles.length!==SIZE*SIZE||w.tiles.some(t=>!Object.hasOwn(BIOMES,t))||!Number.isInteger(w.hero)||w.hero<0||w.hero>=SIZE*SIZE||!walkable(w.tiles[w.hero])||!Number.isSafeInteger(w.revision)||w.revision<0)return false;
 const canonical=generate(w.seed);
 if(JSON.stringify(w.anchors)!==JSON.stringify(canonical.anchors)||w.start!==canonical.start)return false;
 if(!Array.isArray(w.chapters)||!Array.isArray(w.flags)||w.chapters.length>3||w.flags.length!==w.chapters.length||new Set(w.chapters.map(c=>c?.id)).size!==w.chapters.length)return false;
 return w.chapters.every((c,i)=>c&&canonical.anchors.some(a=>a.id===c.id&&a.title===c.title)&&Object.hasOwn(BIOMES,c.biome)&&Number.isSafeInteger(c.revision)&&c.revision>=0&&['text','result','choice'].every(k=>typeof c[k]==='string'&&c[k].length<=5000)&&episodes[c.id].choices.some(choice=>choice.id===w.flags[i]&&choice.label===c.choice&&choice.text===c.result));
}
