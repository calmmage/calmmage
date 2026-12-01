// Hands on the mantle. Hero: the cursor is a hand under the silk, the net bulges toward you around it.
// Lab: drag to grab and pull a fold, shift-drag (or C, then drag) to cut, double-click to tear, R to mend.
import type {Camera} from "./camera"
import {project, rayDir} from "./camera"
import {cutSegment, mend, tear} from "./seams"
import type {Cloth, Push} from "./sim"

export type Hands = {
  /** Eased pointer for camera parallax, -1..1. */
  look: [number, number]
  push(cam: Camera, t: number): Push | null
  update(): void
  dispose(): void
}

export function attachHands(canvas: HTMLCanvasElement, getCloth: () => Cloth, getCam: () => Camera, interactive: boolean, phone: boolean): Hands {
  let ndc: [number, number] | null = null
  let lookTarget: [number, number] = [0, 0]
  const look: [number, number] = [0, 0]
  let energy = 0
  let lastMove = -1e9
  let dragging: "grab" | "cut" | null = null
  let cutMode = false
  let trail: [number, number] | null = null
  let grabDepth = 0

  const toNdc = (e: {clientX: number; clientY: number}): [number, number] => {
    const r = canvas.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2]
  }
  const screen = () => {
    const c = getCloth(), cam = getCam()
    const w = canvas.clientWidth, h = canvas.clientHeight
    const out = new Float32Array(c.n * 2)
    for (let k = 0; k < c.n; k++) {
      const s = project(cam, [c.p[k * 3], c.p[k * 3 + 1], c.p[k * 3 + 2]], w, h)
      out[k * 2] = s ? s[0] : -1e6
      out[k * 2 + 1] = s ? s[1] : -1e6
    }
    return out
  }
  const nearest = (x: number, y: number, maxPx: number) => {
    const scr = screen()
    let best = maxPx * maxPx, win = -1
    for (let k = 0; k < scr.length / 2; k++) {
      const d = (scr[k * 2] - x) ** 2 + (scr[k * 2 + 1] - y) ** 2
      if (d < best) {
        best = d
        win = k
      }
    }
    return win
  }
  const local = (e: PointerEvent | MouseEvent): [number, number] => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }

  const onMove = (e: PointerEvent) => {
    const n = toNdc(e)
    if (ndc) energy = Math.min(1, energy + Math.hypot(n[0] - ndc[0], n[1] - ndc[1]) * 3)
    ndc = n
    lookTarget = [n[0], n[1]]
    lastMove = performance.now()
    if (dragging === "cut" && trail) {
      const [x, y] = local(e)
      cutSegment(getCloth(), screen(), trail[0], trail[1], x, y, 7)
      trail = [x, y]
    }
  }
  const grabAt = (e: PointerEvent) => {
    const c = getCloth(), cam = getCam()
    const [x, y] = local(e)
    const k0 = nearest(x, y, 70)
    if (k0 < 0 || c.inv[k0] === 0) return false
    const idx: number[] = []
    const i0 = k0 % c.nx, j0 = Math.floor(k0 / c.nx)
    for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) {
      if (i < 0 || j < 0 || i >= c.nx || j >= c.ny) continue
      const k = j * c.nx + i
      if (c.inv[k] !== 0) idx.push(k)
    }
    const b0 = k0 * 3
    const off = new Float32Array(idx.length * 3)
    idx.forEach((k, m) => {
      for (let a = 0; a < 3; a++) off[m * 3 + a] = c.p[k * 3 + a] - c.p[b0 + a]
    })
    const d = [c.p[b0] - cam.eye[0], c.p[b0 + 1] - cam.eye[1], c.p[b0 + 2] - cam.eye[2]]
    grabDepth = Math.hypot(d[0], d[1], d[2])
    c.held = {idx: Int32Array.from(idx), off, target: [c.p[b0], c.p[b0 + 1], c.p[b0 + 2]]}
    return true
  }
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    onMove(e)
    if (cutMode || e.shiftKey) {
      dragging = "cut"
      trail = local(e)
    } else if (grabAt(e)) dragging = "grab"
    if (dragging) {
      canvas.setPointerCapture(e.pointerId)
      e.preventDefault()
    }
  }
  const onUp = () => {
    dragging = null
    trail = null
    getCloth().held = null
  }
  const onDbl = (e: MouseEvent) => {
    const [x, y] = local(e)
    const k = nearest(x, y, 90)
    if (k >= 0) tear(getCloth(), k, x * 0.013 + y * 0.007)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const key = e.key.toLowerCase()
    if (key === "r" || key === "m") mend(getCloth())
    if (key === "c") {
      cutMode = !cutMode
      canvas.style.cursor = cutMode ? "crosshair" : "grab"
    }
    if (key === "t" && ndc) onDbl({clientX: ((ndc[0] + 1) / 2) * canvas.clientWidth + canvas.getBoundingClientRect().left, clientY: ((1 - ndc[1]) / 2) * canvas.clientHeight + canvas.getBoundingClientRect().top} as MouseEvent)
  }

  window.addEventListener("pointermove", onMove, {passive: true})
  const prevTouch = canvas.style.touchAction
  if (interactive) {
    canvas.style.touchAction = "none"
    canvas.style.cursor = "grab"
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointerup", onUp)
    canvas.addEventListener("pointercancel", onUp)
    canvas.addEventListener("dblclick", onDbl)
    window.addEventListener("keydown", onKey)
  }

  return {
    look,
    update() {
      look[0] += (lookTarget[0] - look[0]) * 0.03
      look[1] += (lookTarget[1] - look[1]) * 0.03
      const idle = (performance.now() - lastMove) / 1000
      energy *= idle > 0.15 ? 0.985 : 0.995
      const c = getCloth()
      if (dragging === "grab" && c.held && ndc) {
        const cam = getCam()
        const d = rayDir(cam, ndc[0], ndc[1])
        c.held.target = [cam.eye[0] + d[0] * grabDepth, cam.eye[1] + d[1] * grabDepth, cam.eye[2] + d[2] * grabDepth]
      }
    },
    push(cam) {
      if (!ndc || dragging) return null
      const amp = Math.min(1, 0.35 + energy) * Math.max(0, 1 - Math.max(0, (performance.now() - lastMove) / 1000 - 3) * 0.5)
      if (amp <= 0.01) return null
      return {o: cam.eye, d: rayDir(cam, ndc[0], ndc[1]), radius: phone ? 2.4 : 2.0, amp: amp * 30}
    },
    dispose() {
      window.removeEventListener("pointermove", onMove)
      if (interactive) {
        canvas.style.touchAction = prevTouch
        canvas.style.cursor = ""
        canvas.removeEventListener("pointerdown", onDown)
        canvas.removeEventListener("pointerup", onUp)
        canvas.removeEventListener("pointercancel", onUp)
        canvas.removeEventListener("dblclick", onDbl)
        window.removeEventListener("keydown", onKey)
      }
    },
  }
}
