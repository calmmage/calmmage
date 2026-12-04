// Exact Manifold Edge-Split + Triangle-Fan Vertex Unzipping Cloth Cutter
// Direct port & enhancement of NotchBanner's Nov 28 cutting engine:
// Slices cleanly along the exact freehand scissor line — ZERO jagged grid holes,
// ZERO deleted material, smooth curved/diagonal cuts, and automatic detached-piece release.

const EDGE_STRIDE = 65536;
const MAX_TOTAL_NODES = 42000;

function edgeKey(a, b) {
  return a < b ? a * EDGE_STRIDE + b : b * EDGE_STRIDE + a;
}

function edgeEndpoints(key) {
  const a = Math.floor(key / EDGE_STRIDE);
  return [a, key - a * EDGE_STRIDE];
}

function cross2(ax, ay, bx, by) {
  return ax * by - ay * bx;
}

function pointSegDistSq(px, py, ax, ay, bx, by) {
  const abx = bx - ax, aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 1e-12) return (px - ax) ** 2 + (py - ay) ** 2;
  const proj = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / lenSq));
  const dx = px - (ax + abx * proj);
  const dy = py - (ay + aby * proj);
  return dx * dx + dy * dy;
}

function splitNode(sim, i, j, u) {
  const w = 1 - u;
  const ni = sim.nodes[i], nj = sim.nodes[j];
  const fixed = ni.fixed && nj.fixed;
  let lm;
  if (ni.looseInvMass === 0 && nj.looseInvMass === 0) lm = 0;
  else if (ni.looseInvMass === 0) lm = nj.looseInvMass;
  else if (nj.looseInvMass === 0) lm = ni.looseInvMass;
  else lm = 1 / Math.max((1 / ni.looseInvMass) * w + (1 / nj.looseInvMass) * u, 1e-6);

  return sim.appendNode({
    x: ni.x * w + nj.x * u,
    y: ni.y * w + nj.y * u,
    z: ni.z * w + nj.z * u,
    px: ni.px * w + nj.px * u,
    py: ni.py * w + nj.py * u,
    pz: ni.pz * w + nj.pz * u,
    rx: ni.rx * w + nj.rx * u,
    ry: ni.ry * w + nj.ry * u,
    rz: ni.rz * w + nj.rz * u,
    u: ni.u * w + nj.u * u,
    v: ni.v * w + nj.v * u,
    nx: ni.nx * w + nj.nx * u,
    ny: ni.ny * w + nj.ny * u,
    nz: ni.nz * w + nj.nz * u,
    fixed,
    invMass: fixed ? 0 : lm,
    looseInvMass: lm,
    tether: -1,
    tetherDist: 1e6,
  });
}

function cloneNode(sim, i) {
  const n = sim.nodes[i];
  return sim.appendNode({
    ...n,
    tether: -1,
    tetherDist: 1e6,
  });
}

export function beginCutStroke(sim) {
  sim.cutTipNodes = [];
}

export function endCutStroke(sim) {
  sim.cutTipNodes = [];
}

export function cutStroke(sim, rawStartX, rawStartY, endX, endY) {
  if ((endX - rawStartX) ** 2 + (endY - rawStartY) ** 2 < 1.0) return 0;

  // Project all existing nodes once into flat screen arrays for fast intersection
  const ptsX = new Array(sim.nodes.length);
  const ptsY = new Array(sim.nodes.length);
  for (let i = 0; i < sim.nodes.length; i++) {
    const [sx, sy] = sim.projected(i);
    ptsX[i] = sx;
    ptsY[i] = sy;
  }

  // Smooth crack-tip continuation across drag samples
  const tipReach = Math.max(24, (sim.scale * 2.4) / Math.max(sim.cols - 1, 1));
  const tipReachSq = tipReach * tipReach;
  const activeSeeds = new Set();
  let startX = rawStartX, startY = rawStartY;
  let bestTipDistSq = tipReachSq;
  let bestTip = -1;

  for (const tip of sim.cutTipNodes) {
    if (tip < ptsX.length) {
      const dSq = (ptsX[tip] - rawStartX) ** 2 + (ptsY[tip] - rawStartY) ** 2;
      if (dSq <= tipReachSq) {
        activeSeeds.add(tip);
        if (dSq < bestTipDistSq) {
          bestTipDistSq = dSq;
          bestTip = tip;
        }
      }
    }
  }
  if (bestTip >= 0) {
    startX = ptsX[bestTip];
    startY = ptsY[bestTip];
  } else {
    sim.cutTipNodes = [];
  }

  const strokeX = endX - startX, strokeY = endY - startY;
  const strokeLenSq = strokeX * strokeX + strokeY * strokeY;
  if (strokeLenSq < 1e-4) return 0;

  const sMinX = Math.min(startX, endX) - 1e-3;
  const sMaxX = Math.max(startX, endX) + 1e-3;
  const sMinY = Math.min(startY, endY) - 1e-3;
  const sMaxY = Math.max(startY, endY) + 1e-3;

  function intersectEdge(i, j) {
    const ix = ptsX[i], iy = ptsY[i], jx = ptsX[j], jy = ptsY[j];
    if (Math.max(ix, jx) < sMinX || Math.min(ix, jx) > sMaxX ||
        Math.max(iy, jy) < sMinY || Math.min(iy, jy) > sMaxY) {
      return null;
    }
    const ex = jx - ix, ey = jy - iy;
    const denom = cross2(strokeX, strokeY, ex, ey);
    if (Math.abs(denom) <= 1e-9) return null;
    const dx = ix - startX, dy = iy - startY;
    const t = cross2(dx, dy, ex, ey) / denom;
    if (t < -1e-4 || t > 1 + 1e-4) return null;
    const u = cross2(dx, dy, strokeX, strokeY) / denom;
    if (u < -1e-4 || u > 1 + 1e-4) return null;
    return { t: Math.max(0, Math.min(1, t)), u: Math.max(0, Math.min(1, u)) };
  }

  function pointInTriangle(px, py, a, b, c) {
    const pax = ptsX[a], pay = ptsY[a];
    const pbx = ptsX[b], pby = ptsY[b];
    const pcx = ptsX[c], pcy = ptsY[c];
    const c1 = cross2(pbx - pax, pby - pay, px - pax, py - pay);
    const c2 = cross2(pcx - pbx, pcy - pby, px - pbx, py - pby);
    const c3 = cross2(pax - pcx, pay - pcy, px - pcx, py - pcy);
    const hasNeg = c1 < -1e-4 || c2 < -1e-4 || c3 < -1e-4;
    const hasPos = c1 > 1e-4 || c2 > 1e-4 || c3 > 1e-4;
    return !(hasNeg && hasPos);
  }

  // Phase 1: Intersect stroke with all triangle edges, creating manifold edge splits along exact line
  const snapEps = 0.06;
  const edgeSplit = new Map();
  const hitVertices = new Set(activeSeeds);
  const testedEdges = new Set();
  let hitAnyNew = false;
  const canSubdivide = sim.nodes.length < MAX_TOTAL_NODES;

  for (let ti = 0; ti < sim.triangles.length; ti++) {
    const [a, b, c] = sim.triangles[ti];
    const pairs = [[a, b], [b, c], [c, a]];
    for (let pe = 0; pe < 3; pe++) {
      const u = pairs[pe][0], v = pairs[pe][1];
      const key = edgeKey(u, v);
      if (testedEdges.has(key)) continue;
      testedEdges.add(key);

      if (activeSeeds.has(u) || activeSeeds.has(v)) {
        const far = activeSeeds.has(u) ? v : u;
        const edgeLenSq = (ptsX[u] - ptsX[v]) ** 2 + (ptsY[u] - ptsY[v]) ** 2;
        if (edgeLenSq > 1e-6 &&
            pointSegDistSq(ptsX[far], ptsY[far], startX, startY, endX, endY) <= edgeLenSq * snapEps * snapEps) {
          hitVertices.add(far);
          hitAnyNew = true;
        }
        continue;
      }

      const [ea, eb] = u < v ? [u, v] : [v, u];
      const hit = intersectEdge(ea, eb);
      if (!hit) continue;
      hitAnyNew = true;
      if (hit.u <= snapEps) {
        hitVertices.add(ea);
      } else if (hit.u >= 1 - snapEps) {
        hitVertices.add(eb);
      } else if (canSubdivide && sim.nodes.length < MAX_TOTAL_NODES) {
        const mid = splitNode(sim, ea, eb, hit.u);
        const [mx, my] = sim.projected(mid);
        ptsX.push(mx);
        ptsY.push(my);
        edgeSplit.set(key, mid);
      } else {
        hitVertices.add(hit.u < 0.5 ? ea : eb);
      }
    }
  }

  if (!hitAnyNew) return 0;

  const newTriangles = [];
  const cutEdges = new Set();
  const modifiedTriIndices = [];
  const tipCandidates = [];

  const addModTri = (a, b, c) => {
    modifiedTriIndices.push(newTriangles.length);
    newTriangles.push([a, b, c]);
  };

  const edgeAlignedWithStroke = (u, v) => {
    const mx = 0.5 * (ptsX[u] + ptsX[v]);
    const my = 0.5 * (ptsY[u] + ptsY[v]);
    const edgeLenSq = (ptsX[u] - ptsX[v]) ** 2 + (ptsY[u] - ptsY[v]) ** 2;
    return pointSegDistSq(mx, my, startX, startY, endX, endY) <= Math.max(0.25, edgeLenSq * 0.045);
  };

  const restDistSq = (i, j) => {
    const a = sim.nodes[i], b = sim.nodes[j];
    return (a.rx - b.rx) ** 2 + (a.ry - b.ry) ** 2 + (a.rz - b.rz) ** 2;
  };

  for (let ti = 0; ti < sim.triangles.length; ti++) {
    const [a, b, c] = sim.triangles[ti];
    const mAB = edgeSplit.get(edgeKey(a, b));
    const mBC = edgeSplit.get(edgeKey(b, c));
    const mCA = edgeSplit.get(edgeKey(c, a));
    const splitCount = (mAB !== undefined ? 1 : 0) + (mBC !== undefined ? 1 : 0) + (mCA !== undefined ? 1 : 0);

    if (splitCount === 0) {
      const hA = hitVertices.has(a), hB = hitVertices.has(b), hC = hitVertices.has(c);
      if (hA && hB && edgeAlignedWithStroke(a, b)) cutEdges.add(edgeKey(a, b));
      if (hB && hC && edgeAlignedWithStroke(b, c)) cutEdges.add(edgeKey(b, c));
      if (hC && hA && edgeAlignedWithStroke(c, a)) cutEdges.add(edgeKey(c, a));
      newTriangles.push([a, b, c]);
    } else if (splitCount === 1) {
      let v0, v1, v2, m;
      if (mAB !== undefined) { v0 = a; v1 = b; v2 = c; m = mAB; }
      else if (mBC !== undefined) { v0 = b; v1 = c; v2 = a; m = mBC; }
      else { v0 = c; v1 = a; v2 = b; m = mCA; }
      addModTri(v0, m, v2);
      addModTri(m, v1, v2);
      let cutInTri = false;
      if (hitVertices.has(v2)) { cutEdges.add(edgeKey(v2, m)); cutInTri = true; }
      if (hitVertices.has(v0)) { cutEdges.add(edgeKey(v0, m)); cutInTri = true; }
      if (hitVertices.has(v1)) { cutEdges.add(edgeKey(v1, m)); cutInTri = true; }
      if (!cutInTri) tipCandidates.push({ node: m, triA: v0, triB: v1, triC: v2 });
    } else if (splitCount === 2) {
      let v0, v1, v2, m01, m20;
      if (mAB !== undefined && mCA !== undefined) { v0 = a; v1 = b; v2 = c; m01 = mAB; m20 = mCA; }
      else if (mBC !== undefined && mAB !== undefined) { v0 = b; v1 = c; v2 = a; m01 = mBC; m20 = mAB; }
      else { v0 = c; v1 = a; v2 = b; m01 = mCA; m20 = mBC; }
      addModTri(v0, m01, m20);
      if (restDistSq(m01, v2) <= restDistSq(m20, v1)) {
        addModTri(m01, v1, v2);
        addModTri(m01, v2, m20);
      } else {
        addModTri(m01, v1, m20);
        addModTri(m20, v1, v2);
      }
      cutEdges.add(edgeKey(m01, m20));
    } else {
      addModTri(a, mAB, mCA);
      addModTri(mAB, b, mBC);
      addModTri(mCA, mBC, c);
      addModTri(mAB, mBC, mCA);
    }
  }

  // Phase 2: Unzip every vertex touched by cutEdges into connected triangle-fan components
  const allCutEdges = new Set(sim.pendingCutEdges);
  for (const e of cutEdges) allCutEdges.add(e);

  const affectedVertices = new Set();
  for (const e of allCutEdges) {
    const [ea, eb] = edgeEndpoints(e);
    affectedVertices.add(ea);
    affectedVertices.add(eb);
  }

  const splitMap = new Map();
  const touchedTrisBySplit = new Set(modifiedTriIndices);

  if (affectedVertices.size > 0) {
    const vertexTris = new Map();
    for (let ti = 0; ti < newTriangles.length; ti++) {
      const [a, b, c] = newTriangles[ti];
      if (affectedVertices.has(a)) { let l = vertexTris.get(a); if (!l) vertexTris.set(a, l = []); l.push(ti); }
      if (affectedVertices.has(b)) { let l = vertexTris.get(b); if (!l) vertexTris.set(b, l = []); l.push(ti); }
      if (affectedVertices.has(c)) { let l = vertexTris.get(c); if (!l) vertexTris.set(c, l = []); l.push(ti); }
    }

    const nudgeMag = 0.0024;
    for (const v of affectedVertices) {
      const incident = vertexTris.get(v);
      if (!incident || incident.length < 2) continue;

      const edgeToTris = new Map();
      for (let li = 0; li < incident.length; li++) {
        const [a, b, c] = newTriangles[incident[li]];
        const o0 = a === v ? b : (b === v ? c : a);
        const o1 = a === v ? c : (b === v ? a : b);
        if (!allCutEdges.has(edgeKey(v, o0))) {
          let g = edgeToTris.get(o0); if (!g) edgeToTris.set(o0, g = []); g.push(li);
        }
        if (!allCutEdges.has(edgeKey(v, o1))) {
          let g = edgeToTris.get(o1); if (!g) edgeToTris.set(o1, g = []); g.push(li);
        }
      }

      const adj = Array.from({ length: incident.length }, () => []);
      for (const group of edgeToTris.values()) {
        if (group.length < 2) continue;
        for (let i = 0; i < group.length; i++) {
          for (let j = i + 1; j < group.length; j++) {
            adj[group[i]].push(group[j]);
            adj[group[j]].push(group[i]);
          }
        }
      }

      const compId = new Int32Array(incident.length).fill(-1);
      const components = [];
      for (let s = 0; s < incident.length; s++) {
        if (compId[s] >= 0) continue;
        const cid = components.length;
        const queue = [s];
        compId[s] = cid;
        for (let h = 0; h < queue.length; h++) {
          const cur = queue[h];
          for (const nxt of adj[cur]) {
            if (compId[nxt] < 0) {
              compId[nxt] = cid;
              queue.push(nxt);
            }
          }
        }
        components.push(queue.map((li) => incident[li]));
      }

      if (components.length < 2) continue;

      const compEntries = [];
      for (let ci = 0; ci < components.length; ci++) {
        const triIndices = components[ci];
        let targetNode = v;
        if (ci > 0 && sim.nodes.length < MAX_TOTAL_NODES) {
          targetNode = cloneNode(sim, v);
          ptsX.push(ptsX[v]);
          ptsY.push(ptsY[v]);
        }

        let cxSum = 0, cySum = 0, cCount = 0;
        for (const ti of triIndices) {
          touchedTrisBySplit.add(ti);
          const tri = newTriangles[ti];
          if (ci > 0 && targetNode !== v) {
            if (tri[0] === v) tri[0] = targetNode;
            if (tri[1] === v) tri[1] = targetNode;
            if (tri[2] === v) tri[2] = targetNode;
          }
          for (let m = 0; m < 3; m++) {
            const k = tri[m];
            if (k !== targetNode && k < ptsX.length) {
              cxSum += ptsX[k];
              cySum += ptsY[k];
              cCount++;
            }
          }
        }
        const centX = cCount > 0 ? cxSum / cCount : ptsX[v];
        const centY = cCount > 0 ? cySum / cCount : ptsY[v];
        compEntries.push({ node: targetNode, cx: centX, cy: centY });

        // Subtle physical parting impulse so the slit visibly opens along the cut line
        const nodeObj = sim.nodes[targetNode];
        if (!nodeObj.fixed && nodeObj.invMass > 0) {
          const dx = centX - ptsX[v], dy = centY - ptsY[v];
          const len = Math.hypot(dx, dy);
          if (len > 1e-4) {
            nodeObj.px -= (dx / len) * nudgeMag;
            nodeObj.py -= (dy / len) * nudgeMag;
          }
        }
      }
      splitMap.set(v, compEntries);
    }
  }

  // Carry unresolved interior crack edges forward to next drag sample
  const nextPending = new Set();
  for (const e of allCutEdges) {
    const [ea, eb] = edgeEndpoints(e);
    if (!splitMap.has(ea) && !splitMap.has(eb)) nextPending.add(e);
  }
  sim.pendingCutEdges = nextPending;

  // Rewire existing joints cleanly to the matching side of the cut
  function bestComponentNode(orig, toward) {
    const comps = splitMap.get(orig);
    if (!comps) return orig;
    const tx = ptsX[toward], ty = ptsY[toward];
    const otherSide = cross2(strokeX, strokeY, tx - startX, ty - startY);
    let bestNode = -1;
    let bestDistSq = Infinity;
    for (const comp of comps) {
      const compSide = cross2(strokeX, strokeY, comp.cx - startX, comp.cy - startY);
      if (otherSide * compSide <= 0) continue;
      const dSq = (comp.cx - tx) ** 2 + (comp.cy - ty) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestNode = comp.node;
      }
    }
    return bestNode;
  }

  const keptJoints = [];
  const existingJointEdges = new Set();

  for (let i = 0; i < sim.joints.length; i++) {
    const j = sim.joints[i];
    const key = edgeKey(j.a, j.b);
    if (edgeSplit.has(key) || allCutEdges.has(key)) continue;
    if (!activeSeeds.has(j.a) && !activeSeeds.has(j.b) && intersectEdge(j.a, j.b)) continue;

    const aSplit = splitMap.has(j.a);
    const bSplit = splitMap.has(j.b);
    let na = j.a, nb = j.b;
    if (aSplit && bSplit) continue;
    if (aSplit) {
      na = bestComponentNode(j.a, j.b);
      if (na < 0) continue;
    } else if (bSplit) {
      nb = bestComponentNode(j.b, j.a);
      if (nb < 0) continue;
    }
    if (na === nb) continue;
    const nk = edgeKey(na, nb);
    if (!existingJointEdges.has(nk)) {
      existingJointEdges.add(nk);
      keptJoints.push({ a: na, b: nb, rest: j.rest, stiffness: j.stiffness, tensionOnly: j.tensionOnly, isBend: j.isBend });
    }
  }

  // Add exact structural joints for every newly created or unzipped triangle edge
  const structStiff = sim.model === 'tension' ? 0.94 : 1.0;
  for (const ti of touchedTrisBySplit) {
    const [a, b, c] = newTriangles[ti];
    const edges = [[a, b], [b, c], [c, a]];
    for (let e = 0; e < 3; e++) {
      const u = edges[e][0], v = edges[e][1];
      if (u === v) continue;
      const key = edgeKey(u, v);
      if (!existingJointEdges.has(key)) {
        existingJointEdges.add(key);
        const nu = sim.nodes[u], nv = sim.nodes[v];
        const rest = Math.max(1e-5, Math.hypot(nu.rx - nv.rx, nu.ry - nv.ry, nu.rz - nv.rz));
        keptJoints.push({ a: u, b: v, rest, stiffness: structStiff, tensionOnly: false, isBend: false });
      }
    }
  }

  // Prune any long-range bend/shear joints that might bridge across an unzipped seam
  if (splitMap.size > 0) {
    const triAdj = Array.from({ length: sim.nodes.length }, () => new Set());
    for (let ti = 0; ti < newTriangles.length; ti++) {
      const [a, b, c] = newTriangles[ti];
      triAdj[a].add(b); triAdj[a].add(c);
      triAdj[b].add(a); triAdj[b].add(c);
      triAdj[c].add(a); triAdj[c].add(b);
    }
    const nearCut = new Uint8Array(sim.nodes.length);
    for (const [orig, comps] of splitMap.entries()) {
      nearCut[orig] = 1;
      for (const comp of comps) {
        nearCut[comp.node] = 1;
        for (const nb of triAdj[comp.node]) nearCut[nb] = 1;
      }
    }
    sim.joints = keptJoints.filter((j) => {
      if (!nearCut[j.a] && !nearCut[j.b]) return true;
      const na = triAdj[j.a];
      if (na.has(j.b)) return true;
      const nb = triAdj[j.b];
      for (const x of na) if (nb.has(x)) return true;
      return false;
    });
  } else {
    sim.joints = keptJoints;
  }

  // Update crack tips for smooth continuous curved slicing
  const nextTips = [];
  const seenTips = new Set();
  for (const cand of tipCandidates) {
    if (!splitMap.has(cand.node) && pointInTriangle(endX, endY, cand.triA, cand.triB, cand.triC)) {
      if (!seenTips.has(cand.node)) { seenTips.add(cand.node); nextTips.push(cand.node); }
    }
  }
  if (nextTips.length === 0) {
    for (const v of edgeSplit.values()) {
      if (!splitMap.has(v) && v < ptsX.length) {
        const dSq = (ptsX[v] - endX) ** 2 + (ptsY[v] - endY) ** 2;
        if (dSq <= tipReachSq && !seenTips.has(v)) { seenTips.add(v); nextTips.push(v); }
      }
    }
    for (const v of hitVertices) {
      if (!activeSeeds.has(v) && !splitMap.has(v) && v < ptsX.length) {
        const dSq = (ptsX[v] - endX) ** 2 + (ptsY[v] - endY) ** 2;
        if (dSq <= tipReachSq && !seenTips.has(v)) { seenTips.add(v); nextTips.push(v); }
      }
    }
  }
  sim.cutTipNodes = nextTips;
  sim.triangles = newTriangles;
  sim.topologyVersion++;

  // Recompute LRA tethers via BFS from all fixed anchors so detached fragments fall freely!
  if (splitMap.size > 0) {
    recomputeTethers(sim);
    sim.cutEdgesCount += splitMap.size;
  }
  return splitMap.size + cutEdges.size;
}

function recomputeTethers(sim) {
  const n = sim.nodes.length;
  const adj = Array.from({ length: n }, () => []);
  for (let i = 0; i < sim.joints.length; i++) {
    const j = sim.joints[i];
    if (j.isBend) continue;
    adj[j.a].push([j.b, j.rest]);
    adj[j.b].push([j.a, j.rest]);
  }
  const dist = new Float32Array(n).fill(Infinity);
  const anchor = new Int32Array(n).fill(-1);
  const done = new Uint8Array(n);
  const hk = [], hd = [];
  const push = (k, d) => {
    let i = hk.length;
    hk.push(k); hd.push(d);
    while (i > 0) {
      const pa = (i - 1) >> 1;
      if (hd[pa] <= d) break;
      hk[i] = hk[pa]; hd[i] = hd[pa]; i = pa;
    }
    hk[i] = k; hd[i] = d;
  };
  const pop = () => {
    const top = hk[0];
    const k = hk.pop(), d = hd.pop();
    if (hk.length) {
      let i = 0;
      for (;;) {
        let m = i * 2 + 1;
        if (m >= hk.length) break;
        if (m + 1 < hk.length && hd[m + 1] < hd[m]) m++;
        if (hd[m] >= d) break;
        hk[i] = hk[m]; hd[i] = hd[m]; i = m;
      }
      hk[i] = k; hd[i] = d;
    }
    return top;
  };
  for (let k = 0; k < n; k++) {
    if (sim.nodes[k].fixed) {
      dist[k] = 0; anchor[k] = k;
      push(k, 0);
    }
  }
  while (hk.length) {
    const cur = pop();
    if (done[cur]) continue;
    done[cur] = 1;
    const baseDist = dist[cur], anc = anchor[cur];
    const neighbors = adj[cur];
    for (let i = 0; i < neighbors.length; i++) {
      const nxt = neighbors[i][0];
      const nd = baseDist + neighbors[i][1];
      if (nd < dist[nxt]) {
        dist[nxt] = nd;
        anchor[nxt] = anc;
        push(nxt, nd);
      }
    }
  }
  for (let k = 0; k < n; k++) {
    const node = sim.nodes[k];
    if (node.fixed) continue;
    node.tether = anchor[k];
    node.tetherDist = anchor[k] >= 0 ? dist[k] * 1.07 : 1e6;
  }
}
