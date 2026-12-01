// Seams of the mantle: cutting, tearing, mending, and what follows from a cut — which triangles still
// exist, which bend springs still span intact thread, and how far each point may hang from its pin.
import type {Cloth} from "./sim"

/** After any change to the seams: bends follow their threads, tethers follow the cloth that is left. */
export function reseam(c: Cloth) {
  const {on, offB, bendPath} = c
  for (let b = offB; b < on.length; b++) {
    const s = (b - offB) * 2
    on[b] = on[bendPath[s]] && on[bendPath[s + 1]] ? 1 : 0
  }
  geodesics(c)
  c.version++
}

/** Multi-source Dijkstra from the pins over intact structure and shear: a detached piece gets no tether. */
function geodesics(c: Cloth) {
  const {n, ca, cb, cr, on, offB, pins} = c
  // Adjacency over structural + shear constraints.
  const deg = new Int32Array(n + 1)
  for (let e = 0; e < offB; e++) if (on[e]) {
    deg[ca[e] + 1]++
    deg[cb[e] + 1]++
  }
  for (let k = 0; k < n; k++) deg[k + 1] += deg[k]
  const fill = deg.slice(0, n)
  const adj = new Int32Array(deg[n])
  for (let e = 0; e < offB; e++) if (on[e]) {
    adj[fill[ca[e]]++] = e
    adj[fill[cb[e]]++] = e
  }
  const dist = new Float32Array(n).fill(Infinity)
  const src = new Int32Array(n).fill(-1)
  const heap: number[] = []
  const hd: number[] = []
  const push = (k: number, d: number) => {
    let i = heap.length
    heap.push(k)
    hd.push(d)
    while (i > 0) {
      const pa = (i - 1) >> 1
      if (hd[pa] <= d) break
      heap[i] = heap[pa]
      hd[i] = hd[pa]
      i = pa
    }
    heap[i] = k
    hd[i] = d
  }
  const pop = (): number => {
    const top = heap[0]
    const k = heap.pop() as number
    const d = hd.pop() as number
    if (heap.length) {
      let i = 0
      for (;;) {
        let m = i * 2 + 1
        if (m >= heap.length) break
        if (m + 1 < heap.length && hd[m + 1] < hd[m]) m++
        if (hd[m] >= d) break
        heap[i] = heap[m]
        hd[i] = hd[m]
        i = m
      }
      heap[i] = k
      hd[i] = d
    }
    return top
  }
  pins.forEach((k, m) => {
    dist[k] = 0
    src[k] = m
    push(k, 0)
  })
  const done = new Uint8Array(n)
  while (heap.length) {
    const k = pop()
    if (done[k]) continue
    done[k] = 1
    for (let a = deg[k]; a < deg[k + 1]; a++) {
      const e = adj[a]
      const o = ca[e] === k ? cb[e] : ca[e]
      const d = dist[k] + cr[e]
      if (d < dist[o]) {
        dist[o] = d
        src[o] = src[k]
        push(o, d)
      }
    }
  }
  for (let k = 0; k < n; k++) {
    c.lraSrc[k] = c.inv[k] === 0 ? -1 : src[k]
    c.lraLen[k] = dist[k] * 1.04
  }
}

/** Cut every thread whose middle the screen segment passes over. `scr` holds projected x, y per particle. */
export function cutSegment(c: Cloth, scr: Float32Array, x0: number, y0: number, x1: number, y1: number, radius: number) {
  const {ca, cb, on, offB} = c
  const dx = x1 - x0, dy = y1 - y0
  const len2 = dx * dx + dy * dy
  let cut = 0
  for (let e = 0; e < offB; e++) {
    if (!on[e]) continue
    const mx = (scr[ca[e] * 2] + scr[cb[e] * 2]) * 0.5
    const my = (scr[ca[e] * 2 + 1] + scr[cb[e] * 2 + 1]) * 0.5
    const u = len2 ? Math.max(0, Math.min(1, ((mx - x0) * dx + (my - y0) * dy) / len2)) : 0
    const ex = mx - x0 - u * dx, ey = my - y0 - u * dy
    if (ex * ex + ey * ey < radius * radius) {
      on[e] = 0
      cut++
    }
  }
  if (cut) reseam(c)
  return cut
}

/** Tear a seam down the weft from a point: a slightly wandering slit, like silk giving way. */
export function tear(c: Cloth, k0: number, seed: number) {
  const {nx, ny, ca, cb, on, offB} = c
  const i0 = k0 % nx, j0 = Math.floor(k0 / nx)
  const half = Math.round(ny * 0.2)
  const j1 = Math.max(0, j0 - half), j2 = Math.min(ny - 1, j0 + half)
  const col = new Float32Array(ny)
  let wander = i0 + 0.5
  for (let j = j1; j <= j2; j++) {
    wander += Math.sin(j * 0.7 + seed) * 0.45
    col[j] = wander
  }
  for (let e = 0; e < offB; e++) {
    const a = ca[e], b = cb[e]
    const ja = Math.floor(a / nx), jb = Math.floor(b / nx)
    if (ja < j1 || jb < j1 || ja > j2 || jb > j2) continue
    if (a % nx < col[ja] !== b % nx < col[jb]) on[e] = 0
  }
  reseam(c)
}

export function mend(c: Cloth) {
  c.on.fill(1)
  reseam(c)
}

/** Triangles whose three threads are intact. */
export function triangles(c: Cloth, out: Uint16Array): number {
  const {nx, ny, on, offD2} = c
  let m = 0
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const k = j * nx + i
    const d = on[offD2 + j * (nx - 1) + i]
    if (d && on[c.hIdx(i, j)] && on[c.vIdx(i, j)]) {
      out[m++] = k
      out[m++] = k + 1
      out[m++] = k + nx
    }
    if (d && on[c.vIdx(i + 1, j)] && on[c.hIdx(i, j + 1)]) {
      out[m++] = k + 1
      out[m++] = k + nx + 1
      out[m++] = k + nx
    }
  }
  return m
}
