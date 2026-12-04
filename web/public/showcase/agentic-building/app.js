import {repositoryProjection} from './repository-trace.mjs';
import {loadPlans, savePlans, suggestionsFor} from './model.mjs';
const MODEL_LINES = {"sales:discovery":23,"sales:corpus-offer":24,"sales:paid-access":25,"sales:purchase":26,"sales:public-value":27,"sales:cabinet-value":28,"sales:checkout-contract":29,"sales:outcome":30,"sales:return-visit":31,"sales:protected-corpus":32,"sales:saved-value":33,"sales:pricing-config":34,"product:browse":38,"product:cabinet-ux":39,"product:unpaid":40,"product:access-result":41,"product:signed-out":42,"product:paid-empty":43,"product:save-flow":44,"product:paid-items":45,"product:gated-copy":46,"product:cancel-return":47,"product:error-message":48,"product:paid-access":49,"frontend:app-shell":53,"frontend:identity":54,"frontend:cabinet-ui":55,"frontend:checkout-client":56,"frontend:portal-world":57,"frontend:unpaid-view":58,"frontend:save-client":59,"frontend:item-list":60,"frontend:route-context":61,"frontend:gated-copy":62,"frontend:paid-empty":63,"frontend:notice":64,"backend:resolve-session":68,"backend:checkout-endpoint":69,"backend:stripe-adapter":70,"backend:checkout-success":71,"backend:cabinet-api":72,"backend:save-validation":73,"backend:entitlement":74,"backend:read-corpus":75,"backend:get-user":76,"backend:item-store":77,"backend:corpus-node":78,"backend:error-response":79,"infra:local-server":83,"infra:runtime":84,"infra:stripe-env":85,"infra:auth-provider":86,"infra:origin":87,"infra:paid-memory":88,"infra:cabinet-memory":89,"infra:seed":90,"infra:container":91,"infra:public-proxy":92,"infra:auth-compose":93,"infra:launch-check":94};
const SNAPSHOT = 'https://github.com/calmmage/agentic-building-game/blob/194e955427c52ebe2210ee98b6abed8297667a7f/pocs/v3-web/app.js';
const $ = (s, root = document) => root.querySelector(s);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const mobileQuery = matchMedia('(max-width: 650px)');
const colors = {feature:'#3d7899',housekeeping:'#806216',healing:'#477c68',refactor:'#b5362f'};
const icons = {
  component:'<rect x="3" y="3" width="14" height="14" rx="1"/><path d="M3 7h14M7 7v10"/>',
  function:'<path d="M8 3H5v5l-2 2 2 2v5h3M12 3h3v5l2 2-2 2v5h-3"/>',
  gateway:'<circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c-4 4-4 10 0 14M10 3c4 4 4 10 0 14"/>',
  data:'<ellipse cx="10" cy="5" rx="6" ry="2.5"/><path d="M4 5v10c0 3 12 3 12 0V5M4 10c0 3 12 3 12 0"/>',
  condition:'<path d="m10 2 8 8-8 8-8-8Z"/><path d="M7 10h6M10 7v6"/>',
  idea:'<path d="M7 14c0-3-3-3-3-6a6 6 0 0 1 12 0c0 3-3 3-3 6M7 14h6M8 17h4"/>',
  document:'<path d="M5 2h7l4 4v12H5ZM12 2v5h4M8 10h5M8 13h5"/>',
  route:'<path d="M3 5h6v10h8M9 10h8M14 7l3 3-3 3"/><circle cx="3" cy="5" r="1.5"/>',
  lock:'<rect x="4" y="9" width="12" height="9" rx="1"/><path d="M6 9V6a4 4 0 0 1 8 0v3M10 12v3"/>'
};
const svg = (name, cls='node-icon') => `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true">${icons[name] || icons.component}</svg>`;
function node(id, title, kind, file, line, description, input, output, snippet='', icon='component') {return {id,title,kind,file,line,description,input,output,snippet,icon};}
const portalLayers = [
  {id:'sales',title:'Sales',subtitle:'From a clear offer to paid access',anchor:[-4250,35,-6950],yaw:-17,selected:'paid-access',
    nodes:[
      node('discovery','Discover Portal','Entry point','src/client/Portal.jsx',1,'The entry to Portal’s connected worlds. This model starts with discovery; it is not a measured acquisition funnel.','A visitor','A world to explore','','gateway'),
      node('corpus-offer','Corpus offering','Product concept','src/client/App.jsx',237,'Public items can be explored; gated items explain the need for paid access.','Public and gated items','An access decision','','document'),
      node('paid-access','Paid access','Value proposition','src/client/App.jsx',378,'Pay with Stripe Checkout to unlock the paid corpus and the personal cabinet.','An authenticated visitor','A checkout intention','Pay with Stripe Checkout to unlock the paid corpus and this cabinet.','lock'),
      node('purchase','Begin purchase','Journey step','src/client/App.jsx',304,'The Cabinet action starts checkout. It does not itself grant paid access.','Checkout intention','POST /api/checkout','const res = await fetch("/api/checkout", {\n  method: "POST",\n  headers: authHeaders(session)\n});','route'),
      node('public-value','Public material','Offering','src/cabinet.mjs',30,'Public corpus nodes remain available without a paid claim.','Corpus node','Public content','if (!node.paid) return node;','document'),
      node('cabinet-value','Personal cabinet','Product concept','src/cabinet.mjs',3,'The cabinet supports saved skills, demos and project cases.','Paid access','A personal collection','export const SAVE_KINDS = Object.freeze(["skill", "demo", "project case"]);','data'),
      node('checkout-contract','Checkout contract','Boundary','src/checkout.mjs',12,'Authenticated, already-paid and unavailable-provider states are explicit in the checkout module.','Session','Checkout or reason','','condition'),
      node('outcome','Access outcome','Journey step','src/checkout.mjs',62,'Successful checkout adds a user to the provided paid ID collection. Persistence is a separate design question.','Confirmed checkout','Paid user ID','paid.add(userId);\nreturn { userId, paid: true };','lock'),
      node('return-visit','Return to Cabinet','Journey step','src/app.mjs',164,'The success route redirects to the Cabinet after completion.','Checkout return','/cabinet','redirect(res, "/cabinet");','route'),
      node('protected-corpus','Protected corpus','Access boundary','src/cabinet.mjs',30,'A paid corpus node passes through requirePaid before its content is returned.','Session + node','Authorized content','if (!node.paid) return node;\nrequirePaid(session);\nreturn node;','lock'),
      node('saved-value','Saved collection','Product concept','src/cabinet.mjs',66,'Saving and listing both require paid access. The source uses an injected store or an in-memory Map.','Saved material','Reusable collection','','data'),
      node('pricing-config','Offer configuration','Configuration','src/checkout.mjs',105,'The Stripe adapter receives its unit amount from the environment. This prototype does not read or display actual pricing.','Environment configuration','Checkout line item','','function')
    ], edges:[[0,1],[1,2],[2,3],[0,4],[4,5],[5,6],[6,7],[3,7],[5,8],[8,9],[9,10],[11,3]]},
  {id:'product',title:'Product / UX',subtitle:'The states of the Cabinet journey',anchor:[-1900,-28,-3050],yaw:-11,selected:'cabinet-ux',
    nodes:[
      node('browse','Explore material','Journey','src/client/App.jsx',237,'Explore the corpus and see which material requires paid access.','Visitor','Material of interest','','gateway'),
      node('cabinet-ux','Cabinet journey','Experience model','src/client/App.jsx',256,'The Cabinet distinguishes signed-out, unpaid, paid-empty, and paid-with-items states.','Session + saved items','One explicit UI state','const state = !session ? "signed-out"\n  : !session.paid ? "unpaid"\n  : items.length ? "paid-with-items"\n  : "paid-empty";','condition'),
      node('unpaid','Choose paid access','UI state','src/client/App.jsx',376,'An unpaid authenticated user can start Stripe Checkout.','Authenticated session','Checkout action','','lock'),
      node('access-result','Return from checkout','UX boundary','src/client/App.jsx',254,'The Cabinet can surface a failed checkout return through a query parameter.','Checkout return','Success or failure message','','route'),
      node('signed-out','Sign in','UI state','src/client/App.jsx',256,'The signed-out view precedes actions that need an authenticated session.','No session','Authentication','','lock'),
      node('paid-empty','Start a collection','UI state','src/client/App.jsx',385,'A paid user with no saved items sees an empty Cabinet state.','Paid session, no items','First save','','component'),
      node('save-flow','Save an item','Interaction','src/client/App.jsx',322,'A saved item is posted to the Cabinet API and the list is then refreshed.','Item kind + title + ref','Updated saved items','','route'),
      node('paid-items','View collection','UI state','src/client/App.jsx',419,'A populated paid Cabinet presents the saved collection.','Paid session + items','Collection UI','','data'),
      node('gated-copy','Explain the gate','Content','src/client/App.jsx',237,'A gated corpus item points the visitor toward the Cabinet.','Gated item','Reason and destination','Paid corpus — pay in the Cabinet.','document'),
      node('cancel-return','Cancel and return','Journey','src/checkout.mjs',32,'Checkout receives a cancellation URL that returns the visitor to the Cabinet.','Cancelled checkout','/cabinet','cancelUrl: `${origin}/cabinet`','route'),
      node('error-message','Explain a failure','Content','src/client/App.jsx',329,'The client presents the server’s message or a save-failure fallback.','Failed save response','Actionable notice','onNotice(body.message ||\n  "Save failed. Check that paid access is active.");','document'),
      node('paid-access','Paid access promise','Product concept','src/client/App.jsx',378,'The offer joins corpus access with the personal cabinet.','User intention','Expected access','','lock')
    ], edges:[[0,1],[1,2],[2,3],[0,4],[4,1],[1,5],[5,6],[6,7],[8,2],[2,9],[6,10],[11,2],[3,7]]},
  {id:'frontend',title:'Frontend',subtitle:'Interfaces, states and connections',anchor:[0,0,0],yaw:-4,selected:'cabinet-ui',
    nodes:[
      node('app-shell','Application shell','React component','src/client/App.jsx',1,'The application connects Portal worlds, session state and the saved Cabinet collection.','World + session','Rendered interface','','component'),
      node('identity','Session identity','Client state','src/client/App.jsx',81,'The client keeps the paid flag returned by the session API. This is a model of source behavior, not an observed user session.','Session response','Client paid flag','paid: Boolean(body.session?.paid)','lock'),
      node('cabinet-ui','Cabinet UI','React component','src/client/App.jsx',247,'The Cabinet combines identity, paid access, saved items and notices. Its current state determines the available actions.','Session · items · notice','Checkout and save actions','function Cabinet({\n  session, supabase, items, notice,\n  onNotice, onSession, onItems\n}) {\n  // Explicit identity and collection states\n}','component'),
      node('checkout-client','Start checkout','HTTP action','src/client/App.jsx',304,'A POST to /api/checkout asks the server to create a Stripe checkout session. The browser follows the returned checkout URL.','Authenticated session','Checkout response','const res = await fetch("/api/checkout", {\n  method: "POST",\n  headers: authHeaders(session)\n});','gateway'),
      node('portal-world','Portal world','React component','src/client/Portal.jsx',1,'The spatial world presentation hosts the application’s selected domain.','Selected world','World interface','','component'),
      node('unpaid-view','Unpaid state','UI state','src/client/App.jsx',376,'The unpaid Cabinet shows the paid-access action and describes what it unlocks.','Authenticated, unpaid','Checkout invitation','','condition'),
      node('save-client','Save to Cabinet','HTTP action','src/client/App.jsx',322,'A save action posts a selected kind, title and reference, then refreshes the Cabinet list.','Item fields','Updated items','','gateway'),
      node('item-list','Saved collection','Client state','src/client/App.jsx',88,'Paid sessions load their Cabinet items from the server.','Paid session','Saved items','fetch("/api/cabinet", {\n  headers: authHeaders(session)\n})','data'),
      node('route-context','World selection','Navigation','src/client/App.jsx',128,'The Cabinet component is attached to the cabinet world.','world.id','Cabinet view','{world.id === "cabinet" && (\n  <Cabinet ... />\n)}','route'),
      node('gated-copy','Corpus access gate','UI content','src/client/App.jsx',237,'The corpus view explains when a node needs paid access.','Gated corpus node','Cabinet direction','Paid corpus — pay in the Cabinet.','lock'),
      node('paid-empty','Empty collection','UI state','src/client/App.jsx',385,'The paid-empty state keeps the first save distinct from a populated collection.','Paid session, zero items','First-item prompt','','component'),
      node('notice','Action notice','Client feedback','src/client/App.jsx',329,'A failed save produces a visible notice. Actual failures are not being simulated as live incidents.','Response message','User feedback','','document')
    ], edges:[[0,1],[1,2],[2,3],[0,4],[1,5],[5,3],[2,6],[6,7],[4,8],[8,9],[9,2],[2,10],[6,11],[10,7]]},
  {id:'backend',title:'Backend',subtitle:'Contracts, actions and access gates',anchor:[2130,28,-3440],yaw:12,selected:'checkout-endpoint',
    nodes:[
      node('resolve-session','Resolve session','Request boundary','src/app.mjs',45,'Each request resolves identity and merges a known paid user ID into the session.','Request headers','Session','const session = await resolveSession(\n  req.headers, { getUser, paidIds }\n);','lock'),
      node('checkout-endpoint','Checkout endpoint','POST /api/checkout','src/app.mjs',146,'The checkout route constructs the checkout service from the injected Stripe adapter, paid IDs and request origin.','Authenticated request','Checkout session or error','if (path === "/api/checkout" &&\n    req.method === "POST") {\n  const pay = createCheckout({\n    stripe, paidIds, origin: originOf(req)\n  });\n}','gateway'),
      node('stripe-adapter','Stripe adapter','External boundary','src/checkout.mjs',69,'Stripe I/O lives behind an adapter. With no configured key, the adapter is null and checkout fails without granting access.','User + return URLs','Checkout URL + session ID','export function createStripeFromEnv(env = process.env) {\n  const key = env.STRIPE_SECRET_KEY;\n  if (!key) return null;\n  // HTTP adapter\n}','gateway'),
      node('checkout-success','Complete checkout','GET /api/checkout/success','src/app.mjs',160,'The return route retrieves the checkout session before granting access and redirecting to the Cabinet.','Checkout session ID','Paid user or failure','','route'),
      node('cabinet-api','Cabinet endpoint','GET / POST /api/cabinet','src/app.mjs',128,'The Cabinet endpoint lists or saves items through the cabinet module.','Session + item payload','Saved item collection','','gateway'),
      node('save-validation','Validate a save','Domain function','src/cabinet.mjs',47,'Saving requires paid access, a supported kind, and a title.','Session + input','Frozen saved item','requirePaid(session);\nif (!SAVE_KINDS.includes(input.kind)) {\n  deny("invalid_kind", ...);\n}','condition'),
      node('entitlement','Paid entitlement','Access state','src/cabinet.mjs',83,'A session is paid if its claims say so or its subject appears in the paid ID collection.','Claims + paid IDs','session.paid','const paid = Boolean(claims.paid) ||\n  (paidIds ? paidIds.has(claims.sub) : false);','lock'),
      node('read-corpus','Read paid corpus','Domain function','src/cabinet.mjs',30,'Public nodes return directly. Paid nodes require an authenticated paid session.','Session + corpus node','Authorized corpus node','if (!node) deny("missing", "no such item", 404);\nif (!node.paid) return node;\nrequirePaid(session);\nreturn node;','document'),
      node('get-user','Resolve auth claims','Auth adapter','src/auth.mjs',1,'Authentication is outside the Cabinet’s domain logic.','Authentication header','Identity claims','','lock'),
      node('item-store','Cabinet store','In-memory default','src/cabinet.mjs',38,'The store may be injected; its default is a Map keyed by user ID.','User ID','Saved item array','const items = store ?? new Map();','data'),
      node('corpus-node','Corpus node','Ontology data','src/ontology.mjs',35,'The ontology normalizes each node’s paid flag.','Source node','Normalized node','Object.freeze({ ...node, paid: Boolean(node.paid) })','data'),
      node('error-response','Explicit error','Boundary result','src/checkout.mjs',3,'Checkout errors carry a code, message and HTTP status.','Domain failure','Typed response','','condition')
    ], edges:[[0,1],[1,2],[2,3],[0,4],[4,5],[3,6],[6,7],[8,0],[5,9],[10,7],[1,11],[2,11],[6,5]]},
  {id:'infra',title:'Infra',subtitle:'Providers, process and persistence',anchor:[4080,-18,-7150],yaw:22,selected:'paid-memory',
    nodes:[
      node('local-server','Portal server','Node process','src/server.mjs',1,'The server entry starts the Portal application. This prototype does not connect to the running process.','Process environment','HTTP service','','gateway'),
      node('runtime','Application runtime','Composition root','src/app.mjs',30,'The application composes Cabinet, checkout, identity and ontology services.','Adapters + options','Request handler','','component'),
      node('stripe-env','Stripe configuration','Environment boundary','src/checkout.mjs',70,'The adapter reads its secret key from the environment. No secret values are read by this prototype.','STRIPE_SECRET_KEY presence','Stripe adapter or null','const key = env.STRIPE_SECRET_KEY;\nif (!key) return null;','lock'),
      node('auth-provider','Identity provider','Auth boundary','src/auth.mjs',1,'Authentication is resolved through the auth integration. Runtime connectivity is unobserved here.','Authentication token','Validated identity','','lock'),
      node('origin','Request origin','Return URL input','src/app.mjs',147,'Checkout return URLs are derived from the incoming request origin.','HTTP request','Success / cancel URLs','','route'),
      node('paid-memory','Paid ID collection','In-memory default','src/app.mjs',31,'The application accepts an injected paid ID collection or creates a Set. This is observed source structure, not a claim about deployed storage.','Successful checkout','Paid ID lookup','const paidIds = options.paidIds || new Set();','data'),
      node('cabinet-memory','Cabinet collection','In-memory default','src/cabinet.mjs',38,'The default Cabinet collection is an in-memory Map.','User ID','Saved items','const items = store ?? new Map();','data'),
      node('seed','Corpus seed','Local model','src/seed.mjs',1,'Seed material feeds the ontology. These source relationships are modeled manually.','Seed nodes','Corpus graph','','document'),
      node('container','Application container','Build boundary','Dockerfile',1,'A Dockerfile is present for packaging the application. No deployed container is inspected.','Source + dependencies','Application image','','component'),
      node('public-proxy','Public configuration','Deployment file','docker-compose.public.yaml',1,'A separate public compose configuration exists in the source. Current public traffic is not observed.','Service configuration','Deployment topology','','gateway'),
      node('auth-compose','Auth services','Compose configuration','auth/docker-compose.yaml',1,'The repository includes a separate auth service composition.','Auth configuration','Identity services','','component'),
      node('launch-check','Launch check','Local script','scripts/launch-check.mjs',1,'The repository includes a launch check. This concept has not executed or claimed its outcome.','Local source','Check result, when run','','condition')
    ], edges:[[0,1],[1,2],[1,3],[0,4],[1,5],[5,6],[1,7],[8,0],[9,0],[10,3],[11,0],[4,2]]}
];

let repositoryMode=false;
const repositoryLayers=repositoryProjection.map((layer,i)=>({...layer,id:'repository-'+portalLayers[i].id,anchor:portalLayers[i].anchor,yaw:portalLayers[i].yaw}));
let layers=portalLayers;

let focused = 2;
let traceActive = false;
let traceIndex = 0;
let viewportWidth = innerWidth;
let viewportHeight = innerHeight;
let perspective = mobileQuery.matches ? 1100 : 1450;
let fitZ = 0;
let userZoom = 0;
let flight = null;
let lastDraw = 0;
let frameHandle = 0;
let toastTimer;
const camera = {x:0,y:0,z:0,yaw:3,zoom:0};
const stage = $('#stage');
const cameraElement = $('#camera');
const ctx = $('#environment').getContext('2d', {alpha:false});
const traceNodeIds = ['paid-access','cabinet-ux','cabinet-ui','checkout-endpoint','paid-memory'];
const traceChainIds = {sales:['paid-access','purchase','outcome'],product:['cabinet-ux','unpaid','access-result'],frontend:['cabinet-ui','checkout-client'],backend:['checkout-endpoint','stripe-adapter','checkout-success','entitlement','read-corpus'],infra:['runtime','paid-memory','cabinet-memory']};
const layerElements = [];
let planStorage;try {planStorage=window.localStorage;}catch {planStorage=null;}
const savedPlans={...loadPlans(planStorage,portalLayers),...loadPlans(planStorage,repositoryLayers,'portal-repository-plans-v1')};
for (const layer of [...portalLayers,...repositoryLayers]) {layer.pan={x:0,y:0};layer.tab='details';layer.accepted=savedPlans[layer.id]||[];layer.detailsOpen=false;}

function currentSuggestions(layer) {
  const sourceNode=layer.ideaSelection?.sourceNode||layer.selected;
  const source=layer.nodes.find(n=>n.id===sourceNode)||layer.nodes[0];
  return suggestionsFor(layer.id,source).map(idea=>({...idea,kind:idea.type,file:null,icon:'idea',proposal:true,sourceNode}));
}
function positions(layer) {
  const list=[];
  if(mobileQuery.matches){
    const w=Math.max(285,innerWidth-34);
    const gap=w-2*139-32;
    for(let i=0;i<layer.nodes.length;i++)list.push({x:16+(i%2)*(139+gap),y:44+Math.floor(i/2)*82});
  }else for(let i=0;i<layer.nodes.length;i++)list.push({x:27+(i%4)*184,y:51+Math.floor(i/4)*101});
  return list;
}
function curve(a,b,w=142){
  const sx=a.x+w,sy=a.y+29,tx=b.x,ty=b.y+29;
  if(tx>sx)return `M${sx},${sy} C${sx+25},${sy} ${tx-25},${ty} ${tx},${ty}`;
  const detour=sy+50;
  return `M${sx},${sy} C${sx+22},${sy} ${sx+22},${detour} ${sx+12},${detour} L${tx-12},${detour} C${tx-23},${detour} ${tx-23},${ty} ${tx},${ty}`;
}
function nodeMarkup(n,p,layer,i) {
  const selected=layer.selected===n.id;
  const traced=traceActive&&traceChainIds[layer.id]?.includes(n.id);
  const cls=`graph-node${selected?' selected':''}${traced?' traced':''}${n.proposal?' suggestion':''}${n.accepted?' accepted':''}${n.repository&&!n.unimplemented?' built':''}${n.unimplemented?' unavailable':''}`;
  return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px;${n.type?'--suggestion:'+colors[n.type]:''}" data-node="${n.id}" aria-label="${esc(n.title)}${n.proposal?', proposed '+n.type:''}" aria-pressed="${selected}" ${focused!==layers.indexOf(layer)?'tabindex="-1"':''}><span class="node-id">${n.unimplemented?'UNCONNECTED':n.repository?'IMPLEMENTED':n.accepted?'PLANNED':n.proposal?'PROPOSED':String(i+1).padStart(2,'0')}</span>${svg(n.icon)}<span class="node-title">${esc(n.title)}</span><span class="node-kind">${esc(n.kind)}</span><span class="node-contract">${esc(n.output||'Proposed change')}</span><span class="port in"></span><span class="port out"></span></button>`;
}
function graphMarkup(layer) {
  const pos=positions(layer), mobile=mobileQuery.matches, graphHeight=mobile?704:455;
  let edges='';
  for(const pair of layer.edges){const n1=layer.nodes[pair[0]],n2=layer.nodes[pair[1]];const traced=traceActive&&traceChainIds[layer.id].includes(n1.id)&&traceChainIds[layer.id].includes(n2.id);edges+=`<path class="edge${traced?' trace-edge':''}" d="${curve(pos[pair[0]],pos[pair[1]],mobile?139:142)}"/>`;}
  let nodes=layer.nodes.map((n,i)=>nodeMarkup(n,pos[i],layer,i)).join('');
  const suggestions=currentSuggestions(layer);
  const sPos=mobile?[{x:16,y:578},{x:177,y:578},{x:16,y:664}]:[{x:69,y:376},{x:312,y:376},{x:555,y:376}];
  const selectedIndex=Math.max(0,layer.nodes.findIndex(n=>n.id===(layer.ideaSelection?.sourceNode||layer.selected)));
  for(let i=0;i<3;i++){
    const idea=suggestions[i];
    const isAccepted=layer.accepted.some(a=>a.id===idea.id&&a.sourceNode===idea.sourceNode);
    if(isAccepted){idea.accepted=true;idea.proposal=true;idea.kind='Planned · not built';}
    nodes+=nodeMarkup(idea,sPos[i],layer,12+i);
    const start=pos[selectedIndex];
    edges+=`<path class="edge suggestion-edge" style="stroke:${colors[idea.type]}" d="M${start.x+71} ${start.y+59} C${start.x+71} ${sPos[i].y-14} ${sPos[i].x+71} ${sPos[i].y-24} ${sPos[i].x+71} ${sPos[i].y}"/>`;
  }
  return `<div class="graph-mini-label">${layer.nodes.length} ${repositoryMode?'REPOSITORY NODES':'MODEL NODES'} · ${repositoryMode?layer.edges.length+' LOCAL · '+layer.nodes.reduce((sum,n)=>sum+(n.links?.filter(l=>l.plane!==layers.indexOf(layer)).length||0),0)+' CROSS-PLANE':layer.edges.length+' AUTHORED CONNECTIONS'}</div><div class="graph-viewport" style="height:${graphHeight}px;transform:translate(${layer.pan.x}px,${layer.pan.y}px)"><svg class="graph-edges" aria-hidden="true">${edges}</svg>${nodes}<span class="possibilities-label">Possible next connections</span></div><div class="graph-pan-hint">${mobile?'Drag the graph to explore':'Select a node to inspect its connections'}</div>`;
}
function getSelected(layer){return (layer.ideaSelection?.id===layer.selected?layer.ideaSelection:null)||layer.nodes.find(n=>n.id===layer.selected)||currentSuggestions(layer).find(n=>n.id===layer.selected)||layer.nodes[0];}
function inspectorMarkup(layer){
  const n=getSelected(layer),suggestions=currentSuggestions(layer);
  const planned=layer.accepted.some(a=>a.id===n.id);
  const sourceLink=n.repository&&n.file?`<button class="source-button" data-action="copy-source"><span>${esc(n.file)}:${n.line}</span><span>⧉</span></button><p class="source-explainer">Inspected commit ${n.commit.slice(0,7)} · ${n.published?'published baseline':'local commit, not pushed'}</p>${n.published?`<a class="source-button" href="https://github.com/calmmage/agentic-building-game/blob/${n.commit}/${n.file}#L${n.line}" target="_blank" rel="noopener"><span>Open implementation at commit</span><span>↗</span></a>`:`<a class="source-button" href="https://github.com/calmmage/agentic-building-game" target="_blank" rel="noopener"><span>Repository · local revision not on GitHub</span><span>↗</span></a>`}`:n.file?`<div class="source-explainer">Historical Portal reference · current checkout unverified</div><button class="source-button" data-action="copy-source" title="Copy historical relative reference"><span>${esc(n.file)}:${n.line}</span><span aria-hidden="true">⧉</span></button><a class="source-button" href="${SNAPSHOT}#L${MODEL_LINES[layer.id+':'+n.id]}" target="_blank" rel="noopener"><span>Inspect this model at approved commit</span><span aria-hidden="true">↗</span></a>`:'';
  const traceAt=traceNodeIds[layers.indexOf(layer)]===n.id?layers.indexOf(layer):-1;
  const relations=n.repository?`<h4 class="detail-section-label">${n.links.length?'Source relationships':'No demonstrated outgoing relation'}</h4><div class="detail-suggestions">${n.links.map(link=>`<button class="detail-suggestion" data-repository-plane="${link.plane}" data-repository-node="${link.node}"><span>${esc(layers[link.plane].title)} → ${esc(layers[link.plane].nodes.find(x=>x.id===link.node).title)}<small>${esc(link.label)}</small></span></button>`).join('')}</div>`:traceAt<0?'':`<h4 class="detail-section-label">Across workspaces · authored lineage</h4><div class="detail-suggestions">${[traceAt-1,traceAt+1].filter(i=>i>=0&&i<layers.length).map(i=>`<button class="detail-suggestion" data-jump="${i}"><span>${esc(layers[i].title)} → ${esc(layers[i].nodes.find(x=>x.id===traceNodeIds[i]).title)}<small>${i>traceAt?'Realized by':'Supports'} · model relationship</small></span></button>`).join('')}</div>`;
  const detailContent=layer.tab==='source'?`${n.file?`<p class="source-explainer">${n.repository?'Exact excerpt from inspected commit':'Illustrative code sketch'}</p>`:''}<pre class="source-code">${esc(n.snippet|| (n.unimplemented?n.description:n.file?'Historical reference: '+n.file+'\n\n'+n.description:'Authored proposal. No code changes have been made.'))}</pre>${sourceLink}<p class="source-explainer">${n.repository?'Repository code was inspected. Browser behavior is tested only where described; no deployed service is implied.':n.file?'Portal code and runtime have not been reverified in this checkout. The GitHub link opens the actual POC model at its preserved commit.':'Plans are saved in this browser only. They do not launch agents or change source.'}</p>`:`<div class="detail-row"><span>Input</span><span>${esc(n.input||'Selected node')}</span></div><div class="detail-row"><span>Output</span><span>${esc(n.output||'A proposed change')}</span></div><div class="detail-row"><span>Evidence</span><span>${n.repository?(n.unimplemented?'No implementation evidence':'Inspected repository code'):n.file?'Historical source model':planned?'Your saved plan · not built':'Authored proposal'}</span></div>${sourceLink}${relations}${n.proposal?`<button class="add-idea" data-action="${planned?'remove-idea':'add-idea'}" style="--suggestion:${colors[n.type]}">${planned?'Remove from plan':'Save to plan'}</button>`:`<h4 class="detail-section-label">Possible next connections · authored</h4><div class="detail-suggestions">${suggestions.map(s=>`<button class="detail-suggestion" style="--suggestion:${colors[s.type]}" data-idea="${s.id}"><i></i><span>${esc(s.title)}<small>${s.type} · ${layer.accepted.some(a=>a.id===s.id)?'planned':'proposal'}</small></span></button>`).join('')}</div>`}`;
  return `<button class="icon-button inspector-close" data-action="close-detail" aria-label="Close node details">×</button><div class="inspector-top"><h3>${esc(n.title)}</h3><span class="detail-type">${n.repository?(n.unimplemented?'Unknown':'Implemented'):planned?'Planned':n.proposal?'Proposal':'Model node'}</span></div><p class="detail-description">${esc(n.description)}</p><div class="inspector-tabs" role="tablist" aria-label="Node information"><button class="inspector-tab" role="tab" data-tab="details" aria-selected="${layer.tab==='details'}">Details</button><button class="inspector-tab" role="tab" data-tab="source" aria-selected="${layer.tab==='source'}">${n.proposal?'Context':'Source'}</button></div><div class="detail-content">${detailContent}</div>`;
}
function buildPlanes(){
  cameraElement.innerHTML='';layerElements.length=0;
  for(let i=0;i<layers.length;i++){
    const layer=layers[i], wrap=document.createElement('div');
    wrap.className='plane-wrap';wrap.style.transform=`translate3d(${layer.anchor[0]}px,${layer.anchor[1]}px,${layer.anchor[2]}px) rotateY(${layer.yaw}deg)`;
    wrap.innerHTML=`<section class="workspace${i===focused?' active':''}${layer.detailsOpen?' detail-open':''}" aria-label="${esc(layer.title)} workspace" data-layer="${i}"><div class="glass-caustic" aria-hidden="true"></div><header class="workspace-header"><div class="workspace-heading"><h2>${esc(layer.title)}</h2><span class="workspace-subtitle">${esc(layer.subtitle)}</span></div><div class="workspace-header-actions"><span class="workspace-position">${String(i+1).padStart(2,'0')} / 05</span><button class="icon-button mobile-detail-toggle" data-action="toggle-detail" aria-label="Show selected node details">${svg('component','')}</button><button class="icon-button" data-action="reset-graph" aria-label="Reset graph position">${svg('route','')}</button></div></header><div class="workspace-content"><div class="graph-area" aria-label="${esc(layer.title)} node graph">${graphMarkup(layer)}</div><aside class="inspector" aria-label="Selected node details">${inspectorMarkup(layer)}</aside></div><footer class="workspace-footer"><div class="legend" aria-label="Suggestion categories">${Object.keys(colors).map(type=>`<span style="--suggestion:${colors[type]}"><i></i>${type}</span>`).join('')}</div><span class="source-caption">${svg('document','')}${repositoryMode?'Repository code · browser runtime':'Portal source · concept model'}</span></footer></section>`;
    cameraElement.append(wrap);layerElements.push(wrap.firstElementChild);
    wrap.addEventListener('click',event=>onPlaneClick(event,i));
  }
  updatePlaneState();
}
function renderLayer(index){const layer=layers[index],el=layerElements[index];$('.graph-area',el).innerHTML=graphMarkup(layer);$('.inspector',el).innerHTML=inspectorMarkup(layer);el.classList.toggle('detail-open',layer.detailsOpen);}
function renderInspector(index){$('.inspector',layerElements[index]).innerHTML=inspectorMarkup(layers[index]);layerElements[index].classList.toggle('detail-open',layers[index].detailsOpen);}
function selectNode(index,id,keyboard=false){
  const layer=layers[index];
  const suggestion=currentSuggestions(layer).find(s=>s.id===id);
  if(suggestion){layer.ideaSelection=suggestion;layer.selected=id;}else{layer.selected=id;layer.ideaSelection=null;}
  layer.tab='details';layer.detailsOpen=true;
  renderLayer(index);$('.inspector',layerElements[index]).scrollTop=0;
  if(keyboard)$(`[data-node="${id}"]`,layerElements[index])?.focus({preventScroll:true});
  announce(`${getSelected(layer).title}. Node details open.`);
}
async function onPlaneClick(event,index){
  if(dragMoved)return;
  if(index!==focused){focusLayer(index);return;}
  const layer=layers[index],button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.repositoryNode){focusLayer(Number(button.dataset.repositoryPlane),{node:button.dataset.repositoryNode});return;}
  if(button.dataset.jump){focusLayer(Number(button.dataset.jump),{node:traceNodeIds[Number(button.dataset.jump)]});return;}
  if(button.dataset.node){selectNode(index,button.dataset.node,event.detail===0);return;}
  if(button.dataset.idea){selectNode(index,button.dataset.idea,event.detail===0);return;}
  if(button.dataset.tab){layer.tab=button.dataset.tab;renderInspector(index);$(`[data-tab="${layer.tab}"]`,layerElements[index])?.focus({preventScroll:true});return;}
  switch(button.dataset.action){
    case 'close-detail':layer.detailsOpen=false;renderInspector(index);break;
    case 'toggle-detail':layer.detailsOpen=!layer.detailsOpen;renderInspector(index);break;
    case 'reset-graph':layer.pan.x=layer.pan.y=0;renderLayer(index);toast('Graph position reset');break;
    case 'copy-source':{const n=getSelected(layer),path=n.repository?'Repository: calmmage/agentic-building-game\nCommit: '+n.commit+'\nFile: '+n.file+'\nLine at commit: '+n.line:'Historical Portal reference: '+n.file+':'+n.line;try{await navigator.clipboard.writeText(path);toast('Source path copied');}catch{layer.tab='source';renderInspector(index);toast('Source reference shown. Clipboard access is unavailable.');}break;}
    case 'add-idea':
    case 'remove-idea':{const n=getSelected(layer);if(button.dataset.action==='remove-idea')layer.accepted=layer.accepted.filter(a=>a.id!==n.id);else if(!layer.accepted.some(a=>a.id===n.id))layer.accepted.push({id:n.id,sourceNode:n.sourceNode});const saved=savePlans(planStorage,layers,repositoryMode?'portal-repository-plans-v1':undefined);renderLayer(index);toast(saved?'Plan saved in this browser · no code changes':'Storage unavailable · plan kept until reload');break;}
  }
}
function updatePlaneState(){
  for(let i=0;i<layerElements.length;i++){
    const el=layerElements[i],active=i===focused;
    el.classList.toggle('active',active);
    $('.workspace-content',el).inert=!active;
    el.style.opacity=active?'1':'.19';el.style.filter=active?'none':'blur(2.3px)';
    el.setAttribute('aria-hidden',String(!active));
    for(const button of el.querySelectorAll('button'))button.tabIndex=active?0:-1;
  }
  $('#workspace-navigation').innerHTML=layers.map((l,i)=>`<button data-workspace="${i}" aria-current="${i===focused}" aria-label="Fly to ${esc(l.title)} workspace">${esc(l.title)}</button>`).join('');
  $('#scene-index').textContent=String(focused+1).padStart(2,'0');
  $('#scene-coordinate').textContent=layers[focused].title.toUpperCase()+' / '+(Math.abs(layers[focused].anchor[2])/1000).toFixed(1);
}
function cameraTarget(index){const layer=layers[index];return {x:layer.anchor[0],y:layer.anchor[1],z:layer.anchor[2],yaw:layer.yaw+14,zoom:fitZ+userZoom};}
function goTo(target,duration=1450){
  if(motionPreference.matches){stage.setAttribute('aria-busy','false');Object.assign(camera,target);flight=null;renderCamera();drawEnvironment(performance.now());return;}
  stage.setAttribute('aria-busy','true');flight={from:{...camera},to:target,start:performance.now(),duration};ensureFrame();
}
function focusLayer(index,options={}){
  focused=Math.max(0,Math.min(layers.length-1,index));userZoom=0;
  if(options.node){layers[focused].selected=options.node;layers[focused].ideaSelection=null;layers[focused].tab='details';layers[focused].detailsOpen=true;renderLayer(focused);$('.inspector',layerElements[focused]).scrollTop=0;}
  updatePlaneState();goTo(cameraTarget(focused));updateZoom();
  announce(`Flying to ${layers[focused].title} workspace.`);
}
function zoom(delta){userZoom=Math.max(-900,Math.min(410,userZoom+delta));const target=flight?{...flight.to}:{...camera};target.zoom=fitZ+userZoom;goTo(target,360);updateZoom();}
function updateZoom(){const ratio=perspective/(perspective-userZoom);$('#zoom-value').textContent=Math.round(ratio*100)+'%';document.body.dataset.detail=ratio<.8?'overview':ratio>1.16?'rich':'normal';}
function resetView(){userZoom=0;goTo(cameraTarget(focused),650);updateZoom();layers[focused].pan.x=layers[focused].pan.y=0;renderLayer(focused);}
function renderCamera(){cameraElement.style.transform=`translateZ(${camera.zoom}px) rotateY(${-camera.yaw}deg) translate3d(${-camera.x}px,${-camera.y}px,${-camera.z}px)`;}
function announce(message){$('#announcement').textContent=message;}
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>{$('#toast').hidden=true;},2400);}

// All five planes remain fixed in this world. Only the camera changes position.
const groundPoints=[],groundFaces=[],dust=[];
function hash(v){const n=Math.sin(v*127.1+311.7)*43758.5453;return n-Math.floor(n);}
for(let zi=0;zi<31;zi++)for(let xi=0;xi<27;xi++)groundPoints.push({x:(xi-13)*680,y:342+hash(xi+zi*27)*27,z:2000-zi*660,sx:0,sy:0,depth:0,valid:true});
for(let zi=0;zi<30;zi++)for(let xi=0;xi<26;xi++){const a=zi*27+xi;groundFaces.push({a,b:a+1,c:a+28,d:a+27,shade:hash(a*3.4)});}
for(let i=0;i<440;i++)dust.push({x:(hash(i*1.2)-.5)*18000,y:(hash(i*2.1)-.5)*1600-240,z:2500-hash(i*3.7)*19000,size:.5+hash(i*8)*1.8,speed:.003+hash(i*5)*.009,phase:hash(i*7)*6.28});
function drawEnvironment(time){
  const w=viewportWidth,h=viewportHeight,ox=w*.5,oy=h*(mobileQuery.matches?.48:.49);
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#d5dfe4';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  const dpr=Math.min(devicePixelRatio||1,1.5);ctx.setTransform(dpr,0,0,dpr,0,0);
  const illumination=ctx.createRadialGradient(w*.48,h*.38,0,w*.48,h*.39,w*.75);illumination.addColorStop(0,'#fcffff');illumination.addColorStop(.47,'#e9f0f3');illumination.addColorStop(1,'#c3d0d8');ctx.fillStyle=illumination;ctx.fillRect(0,0,w,h);
  const yaw=camera.yaw*Math.PI/180,co=Math.cos(yaw),si=Math.sin(yaw);
  for(let i=0;i<groundPoints.length;i++){
    const p=groundPoints[i],dx=p.x-camera.x,dz=p.z-camera.z;
    const xx=co*dx-si*dz,zz=si*dx+co*dz+camera.zoom;
    p.valid=zz<perspective-60;p.depth=perspective-zz;
    const scale=perspective/p.depth;p.sx=ox+xx*scale;p.sy=oy+(p.y-camera.y)*scale;
  }
  for(let i=groundFaces.length-1;i>=0;i--){
    const f=groundFaces[i],a=groundPoints[f.a],b=groundPoints[f.b],c=groundPoints[f.c],d=groundPoints[f.d];
    if(!a.valid||!b.valid||!c.valid||!d.valid)continue;
    if((a.sx<0&&b.sx<0&&c.sx<0&&d.sx<0)||(a.sx>w&&b.sx>w&&c.sx>w&&d.sx>w)||(a.sy>h&&b.sy>h&&c.sy>h&&d.sy>h))continue;
    const fog=Math.max(.015,Math.min(.46,1400/a.depth));
    ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.lineTo(c.sx,c.sy);ctx.lineTo(d.sx,d.sy);ctx.closePath();
    ctx.fillStyle=`rgba(${174+f.shade*58},${190+f.shade*49},${200+f.shade*42},${fog*.5})`;ctx.fill();
    ctx.strokeStyle=`rgba(255,255,255,${fog*.85})`;ctx.lineWidth=.8;ctx.stroke();
    if(f.shade>.67){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(c.sx,c.sy);ctx.strokeStyle=`rgba(139,165,181,${fog*.12})`;ctx.stroke();}
  }
  // Focused light washes out the horizon while preserving near floor facets.
  const fog=ctx.createLinearGradient(0,h*.35,0,h*.89);fog.addColorStop(0,'rgba(255,255,255,.04)');fog.addColorStop(.26,'rgba(252,255,255,.57)');fog.addColorStop(1,'rgba(238,247,251,0)');ctx.fillStyle=fog;ctx.fillRect(0,h*.35,w,h*.54);
  const ambientTime=motionPreference.matches?0:time;
  for(let i=0;i<dust.length;i++){
    const p=dust[i],dx=p.x-camera.x,dz=p.z-camera.z;
    const xx=co*dx-si*dz,zz=si*dx+co*dz+camera.zoom;
    if(zz>perspective-110)continue;
    const scale=perspective/(perspective-zz),sx=ox+xx*scale,sy=oy+(p.y-camera.y+Math.sin(ambientTime*p.speed*.001+p.phase)*22)*scale;
    if(sx<0||sx>w||sy<0||sy>h)continue;
    const radius=Math.max(.35,Math.min(2.2,p.size*scale));ctx.beginPath();ctx.arc(sx,sy,radius,0,Math.PI*2);ctx.fillStyle=i%71===0?'rgba(170,58,50,.31)':'rgba(255,255,255,.84)';ctx.fill();
    if(radius>1.1){ctx.beginPath();ctx.arc(sx,sy,radius*3,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.13)';ctx.fill();}
  }
}
function frame(time){
  frameHandle=0;
  if(flight){
    const progress=Math.min(1,(time-flight.start)/flight.duration),ease=1-Math.pow(1-progress,4);
    camera.x=flight.from.x+(flight.to.x-flight.from.x)*ease;camera.y=flight.from.y+(flight.to.y-flight.from.y)*ease;camera.z=flight.from.z+(flight.to.z-flight.from.z)*ease;camera.yaw=flight.from.yaw+(flight.to.yaw-flight.from.yaw)*ease;camera.zoom=flight.from.zoom+(flight.to.zoom-flight.from.zoom)*ease;
    renderCamera();if(progress===1){flight=null;stage.setAttribute('aria-busy','false');}
  }
  if(time-lastDraw>32||flight){drawEnvironment(time);lastDraw=time;}
  if(!document.hidden&&(!motionPreference.matches||flight))ensureFrame();
}
function ensureFrame(){if(!frameHandle)frameHandle=requestAnimationFrame(frame);}
function resize(){
  viewportWidth=innerWidth;viewportHeight=innerHeight;perspective=mobileQuery.matches?1100:1450;
  const dpr=Math.min(devicePixelRatio||1,1.5);ctx.canvas.width=Math.round(viewportWidth*dpr);ctx.canvas.height=Math.round(viewportHeight*dpr);
  const panelWidth=mobileQuery.matches?viewportWidth-34:viewportWidth>=1500?1140:1060;
  const panelHeight=mobileQuery.matches?554:586;
  const fit=mobileQuery.matches?Math.min(1,(viewportHeight-205)/panelHeight):Math.min(1,(viewportWidth-130)/panelWidth,(viewportHeight-240)/panelHeight);
  fitZ=perspective*(1-1/Math.max(.62,fit));
  flight=null;stage.setAttribute('aria-busy','false');Object.assign(camera,cameraTarget(focused));renderCamera();drawEnvironment(performance.now());
  for(let i=0;i<layers.length;i++)renderLayer(i);updateZoom();
}

let drag=null,dragMoved=false;
stage.addEventListener('pointerdown',event=>{
  if(event.button!==0||event.target.closest('button')||event.target.closest('.inspector'))return;
  const plane=event.target.closest('.workspace');if(plane&&Number(plane.dataset.layer)!==focused)return;
  flight=null;stage.setAttribute('aria-busy','false');dragMoved=false;
  drag={x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,mode:event.target.closest('.graph-area')?'graph':'world'};
  stage.setPointerCapture(event.pointerId);stage.classList.add('dragging');
});
stage.addEventListener('pointermove',event=>{
  if(!drag)return;
  const dx=event.clientX-drag.lastX,dy=event.clientY-drag.lastY;drag.lastX=event.clientX;drag.lastY=event.clientY;
  if(Math.abs(event.clientX-drag.x)+Math.abs(event.clientY-drag.y)>4)dragMoved=true;
  if(drag.mode==='graph'){
    const pan=layers[focused].pan;pan.x=Math.max(-180,Math.min(180,pan.x+dx));pan.y=Math.max(mobileQuery.matches?-310:-120,Math.min(110,pan.y+dy));
    $('.graph-viewport',layerElements[focused]).style.transform=`translate(${pan.x}px,${pan.y}px)`;
  }else{const multiplier=(perspective-camera.zoom)/perspective;camera.x-=dx*multiplier;camera.y-=dy*multiplier;renderCamera();drawEnvironment(performance.now());}
});
function endDrag(){drag=null;stage.classList.remove('dragging');setTimeout(()=>{dragMoved=false;},0);}
stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
stage.addEventListener('wheel',event=>{if(event.target.closest('.inspector'))return;event.preventDefault();zoom(-Math.sign(event.deltaY)*56);},{passive:false});
$('#workspace-navigation').addEventListener('click',event=>{const b=event.target.closest('[data-workspace]');if(b)focusLayer(Number(b.dataset.workspace));});
$('#zoom-in').addEventListener('click',()=>zoom(120));$('#zoom-out').addEventListener('click',()=>zoom(-120));$('#reset-view').addEventListener('click',resetView);
function renderTrace(){
  $('#trace-tray').hidden=!traceActive;document.body.classList.toggle('trace-active',traceActive);$('#trace-button').setAttribute('aria-pressed',String(traceActive));
  $('#trace-steps').innerHTML=layers.map((layer,i)=>`<button data-trace="${i}" aria-current="${i===traceIndex}">${esc(layer.title)}</button>`).join('');
  $('#next-trace').innerHTML=traceIndex===4?'Start again <span aria-hidden="true">↺</span>':'Next workspace <span aria-hidden="true">→</span>';
  for(let i=0;i<layers.length;i++)renderLayer(i);
}
function traceStep(index){traceIndex=index;renderTrace();focusLayer(index,{node:traceNodeIds[index]});}
$('#trace-button').addEventListener('click',()=>{traceActive=!traceActive;if(traceActive)traceStep(0);else renderTrace();});
$('#close-trace').addEventListener('click',()=>{traceActive=false;renderTrace();});
$('#trace-steps').addEventListener('click',event=>{const b=event.target.closest('[data-trace]');if(b)traceStep(Number(b.dataset.trace));});
$('#next-trace').addEventListener('click',()=>traceStep((traceIndex+1)%5));
$('#help-button').addEventListener('click',()=>{$('#help').hidden=!$('#help').hidden;});$('#close-help').addEventListener('click',()=>{$('#help').hidden=true;$('#help-button').focus();});
document.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.target.matches('input,textarea,[contenteditable]'))return;
  if(event.key==='ArrowRight'){event.preventDefault();focusLayer((focused+1)%5);}
  else if(event.key==='ArrowLeft'){event.preventDefault();focusLayer((focused+4)%5);}
  else if(event.key==='+'||event.key==='='){event.preventDefault();zoom(120);}
  else if(event.key==='-'){event.preventDefault();zoom(-120);}
  else if(event.key==='0'){event.preventDefault();resetView();}
  else if(event.key==='Escape'){$('#help').hidden=true;traceActive=false;layers[focused].detailsOpen=false;renderTrace();}
});
window.addEventListener('resize',resize);
motionPreference.addEventListener('change',()=>{if(motionPreference.matches&&flight){Object.assign(camera,flight.to);flight=null;stage.setAttribute('aria-busy','false');renderCamera();}drawEnvironment(performance.now());ensureFrame();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)ensureFrame();});

$('#repository-button').addEventListener('click',()=>{
  repositoryMode=!repositoryMode;document.body.dataset.projection=repositoryMode?'repository':'portal';traceActive=false;
  layers=repositoryMode?repositoryLayers:portalLayers;
  $('#repository-button').setAttribute('aria-pressed',String(repositoryMode));
  $('#trace-button').hidden=repositoryMode;$('#trace-button').setAttribute('aria-pressed','false');
  $('#trace-tray').hidden=true;document.body.classList.remove('trace-active');
  $('.model-label').innerHTML=repositoryMode?'Repository evidence':'Source model';
  $('.prototype-note').textContent=repositoryMode?'Repository evidence · browser local · no deployed backend':'Interactive concept · Authored Portal model · no live telemetry';
  buildPlanes();resize();updateZoom();
});
buildPlanes();resize();updateZoom();ensureFrame();
window.portalSpatial = {focusWorkspace:id=>{const index=layers.findIndex(l=>l.id===id);if(index>=0)focusLayer(index);},getState:()=>({workspace:layers[focused].id,node:layers[focused].selected,camera:{...camera},trace:traceActive,reducedMotion:motionPreference.matches})};
