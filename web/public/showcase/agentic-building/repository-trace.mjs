// Source inventory inspected from actual Git blobs; relationships are explicit calls/selectors/shared state.
export const repositoryProjection = [
  {
    "title": "Sales",
    "subtitle": "Human vision · no sales adapter",
    "selected": "sales-gap",
    "nodes": [
      {
        "id": "sales-gap",
        "title": "Sales integration",
        "kind": "Not implemented",
        "file": null,
        "line": null,
        "description": "The human vision requires real sales-to-feature evidence. This repository contains no implemented CRM, acquisition or revenue adapter. The historical Portal funnel is illustrative, not proof of sales integration.",
        "input": "Human vision",
        "output": "Unconnected",
        "snippet": "",
        "icon": "document",
        "repository": true,
        "unimplemented": true,
        "links": []
      }
    ],
    "edges": []
  },
  {
    "title": "Product / UX",
    "subtitle": "Implemented workspace interactions",
    "selected": "plan-ui",
    "nodes": [
      {
        "id": "plan-ui",
        "title": "Save a plan",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 174,
        "description": "The inspector renders a Save to plan control for authored suggestions. This is implemented UI, not a sales conversion or an agent run.",
        "input": "User action / source contract",
        "output": "Save action",
        "snippet": "  const detailContent=layer.tab==='source'?`${n.file?'<p class=\"source-explainer\">Illustrative code sketch</p>':''}<pre class=\"source-code\">${esc(n.snippet|| (n.file?'Historical reference: '+n.file+'\\n\\n'+n.description:'Authored proposal. No code changes have been made.'))}</pre>${sourceLink}<p class=\"source-explainer\">${n.file?'Portal code and runtime have not been reverified in this checkout. The GitHub link opens the actual POC model at its preserved commit.':'Plans are saved in this browser only. They do not launch agents or change source.'}</p>`:`<div class=\"detail-row\"><span>Input</span><span>${esc(n.input||'Selected node')}</span></div><div class=\"detail-row\"><span>Output</span><span>${esc(n.output||'A proposed change')}</span></div><div class=\"detail-row\"><span>Evidence</span><span>${n.file?'Historical source model':planned?'Your saved plan · not built':'Authored proposal'}</span></div>${sourceLink}${relations}${n.proposal?`<button class=\"add-idea\" data-action=\"${planned?'remove-idea':'add-idea'}\" style=\"--suggestion:${colors[n.type]}\">${planned?'Remove from plan':'Save to plan'}</button>`:`<h4 class=\"detail-section-label\">Possible next connections · authored</h4><div class=\"detail-suggestions\">${suggestions.map(s=>`<button class=\"detail-suggestion\" style=\"--suggestion:${colors[s.type]}\" data-idea=\"${s.id}\"><i></i><span>${esc(s.title)}<small>${s.type} · ${layer.accepted.some(a=>a.id===s.id)?'planned':'proposal'}</small></span></button>`).join('')}</div>`}`;\n  return `<button class=\"icon-button inspector-close\" data-action=\"close-detail\" aria-label=\"Close node details\">×</button><div class=\"inspector-top\"><h3>${esc(n.title)}</h3><span class=\"detail-type\">${planned?'Planned':n.proposal?'Proposal':'Model node'}</span></div><p class=\"detail-description\">${esc(n.description)}</p><div class=\"inspector-tabs\" role=\"tablist\" aria-label=\"Node information\"><button class=\"inspector-tab\" role=\"tab\" data-tab=\"details\" aria-selected=\"${layer.tab==='details'}\">Details</button><button class=\"inspector-tab\" role=\"tab\" data-tab=\"source\" aria-selected=\"${layer.tab==='source'}\">${n.proposal?'Context':'Source'}</button></div><div class=\"detail-content\">${detailContent}</div>`;\n}",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": [
          {
            "plane": 2,
            "node": "plan-handler",
            "label": "Save control → delegated click handler"
          }
        ]
      },
      {
        "id": "zoom-ui",
        "title": "Explore detail",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 332,
        "description": "The zoom control binds a real click listener to zoom(120).",
        "input": "User action / source contract",
        "output": "Zoom input",
        "snippet": "$('#zoom-in').addEventListener('click',()=>zoom(120));$('#zoom-out').addEventListener('click',()=>zoom(-120));$('#reset-view').addEventListener('click',resetView);\nfunction renderTrace(){\n  $('#trace-tray').hidden=!traceActive;document.body.classList.toggle('trace-active',traceActive);$('#trace-button').setAttribute('aria-pressed',String(traceActive));",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": [
          {
            "plane": 2,
            "node": "zoom",
            "label": "Click listener calls zoom(120)"
          }
        ]
      },
      {
        "id": "nav-ui",
        "title": "Navigate planes",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 331,
        "description": "The workspace navigation listener reads data-workspace and calls focusLayer.",
        "input": "User action / source contract",
        "output": "Destination workspace",
        "snippet": "$('#workspace-navigation').addEventListener('click',event=>{const b=event.target.closest('[data-workspace]');if(b)focusLayer(Number(b.dataset.workspace));});\n$('#zoom-in').addEventListener('click',()=>zoom(120));$('#zoom-out').addEventListener('click',()=>zoom(-120));$('#reset-view').addEventListener('click',resetView);\nfunction renderTrace(){",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": [
          {
            "plane": 2,
            "node": "focus",
            "label": "Click listener calls focusLayer"
          }
        ]
      }
    ],
    "edges": []
  },
  {
    "title": "Frontend",
    "subtitle": "Actual event and camera code",
    "selected": "plan-handler",
    "nodes": [
      {
        "id": "plan-handler",
        "title": "Plan click handler",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 214,
        "description": "The handler updates the selected layer plan and calls savePlans(planStorage,layers). A browser round-trip was tested.",
        "input": "User action / source contract",
        "output": "Browser plan mutation",
        "snippet": "    case 'remove-idea':{const n=getSelected(layer);if(button.dataset.action==='remove-idea')layer.accepted=layer.accepted.filter(a=>a.id!==n.id);else if(!layer.accepted.some(a=>a.id===n.id))layer.accepted.push({id:n.id,sourceNode:n.sourceNode});const saved=savePlans(planStorage,layers);renderLayer(index);toast(saved?'Plan saved in this browser · no code changes':'Storage unavailable · plan kept until reload');break;}\n  }\n}",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": [
          {
            "plane": 3,
            "node": "save",
            "label": "Calls savePlans"
          }
        ]
      },
      {
        "id": "focus",
        "title": "Focus workspace",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 235,
        "description": "focusLayer computes a destination and calls goTo(cameraTarget(focused)).",
        "input": "User action / source contract",
        "output": "Camera target",
        "snippet": "function focusLayer(index,options={}){\n  focused=Math.max(0,Math.min(layers.length-1,index));userZoom=0;\n  if(options.node){layers[focused].selected=options.node;layers[focused].ideaSelection=null;layers[focused].tab='details';renderLayer(focused);}",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": [
          {
            "plane": 2,
            "node": "flight",
            "label": "Calls goTo(cameraTarget)"
          }
        ]
      },
      {
        "id": "flight",
        "title": "Camera flight",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 231,
        "description": "goTo sets flight endpoints; the animation frame interpolates camera coordinates. Reduced motion takes the direct path.",
        "input": "User action / source contract",
        "output": "Camera state",
        "snippet": "function goTo(target,duration=1450){\n  if(motionPreference.matches){Object.assign(camera,target);flight=null;renderCamera();drawEnvironment(performance.now());return;}\n  flight={from:{...camera},to:target,start:performance.now(),duration};ensureFrame();",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": [
          {
            "plane": 4,
            "node": "render",
            "label": "Animation frame calls renderCamera"
          }
        ]
      },
      {
        "id": "zoom",
        "title": "Zoom controller",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 241,
        "description": "zoom changes camera depth and calls updateZoom.",
        "input": "User action / source contract",
        "output": "Depth + detail state",
        "snippet": "function zoom(delta){userZoom=Math.max(-900,Math.min(410,userZoom+delta));const target=flight?{...flight.to}:{...camera};target.zoom=fitZ+userZoom;goTo(target,360);updateZoom();}\nfunction updateZoom(){const ratio=perspective/(perspective-userZoom);$('#zoom-value').textContent=Math.round(ratio*100)+'%';document.body.dataset.detail=ratio<.8?'overview':ratio>1.16?'rich':'normal';}\nfunction resetView(){userZoom=0;goTo(cameraTarget(focused),650);updateZoom();layers[focused].pan.x=layers[focused].pan.y=0;renderLayer(focused);}",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": [
          {
            "plane": 2,
            "node": "detail",
            "label": "Calls updateZoom"
          }
        ]
      },
      {
        "id": "detail",
        "title": "Semantic detail",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 242,
        "description": "updateZoom sets body.dataset.detail for CSS to render overview, normal or rich content.",
        "input": "User action / source contract",
        "output": "CSS detail selector",
        "snippet": "function updateZoom(){const ratio=perspective/(perspective-userZoom);$('#zoom-value').textContent=Math.round(ratio*100)+'%';document.body.dataset.detail=ratio<.8?'overview':ratio>1.16?'rich':'normal';}\nfunction resetView(){userZoom=0;goTo(cameraTarget(focused),650);updateZoom();layers[focused].pan.x=layers[focused].pan.y=0;renderLayer(focused);}\nfunction renderCamera(){cameraElement.style.transform=`translateZ(${camera.zoom}px) rotateY(${-camera.yaw}deg) translate3d(${-camera.x}px,${-camera.y}px,${-camera.z}px)`;}",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": [
          {
            "plane": 4,
            "node": "semantic-css",
            "label": "Writes body detail attribute consumed by CSS"
          }
        ]
      }
    ],
    "edges": [
      [
        1,
        2
      ],
      [
        3,
        4
      ]
    ]
  },
  {
    "title": "Browser logic",
    "subtitle": "Local functions · no backend service",
    "selected": "save",
    "nodes": [
      {
        "id": "save",
        "title": "Serialize plan",
        "kind": "Implemented",
        "file": "pocs/v3-web/model.mjs",
        "line": 23,
        "description": "This is browser-local application logic. It writes a versioned JSON plan to the supplied storage; it is not a backend service.",
        "input": "User action / source contract",
        "output": "Versioned JSON",
        "snippet": "export function savePlans(storage,layers) {\n  try {storage.setItem(PLAN_KEY,JSON.stringify({version:1,plans:Object.fromEntries(layers.map(l=>[l.id,l.accepted]))}));return true;}\n  catch {return false;}",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": [
          {
            "plane": 4,
            "node": "storage",
            "label": "Calls storage.setItem"
          }
        ]
      },
      {
        "id": "load",
        "title": "Validate saved plan",
        "kind": "Implemented",
        "file": "pocs/v3-web/model.mjs",
        "line": 11,
        "description": "loadPlans parses versioned data and rejects unknown source IDs, duplicates and malformed storage.",
        "input": "User action / source contract",
        "output": "Validated local plans",
        "snippet": "export function loadPlans(storage, layers) {\n  try {\n    const value=JSON.parse(storage.getItem(PLAN_KEY)||'{}');",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": []
      },
      {
        "id": "suggest",
        "title": "Author proposals",
        "kind": "Implemented",
        "file": "pocs/v3-web/model.mjs",
        "line": 3,
        "description": "These deterministic templates use node input/output context. No model provider or live agent executes.",
        "input": "User action / source contract",
        "output": "Three authored proposals",
        "snippet": "export function suggestionsFor(layerId, node) {\n  const themes = [\n    ['feature', `Extend ${node.title}`, `Explore an additional outcome for ${node.title}: ${node.output}.`],",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": []
      }
    ],
    "edges": [
      [
        1,
        2
      ]
    ]
  },
  {
    "title": "Runtime",
    "subtitle": "Actual browser storage and rendering",
    "selected": "storage",
    "nodes": [
      {
        "id": "storage",
        "title": "Local browser storage",
        "kind": "Implemented",
        "file": "pocs/v3-web/model.mjs",
        "line": 24,
        "description": "The actual storage boundary is localStorage in this browser origin. Tests cover reload persistence and denied storage. No server or database is connected.",
        "input": "User action / source contract",
        "output": "Origin-local storage",
        "snippet": "  try {storage.setItem(PLAN_KEY,JSON.stringify({version:1,plans:Object.fromEntries(layers.map(l=>[l.id,l.accepted]))}));return true;}\n  catch {return false;}\n}",
        "icon": "function",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": [
          {
            "plane": 3,
            "node": "load",
            "label": "Reload reads and validates the same key"
          }
        ]
      },
      {
        "id": "css",
        "title": "Glass plane transform",
        "kind": "Implemented",
        "file": "pocs/v3-web/styles.css",
        "line": 8,
        "description": "CSS perspective and preserve-3d place the workspace panels in the shared world.",
        "input": "User action / source contract",
        "output": "Upright spatial panels",
        "snippet": ".stage{position:absolute;inset:0;perspective:1450px;perspective-origin:50% 49%;overflow:hidden;touch-action:none;cursor:grab}.stage.dragging{cursor:grabbing}.camera{position:absolute;left:50%;top:49%;width:0;height:0;transform-style:preserve-3d}.plane-wrap{position:absolute;width:0;height:0;transform-style:preserve-3d}.workspace{width:1060px;height:586px;position:absolute;left:-530px;top:-293px;border-radius:11px;background:rgba(245,251,253,.26);backdrop-filter:blur(13px) saturate(1.25);-webkit-backdrop-filter:blur(13px) saturate(1.25);box-shadow:0 32px 50px -34px rgba(50,80,92,.48),inset 1px 1px 1px rgba(255,255,255,.98),inset -1px -1px 2px rgba(255,255,255,.8);backface-visibility:hidden;transform-style:flat;transition:opacity .7s var(--ease),filter .7s var(--ease);cursor:default;isolation:isolate}.workspace::before{content:\"\";position:absolute;inset:0;border-radius:inherit;border:1px solid rgba(255,255,255,.96);pointer-events:none;z-index:3;box-shadow:inset 3px 0 3px rgba(232,253,255,.9),inset -2px 0 3px rgba(142,184,210,.65)}.workspace::after{content:\"\";position:absolute;inset:-2px;border-radius:12px;pointer-events:none;z-index:-1;background:linear-gradient(111deg,rgba(255,255,255,.85) 0%,rgba(255,255,255,0) 4%,rgba(255,255,255,0) 73%,rgba(255,255,255,.9) 91%,rgba(220,237,247,.28));mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;padding:2px;filter:drop-shadow(0 0 5px rgba(250,255,255,.8))}.glass-caustic{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}.glass-caustic::before{content:\"\";position:absolute;width:20%;height:180%;top:-40%;left:73%;transform:rotate(33deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.31) 48%,rgba(255,255,255,.6) 50%,transparent 53%);filter:blur(2px)}.glass-caustic::after{content:\"\";position:absolute;left:6%;right:20%;top:-2px;height:2px;background:linear-gradient(90deg,transparent,white,rgba(255,255,255,.3));box-shadow:0 1px 7px rgba(255,255,255,.9)}.workspace:not(.active){cursor:pointer}.workspace:not(.active) .workspace-content{pointer-events:none}.workspace:not(.active) .workspace-footer{opacity:.7}.workspace-header{height:86px;display:flex;align-items:center;justify-content:space-between;padding:21px 28px;border-bottom:1px solid rgba(255,255,255,.84);position:relative;background:rgba(255,255,255,.11);border-radius:11px 11px 0 0}.workspace-header::before{content:\"\";position:absolute;left:28px;top:0;width:54px;height:2px;background:var(--red)}.workspace-heading{display:flex;align-items:center;gap:18px}.workspace-heading h1,.workspace-heading h2{font-family:Barlow,sans-serif;font-weight:400;font-size:39px;letter-spacing:.008em;margin:0;line-height:1}.workspace-subtitle{font-size:11px;letter-spacing:.025em;color:#5e737e;max-width:155px;line-height:1.55;border-left:1px solid rgba(102,132,145,.32);padding-left:18px}.workspace-header-actions{display:flex;align-items:center;gap:18px}.workspace-position{font-size:11px;letter-spacing:.07em;color:#566f7c;font-variant-numeric:tabular-nums}.workspace-header-actions .icon-button{font-size:15px;border:1px solid rgba(90,120,135,.22);width:29px;height:29px}.workspace-content{display:grid;grid-template-columns:minmax(0,1fr) 280px;height:455px}.graph-area{position:relative;min-width:0;overflow:hidden;background-image:radial-gradient(rgba(95,125,139,.24) .6px,transparent .7px);background-size:17px 17px;touch-action:none}.graph-area::after{content:\"\";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 60px rgba(243,249,251,.38)}.graph-viewport{position:absolute;inset:0;transform-origin:0 0;z-index:1}.graph-edges{position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible;pointer-events:none}.edge{fill:none;stroke:rgba(89,112,122,.48);stroke-width:1.05;transition:stroke .25s,opacity .25s}.edge.trace-edge{stroke:var(--red-light);stroke-width:1.7}.edge.suggestion-edge{stroke-dasharray:3 5;stroke-opacity:.4}.edge-label{font:9px Arial,sans-serif;fill:#70838c}.graph-node{position:absolute;width:142px;height:59px;border:1px solid rgba(107,132,144,.39);border-radius:3px;background:rgba(250,254,255,.59);box-shadow:inset 0 1px 0 rgba(255,255,255,.94);padding:4px 7px 4px 30px;text-align:left;display:flex;justify-content:center;flex-direction:column;isolation:isolate;transition:background .2s,border-color .2s,transform .2s var(--ease);color:#354852}.graph-node:hover{background:rgba(255,255,255,.95);border-color:#718d9b;transform:translateY(-2px)}.graph-node.selected{border-color:rgba(181,54,47,.76);background:rgba(255,252,248,.84)}.graph-node.selected::after{content:\"\";position:absolute;top:-1px;left:12px;width:25px;height:2px;background:var(--red)}.graph-node.traced{border-color:rgba(181,54,47,.56)}.node-icon{position:absolute;left:10px;top:18px;width:17px;height:17px;fill:none;stroke:#647f8c;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}.selected .node-icon{stroke:var(--red)}.node-title{font-family:Barlow,sans-serif;font-size:17px;font-weight:500;line-height:1;letter-spacing:.01em;white-space:normal;overflow-wrap:normal;max-height:2em;overflow:hidden;text-wrap:balance}.node-kind{font-size:11px;letter-spacing:.015em;margin-top:3px;color:#526d7b;white-space:nowrap;line-height:1;overflow:hidden;text-overflow:ellipsis;max-width:100%}.port{position:absolute;width:5px;height:5px;border:1px solid #78909c;background:#f4fafc;border-radius:50%;top:50%;margin-top:-2px}.port.in{left:-3px}.port.out{right:-3px}.node-id{position:absolute;left:3px;top:-13px;color:#5c7582;font-size:11px;letter-spacing:.04em;opacity:.7}.graph-node.suggestion{border-style:dashed;background:rgba(246,251,255,.13);color:var(--suggestion);border-color:color-mix(in srgb,var(--suggestion) 43%,transparent);opacity:.5;padding-left:27px}.graph-node.suggestion:hover{opacity:1;background:rgba(255,255,255,.55)}.suggestion .node-kind,.suggestion .node-icon{color:var(--suggestion);stroke:var(--suggestion)}.suggestion .node-title{font-size:16px}.suggestion .node-icon{left:7px;width:13px}.suggestion .port{border-color:var(--suggestion)}.graph-node.accepted{border-color:var(--suggestion);background:rgba(255,255,255,.7);opacity:1}.possibilities-label{position:absolute;left:33px;top:353px;font-size:11px;text-transform:uppercase;letter-spacing:.18em;color:#5d7482}.graph-mini-label{position:absolute;left:20px;top:15px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#536b79}.graph-pan-hint{position:absolute;left:22px;bottom:12px;font-size:11px;color:#526d7d;letter-spacing:.03em}\n.inspector{border-left:1px solid rgba(255,255,255,.8);background:rgba(248,253,255,.32);position:relative;overflow:auto;scrollbar-width:thin;scrollbar-color:#a9bac3 transparent;padding:23px 23px 18px;font-size:11px}.inspector::-webkit-scrollbar{width:4px}.inspector::-webkit-scrollbar-thumb{background:#a9bac3}.inspector-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.inspector h3{font-family:Barlow,sans-serif;font-size:27px;line-height:1.1;font-weight:400;margin:0}.detail-type{font-size:11px;color:#526b79;text-transform:uppercase;letter-spacing:.11em}.inspector-close{display:none}.detail-description{font-size:12px;line-height:1.65;color:#536e7b;margin:16px 0 20px}.inspector-tabs{display:flex;gap:19px;border-bottom:1px solid rgba(101,130,144,.24);margin-bottom:18px}.inspector-tab{border:0;background:none;padding:0 0 9px;font-size:11px;color:#536d7c;position:relative}.inspector-tab[aria-selected=true]{color:var(--ink)}.inspector-tab[aria-selected=true]::after{content:\"\";height:1px;background:var(--red);position:absolute;bottom:-1px;left:0;right:0}.detail-row{display:flex;justify-content:space-between;gap:13px;line-height:1.5;margin:9px 0;color:#3f5967;font-size:11px}.detail-row>span:first-child{color:#566f7c;flex:none}.detail-row>span:last-child{text-align:right}.source-button{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:100%;width:100%;border:0;border-top:1px solid rgba(115,143,158,.2);background:none;text-align:left;padding:13px 0 0;margin-top:16px;font-size:11px;color:#4c7185}.source-button svg{width:12px;height:12px}.source-button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.source-button:hover{color:var(--red)}.detail-section-label{font-size:11px;font-weight:400;margin:22px 0 11px}.detail-suggestions{display:flex;flex-direction:column;gap:10px}.detail-suggestion{display:flex;gap:8px;align-items:start;line-height:1.35;color:#536e7b;font-size:11px;border:0;padding:0;text-align:left;background:transparent}.detail-suggestion>i{width:4px;height:4px;flex:none;border:1px solid var(--suggestion);transform:rotate(45deg);margin-top:4px}.detail-suggestion:hover{color:var(--suggestion)}.detail-suggestion span{display:block}.detail-suggestion small{display:block;font-size:11px;color:#5a7381;margin-top:3px}.source-code{white-space:pre-wrap;overflow-wrap:anywhere;font:9px/1.8 ui-monospace,monospace;margin:0;color:#496d80;background:rgba(219,235,244,.25);padding:11px;border-radius:3px}.source-explainer{font-size:11px;line-height:1.6;color:#506b7d;margin-top:12px}.add-idea{border:1px solid var(--suggestion);background:rgba(255,255,255,.3);width:100%;padding:9px;margin-top:18px;font-size:11px;color:var(--suggestion)}.workspace-footer{height:45px;border-top:1px solid rgba(255,255,255,.75);display:flex;align-items:center;justify-content:space-between;padding:0 24px;color:#536d7c;font-size:11px;letter-spacing:.02em}.legend{display:flex;gap:15px}.legend span{display:flex;align-items:center;gap:5px}.legend i{width:4px;height:4px;transform:rotate(45deg);background:var(--suggestion)}.source-caption{display:flex;gap:6px;align-items:center}.source-caption svg{height:12px;width:12px;fill:none;stroke:currentColor;stroke-width:1.1}.mobile-detail-toggle{display:none}\n.scene-coordinate{position:fixed;top:46%;left:34px;display:flex;align-items:center;gap:11px;writing-mode:vertical-rl;pointer-events:none;color:#8ba0aa;font-size:11px;letter-spacing:.15em}.scene-coordinate>span:first-child{font-family:Barlow;font-size:29px;letter-spacing:0;color:#7e959f;writing-mode:horizontal-tb}.coordinate-line{height:54px;width:1px;background:#b8c7ce}.world-navigation{position:fixed;left:38px;right:38px;bottom:44px;display:flex;justify-content:space-between;align-items:center;z-index:20;gap:18px}.movement-hint{display:flex;align-items:center;gap:10px;font-size:11px;color:#586f7b;white-space:nowrap}.movement-hint svg{width:15px;height:15px;stroke:#6c8794;fill:none;stroke-width:1}.hint-separator{margin:0 6px;color:#99abb4}#workspace-navigation{display:flex;align-items:center;gap:3px;position:absolute;left:50%;transform:translateX(-50%);background:rgba(244,251,254,.4);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.73);box-shadow:inset 0 -1px rgba(120,151,167,.22);padding:5px 9px}#workspace-navigation button{border:0;background:transparent;font-family:Barlow,sans-serif;font-size:17px;letter-spacing:.02em;padding:8px 17px;position:relative;color:#536d7b;white-space:nowrap;transition:color .2s,background .2s}#workspace-navigation button:hover{background:rgba(255,255,255,.36);color:#3d5766}#workspace-navigation button[aria-current=true]{color:var(--red)}#workspace-navigation button[aria-current=true]::after{content:\"\";position:absolute;bottom:-5px;height:1px;left:16px;right:16px;background:var(--red)}.view-controls{display:flex;align-items:center;border:1px solid rgba(255,255,255,.6);background:rgba(249,253,255,.3);backdrop-filter:blur(10px);height:31px;margin-left:auto}.view-controls button{font-family:Barlow;font-size:20px;height:29px}.view-controls #reset-view{font-family:Arial,sans-serif;font-size:11px;background:transparent;border:0;padding:0 4px;min-width:36px;color:#577382;font-variant-numeric:tabular-nums}.prototype-note{position:fixed;bottom:15px;left:0;right:0;text-align:center;font-size:11px;letter-spacing:.025em;color:#526b79;pointer-events:none}.trace-tray{position:fixed;z-index:22;left:50%;bottom:110px;transform:translateX(-50%);display:flex;align-items:center;gap:18px;padding:8px 9px 8px 18px;border:1px solid rgba(255,255,255,.9);background:rgba(246,252,255,.86);backdrop-filter:blur(12px);white-space:nowrap;box-shadow:0 10px 25px -20px #557787}.trace-title{font-family:Barlow;font-size:19px;color:var(--red);padding-right:15px;border-right:1px solid rgba(133,162,177,.3)}#trace-steps{display:flex;gap:11px;align-items:center}#trace-steps button{background:none;border:0;padding:7px 0;font-size:11px;color:#506b7d}#trace-steps button+button::before{content:\"→\";margin-right:11px;color:#a0b5c2}#trace-steps button[aria-current=true]{color:var(--red)}#next-trace{font-size:11px;background:none;border:1px solid rgba(159,179,190,.5);padding:9px 12px;margin-left:5px}#next-trace span{margin-left:7px}.trace-tray .icon-button{font-size:17px;width:23px}.help-popover{position:fixed;z-index:50;top:86px;right:37px;width:315px;padding:25px;background:rgba(248,253,255,.96);border:1px solid white;box-shadow:0 14px 35px -20px rgba(68,99,115,.5);backdrop-filter:blur(20px)}.help-popover>.icon-button{position:absolute;right:8px;top:6px}.help-popover h2{font:400 25px Barlow;margin:0 0 14px}.help-popover p{font-size:12px;line-height:1.7;color:#536b79}.help-popover dl{font-size:12px;display:grid;grid-template-columns:1fr 1fr;gap:12px 10px;margin-top:22px}.help-popover dd{margin:0;color:#506b7d}.help-popover .quiet{font-size:11px;margin:22px 0 0}.toast{position:fixed;z-index:60;left:50%;bottom:105px;transform:translateX(-50%);padding:11px 20px;font-size:11px;color:#405e6f;background:rgba(255,255,255,.95);border:1px solid white;box-shadow:0 8px 25px -16px #4e7288}",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": []
      },
      {
        "id": "render",
        "title": "Render camera transform",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 244,
        "description": "The transform uses camera.zoom, yaw and x/y/z. frame invokes this function while a flight is active.",
        "input": "User action / source contract",
        "output": "DOM transform",
        "snippet": "function renderCamera(){cameraElement.style.transform=`translateZ(${camera.zoom}px) rotateY(${-camera.yaw}deg) translate3d(${-camera.x}px,${-camera.y}px,${-camera.z}px)`;}\nfunction announce(message){$('#announcement').textContent=message;}\nfunction toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>{$('#toast').hidden=true;},2400);}",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": [
          {
            "plane": 4,
            "node": "css",
            "label": "Writes camera style.transform"
          },
          {
            "plane": 4,
            "node": "canvas",
            "label": "Both consume the same camera state"
          }
        ]
      },
      {
        "id": "canvas",
        "title": "Project floor and dust",
        "kind": "Implemented",
        "file": "pocs/v3-web/app.js",
        "line": 254,
        "description": "The canvas renderer reads the same camera coordinates as the DOM planes. This is shared state, not a network dependency.",
        "input": "User action / source contract",
        "output": "Canvas environment",
        "snippet": "function drawEnvironment(time){\n  const w=viewportWidth,h=viewportHeight,ox=w*.5,oy=h*(mobileQuery.matches?.48:.49);\n  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#d5dfe4';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);",
        "icon": "function",
        "repository": true,
        "commit": "194e955427c52ebe2210ee98b6abed8297667a7f",
        "published": true,
        "links": []
      },
      {
        "id": "semantic-css",
        "title": "Node detail rules",
        "kind": "Implemented",
        "file": "pocs/v3-web/styles.css",
        "line": 19,
        "description": "CSS selectors consume the body detail attribute: overview hides metadata, rich shows the output contract.",
        "input": "body.dataset.detail",
        "output": "Node content density",
        "snippet": "body[data-detail=\"overview\"] .node-kind,body[data-detail=\"overview\"] .node-id,body[data-detail=\"overview\"] .port{visibility:hidden}\nbody[data-detail=\"overview\"] .graph-node{border-color:transparent;background:rgba(255,255,255,.24);box-shadow:none}\nbody[data-detail=\"overview\"] .graph-node.selected{border-color:rgba(181,54,47,.5)}",
        "icon": "document",
        "repository": true,
        "commit": "11712b3c8b024f8a63d2d74fb3d85accccb48707",
        "published": false,
        "links": []
      }
    ],
    "edges": [
      [
        2,
        1
      ]
    ]
  }
];
