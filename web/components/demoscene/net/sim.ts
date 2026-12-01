// The mantle: position-based cloth on the CPU. Verlet integration, Gauss–Seidel distance constraints
// (structure, shear, bend), long-range tethers to the pins so it never sags like rubber, and wind as
// pressure on each vertex's normal — the same aerodynamic idea as the cloth study on the site.
import type {Layout} from "./camera"

export type Push = {o: [number, number, number]; d: [number, number, number]; radius: number; amp: number}

const DAMP = 0.996
/** The mantle is vast: its own clock runs faster than ours so the folds move at a silk-like pace on screen. */
const PACE = 1.7
const GRAVITY = 4.2
const LIFT = 0.9
const SKIN = 0.035
/** Travelling swell along the mantle: the silk ripple that runs from the near pin into the distance. */
const WAVE = 7
const K_SHEAR = 0.55
const K_BEND = 0.2

export class Cloth {
  readonly nx: number
  readonly ny: number
  readonly n: number
  readonly h: number
  readonly p: Float32Array
  readonly q: Float32Array
  readonly inv: Float32Array
  readonly tu: Float32Array
  readonly tv: Float32Array
  readonly uv: Float32Array
  readonly ca: Int32Array
  readonly cb: Int32Array
  readonly cr: Float32Array
  readonly on: Uint8Array
  readonly offV: number
  readonly offD1: number
  readonly offD2: number
  readonly offB: number
  readonly bendPath: Int32Array
  readonly pins: Int32Array
  readonly pinBase: Float32Array
  readonly pinNow: Float32Array
  lraSrc: Int32Array
  lraLen: Float32Array
  held: {idx: Int32Array; off: Float32Array; target: [number, number, number]} | null = null
  iterations = 5
  version = 0

  readonly layout: Layout

  constructor(nx: number, ny: number, layout: Layout) {
    this.layout = layout
    this.nx = nx
    this.ny = ny
    const n = (this.n = nx * ny)
    this.h = layout.width / (nx - 1)
    this.p = new Float32Array(n * 3)
    this.q = new Float32Array(n * 3)
    this.inv = new Float32Array(n).fill(1)
    this.tu = new Float32Array(n * 3)
    this.tv = new Float32Array(n * 3)
    this.uv = new Float32Array(n * 2)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i
      this.uv[k * 2] = i / (nx - 1)
      this.uv[k * 2 + 1] = j / (ny - 1)
    }
    const nH = ny * (nx - 1)
    const nV = (ny - 1) * nx
    const nD = (ny - 1) * (nx - 1)
    const nBH = ny * (nx - 2)
    const nBV = (ny - 2) * nx
    this.offV = nH
    this.offD1 = nH + nV
    this.offD2 = this.offD1 + nD
    this.offB = this.offD2 + nD
    const total = this.offB + nBH + nBV
    this.ca = new Int32Array(total)
    this.cb = new Int32Array(total)
    this.cr = new Float32Array(total)
    this.on = new Uint8Array(total).fill(1)
    this.bendPath = new Int32Array((nBH + nBV) * 2)
    const h = this.h
    const set = (c: number, a: number, b: number, r: number) => {
      this.ca[c] = a
      this.cb[c] = b
      this.cr[c] = r
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i
      if (i < nx - 1) set(this.hIdx(i, j), k, k + 1, h)
      if (j < ny - 1) set(this.vIdx(i, j), k, k + nx, h)
      if (i < nx - 1 && j < ny - 1) {
        set(this.offD1 + j * (nx - 1) + i, k, k + nx + 1, h * Math.SQRT2)
        set(this.offD2 + j * (nx - 1) + i, k + 1, k + nx, h * Math.SQRT2)
      }
    }
    let c = this.offB
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx - 2; i++, c++) {
      const k = j * nx + i
      set(c, k, k + 2, 2 * h)
      this.bendPath[(c - this.offB) * 2] = this.hIdx(i, j)
      this.bendPath[(c - this.offB) * 2 + 1] = this.hIdx(i + 1, j)
    }
    for (let j = 0; j < ny - 2; j++) for (let i = 0; i < nx; i++, c++) {
      const k = j * nx + i
      set(c, k, k + 2 * nx, 2 * h)
      this.bendPath[(c - this.offB) * 2] = this.vIdx(i, j)
      this.bendPath[(c - this.offB) * 2 + 1] = this.vIdx(i, j + 1)
    }
    const pins = layout.pins
    this.pins = new Int32Array(pins.length)
    this.pinBase = new Float32Array(pins.length * 3)
    this.pinNow = new Float32Array(pins.length * 3)
    pins.forEach(([f, x, y, z], m) => {
      const k = Math.round(f * (nx - 1))
      this.pins[m] = k
      this.inv[k] = 0
      this.pinBase.set([x, y, z], m * 3)
    })
    this.lraSrc = new Int32Array(n)
    this.lraLen = new Float32Array(n)
  }

  hIdx(i: number, j: number) {
    return j * (this.nx - 1) + i
  }

  vIdx(i: number, j: number) {
    return this.offV + j * this.nx + i
  }

  /** The pins sway a little: stars holding the mantle are not nailed to the sky. */
  movePins(t: number) {
    for (let m = 0; m < this.pins.length; m++) {
      const k = this.pins[m] * 3
      const b = m * 3
      this.pinNow[b] = this.pinBase[b] + Math.sin(t * 0.29 + m * 1.7) * 0.25
      this.pinNow[b + 1] = this.pinBase[b + 1] + Math.sin(t * 0.21 + m * 2.3) * 0.35
      this.pinNow[b + 2] = this.pinBase[b + 2] + Math.sin(t * 0.17 + m) * 0.3
      for (let a = 0; a < 3; a++) this.p[k + a] = this.q[k + a] = this.pinNow[b + a]
    }
  }

  /** Hang the cloth from its pins: each column under the line between its two pins, with a seed ripple. */
  reset(t: number) {
    const {nx, ny, h, p, q} = this
    const pins = this.layout.pins
    this.movePins(t)
    for (let i = 0; i < nx; i++) {
      const u = i / (nx - 1)
      let m = 0
      while (m < pins.length - 2 && u > pins[m + 1][0]) m++
      const s = (u - pins[m][0]) / (pins[m + 1][0] - pins[m][0])
      const top = [0, 1, 2].map((a) => this.pinNow[m * 3 + a] * (1 - s) + this.pinNow[(m + 1) * 3 + a] * s)
      for (let j = 0; j < ny; j++) {
        const k = (j * nx + i) * 3
        const sag = Math.sin(s * Math.PI) * h * 6
        p[k] = top[0]
        p[k + 1] = top[1] - j * h * 0.97 - sag
        p[k + 2] = top[2] + Math.sin(i * 0.55 + j * 0.05) * h * 0.8 + j * h * 0.15
      }
    }
    q.set(p)
    this.movePins(t)
    this.frame()
  }

  /** Wind: a slow swell toward the viewer and right, with gust fronts travelling across the cloth. */
  wind(x: number, y: number, z: number, t: number, out: Float32Array) {
    // A slow swell, a gust front sweeping along the mantle, and travelling eddies a few metres wide.
    const swell = 0.6 + 0.4 * Math.sin(t * 0.21) * Math.sin(t * 0.13 + 1.2)
    const front = 0.5 + 0.5 * Math.sin(0.09 * x + 0.06 * z - 0.02 * y - 0.55 * t)
    const eddy = Math.sin(0.42 * x + 0.27 * y - 2.1 * t) * Math.sin(0.35 * z - 0.22 * y + 1.6 * t + 1.0)
    const g = 0.6 + 4.5 * swell * front + 1.2 * eddy
    const d = this.layout.wind
    out[0] = d[0] * g
    out[1] = d[1] * g + 1.4 * Math.sin(0.19 * x + 0.13 * z + 0.7 * t) * front
    out[2] = d[2] * g
  }

  step(t: number, dt: number, push: Push | null) {
    const {n, p, q, inv, tu, tv} = this
    this.movePins(t)
    const w = new Float32Array(3)
    const h = dt * PACE
    const dt2 = h * h
    const tw = t * PACE
    const wd = this.layout.wind
    const R2 = push ? push.radius * push.radius : 1
    for (let k = 0; k < n; k++) {
      if (inv[k] === 0) continue
      const b = k * 3
      const x = p[b], y = p[b + 1], z = p[b + 2]
      const vx = (x - q[b]) * DAMP, vy = (y - q[b + 1]) * DAMP, vz = (z - q[b + 2]) * DAMP
      let nx = tu[b + 1] * tv[b + 2] - tu[b + 2] * tv[b + 1]
      let ny = tu[b + 2] * tv[b] - tu[b] * tv[b + 2]
      let nz = tu[b] * tv[b + 1] - tu[b + 1] * tv[b]
      const nl = 1 / (Math.hypot(nx, ny, nz) || 1)
      nx *= nl
      ny *= nl
      nz *= nl
      this.wind(x, y, z, tw, w)
      const rx = w[0] - vx / h, ry = w[1] - vy / h, rz = w[2] - vz / h
      const pn = LIFT * (rx * nx + ry * ny + rz * nz)
      let ax = pn * nx + SKIN * rx
      let ay = pn * ny + SKIN * ry - GRAVITY
      let az = pn * nz + SKIN * rz
      const u = this.uv[k * 2], v = this.uv[k * 2 + 1]
      const wave = WAVE * (0.25 + 0.75 * v) * Math.sin(6.283 * (1.7 * u + 0.3 * v) + 1.25 * tw) * Math.sin(1.3 * u - 0.37 * tw + 0.9)
      // Along the wind, not the local normal: a normal-driven push would feed grid-scale crumpling.
      ax += wave * wd[0]
      ay += wave * wd[1]
      az += wave * wd[2]
      if (push) {
        const dx = x - push.o[0], dy = y - push.o[1], dz = z - push.o[2]
        const along = dx * push.d[0] + dy * push.d[1] + dz * push.d[2]
        const px = dx - push.d[0] * along, py = dy - push.d[1] * along, pz = dz - push.d[2] * along
        const f = push.amp * Math.exp(-(px * px + py * py + pz * pz) / R2)
        ax -= push.d[0] * f
        ay -= push.d[1] * f
        az -= push.d[2] * f
      }
      q[b] = x
      q[b + 1] = y
      q[b + 2] = z
      p[b] = x + vx + ax * dt2
      p[b + 1] = y + vy + ay * dt2
      p[b + 2] = z + vz + az * dt2
    }
    for (let it = 0; it < this.iterations; it++) {
      this.solve(it & 1)
      this.hold()
      if (it === 1 || it === this.iterations - 1) this.tether()
    }
    this.frame()
  }

  private solve(reverse: number) {
    const {p, inv, ca, cb, cr, on, offD1, offB} = this
    const total = ca.length
    for (let s = 0; s < total; s++) {
      const c = reverse ? (s < offB ? offB - 1 - s : s) : s
      if (!on[c]) continue
      const ia = ca[c], ib = cb[c]
      const wa = inv[ia], wb = inv[ib]
      const ws = wa + wb
      if (ws === 0) continue
      const a = ia * 3, b = ib * 3
      const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz)
      if (len < 1e-9) continue
      const k = c < offD1 ? 1 : c < offB ? K_SHEAR : K_BEND
      if (c >= offB && len < cr[c] * 0.25) continue
      const sc = (k * (len - cr[c])) / (len * ws)
      p[a] += dx * sc * wa
      p[a + 1] += dy * sc * wa
      p[a + 2] += dz * sc * wa
      p[b] -= dx * sc * wb
      p[b + 1] -= dy * sc * wb
      p[b + 2] -= dz * sc * wb
    }
  }

  /** Long-range tethers: no point may drift further from its pin than the cloth between them allows. */
  private tether() {
    const {n, p, lraSrc, lraLen, pinNow} = this
    for (let k = 0; k < n; k++) {
      const m = lraSrc[k]
      if (m < 0) continue
      const b = k * 3, s = m * 3
      const dx = p[b] - pinNow[s], dy = p[b + 1] - pinNow[s + 1], dz = p[b + 2] - pinNow[s + 2]
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const L = lraLen[k]
      if (d <= L) continue
      const f = L / d
      p[b] = pinNow[s] + dx * f
      p[b + 1] = pinNow[s + 1] + dy * f
      p[b + 2] = pinNow[s + 2] + dz * f
    }
  }

  private hold() {
    const H = this.held
    if (!H) return
    for (let m = 0; m < H.idx.length; m++) {
      const b = H.idx[m] * 3
      for (let a = 0; a < 3; a++) this.p[b + a] = H.target[a] + H.off[m * 3 + a]
    }
  }

  /** Tangents along the warp (u) and the weft (v): the renderer lights the threads and the folds from them. */
  frame() {
    const {nx, ny, p, tu, tv} = this
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = (j * nx + i) * 3
      const l = i > 0 ? k - 3 : k, r = i < nx - 1 ? k + 3 : k
      const u = j > 0 ? k - nx * 3 : k, d = j < ny - 1 ? k + nx * 3 : k
      for (let a = 0; a < 3; a++) {
        tu[k + a] = p[r + a] - p[l + a]
        tv[k + a] = p[d + a] - p[u + a]
      }
    }
  }
}
