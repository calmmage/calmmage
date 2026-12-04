// Browser-local human plans; model suggestions are authored, never claimed as AI output.
export const PLAN_KEY = 'portal-spatial-plans-v1';
export function suggestionsFor(layerId, node) {
  const themes = [
    ['feature', `Extend ${node.title}`, `Explore an additional outcome for ${node.title}: ${node.output}.`],
    ['housekeeping', `Document ${node.title}`, `Record ownership for ${node.title} and the contract from ${node.input} to ${node.output}.`],
    [node.kind.toLowerCase().includes('memory')?'refactor':'healing', node.kind.toLowerCase().includes('memory')?`Replace volatile ${node.title}`:`Recover ${node.title}`, `Design and verify a recovery path for ${node.title}. No failure is currently observed.`]
  ];
  return themes.map(([type,title,description])=>({id:`idea-${layerId}-${node.id}-${type}`,title,type,description,input:node.input,output:type==='feature'?`A new ${node.output} outcome`:'A reviewed change'}));
}
export function loadPlans(storage, layers, key=PLAN_KEY) {
  try {
    const value=JSON.parse(storage.getItem(key)||'{}');
    if(value.version!==1 || !value.plans || typeof value.plans!=='object')return {};
    return Object.fromEntries(layers.map(layer=>{
      const valid=new Map(layer.nodes.flatMap(n=>suggestionsFor(layer.id,n).map(s=>[s.id,n.id])));
      const plans=Array.isArray(value.plans[layer.id])?value.plans[layer.id]:[];
      const seen=new Set();
      return [layer.id,plans.filter(p=>p && valid.get(p.id)===p.sourceNode && !seen.has(p.id) && seen.add(p.id)).map(({id,sourceNode})=>({id,sourceNode}))];
    }));
  } catch {return {};}
}
export function savePlans(storage,layers,key=PLAN_KEY) {
  try {storage.setItem(key,JSON.stringify({version:1,plans:Object.fromEntries(layers.map(l=>[l.id,l.accepted]))}));return true;}
  catch {return false;}
}
