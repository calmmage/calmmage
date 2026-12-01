// Swarm (node 02): tens of thousands of GPU agents flock like a murmuration, then converge — each to its
// own slot, in call order, like a construction crew — to build a structure together, hold it, release it,
// and build the next one. Cursor = a predator they scatter from (and then repair the hole).
import {Renderer} from "ogl"
import {slowGate, slowStep} from "../adapt"
import type {DemoMount} from "../types"
import {Stage} from "./draw"
import type {Look} from "./draw"
import {Swarm} from "./sim"
import {Schedule, attractors} from "./schedule"
import {cameraLook, pointerRay} from "./view"

const DT = 1 / 60
const T0 = 10 // poster: the first tower stands, its top crew still streaming in

type LoseExt = {loseContext(): void; restoreContext(): void}
type Held = HTMLCanvasElement & {__swarmLose?: LoseExt; __swarmOwner?: object}
const CTX = {antialias: true, alpha: false, powerPreference: "high-performance" as const}

// React dev mounts twice on one canvas, so the context is shared: only the latest mount may lose it on
// dispose, and a mount that finds it lost brings it back first.
async function freshContext(canvas: Held, owner: object) {
  const ctx = canvas.getContext("webgl2", CTX) as WebGL2RenderingContext | null
  if (!ctx) throw new Error("swarm: needs WebGL 2")
  if (!canvas.__swarmLose) canvas.addEventListener("webglcontextlost", (e) => e.preventDefault())
  if (ctx.isContextLost()) {
    const ext = canvas.__swarmLose
    if (!ext) throw new Error("swarm: context lost")
    await new Promise((resolve, reject) => {
      canvas.addEventListener("webglcontextrestored", resolve, {once: true})
      ext.restoreContext()
      requestAnimationFrame(() => requestAnimationFrame(() => (ctx.isContextLost() ? reject(new Error("swarm: lost")) : resolve(0))))
    })
  }
  canvas.__swarmLose = ctx.getExtension("WEBGL_lose_context") ?? undefined
  canvas.__swarmOwner = owner
}

export const mount: DemoMount = async (canvas, opts) => {
  const owner = {}
  await freshContext(canvas, owner)
  const renderer = new Renderer({canvas, webgl: 2, antialias: true, alpha: false, dpr: 1, autoClear: false, powerPreference: "high-performance"})
  canvas.style.width = ""
  canvas.style.height = ""
  const gl = renderer.gl
  if (!renderer.isWebgl2) throw new Error("swarm: needs WebGL 2")
  gl.clearColor(0, 0, 0, 1)

  const [w, h] = opts.phone ? [256, 128] : [512, 256]
  const swarm = new Swarm(renderer, w, h, 0.62)
  const stage = new Stage(renderer, swarm, {size: opts.phone ? 0.04 : 0.024, shadowRes: opts.phone ? 1024 : 2048})
  const schedule = new Schedule()

  let t = 0
  let pred: [number, number, number] = [0, 99, 0]
  let predGoal: [number, number, number] = [0, 99, 0]
  let lastMove = -99
  let drag = {yaw: 0, pitch: 0}
  let look: Look = cameraLook(0, opts, 1, drag)

  const step = (aux: boolean) => {
    const ph = schedule.phase(t)
    const [a1, a2] = attractors(t)
    const amp = Math.max(0, Math.min(1, 1.5 - (t - lastMove) * 0.4))
    for (let i = 0; i < 3; i++) pred[i] += (predGoal[i] - pred[i]) * 0.12
    swarm.step({t, shape: ph.shape, buildT: ph.buildT, relT: ph.relT, a1, a2, pred, predAmp: amp}, DT, aux)
    t += DT
  }
  const simulateTo = (target: number) => {
    while (t < target - DT * 0.5) step(t >= target - DT * 1.5)
  }

  let scale = opts.phone ? 0.85 : 1
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, opts.phone ? 2 : 1.5) * scale
    const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr))
    const ch = Math.max(1, Math.floor(canvas.clientHeight * dpr))
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    renderer.width = cw
    renderer.height = ch
  }

  // a device that stays slow at the lowest resolution refreshes the shadow map every other frame
  let lite = false
  let frameNo = 0
  const draw = () => {
    resize()
    const aspect = canvas.width / Math.max(1, canvas.height)
    look = cameraLook(t, opts, aspect, drag)
    stage.render(swarm, look, aspect, t, schedule.phase(t).hold, !lite || frameNo++ % 2 === 0)
  }

  simulateTo(T0 + (opts.fixedT ?? 0))
  draw()

  let active = true
  let raf = 0
  let prev = performance.now()
  let acc = 0
  let frames = 0
  const slow = slowGate()
  let frameAcc = 0
  const tick = (now: number) => {
    if (!active) return
    const dtMs = Math.min(100, now - prev)
    prev = now
    acc += dtMs / 1000
    let n = 0
    while (acc >= DT && n < 4) {
      acc -= DT
      n++
      step(acc < DT || n === 4)
    }
    if (n === 4) acc = 0
    draw()
    frameAcc += dtMs
    if (++frames === 40 || frameAcc > 700) {
      const avg = frameAcc / frames
      const isSlow = slow(avg)
      if (isSlow && scale <= 0.45) lite = true
      if (isSlow && scale > 0.45) scale = Math.max(0.45, scale * slowStep(avg))
      else if (avg < 14 && scale < 1) scale = Math.min(1, scale * 1.08)
      frames = 0
      frameAcc = 0
    }
    if (active) raf = requestAnimationFrame(tick)
  }
  const start = () => {
    cancelAnimationFrame(raf)
    prev = performance.now()
    if (opts.still || opts.fixedT !== null) draw()
    else if (active) raf = requestAnimationFrame(tick)
  }

  // pointer: hero = predator only; lab = predator + drag to orbit + click for the next build
  let down: {x: number; y: number; yaw: number; pitch: number} | null = null
  let moved = 0
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 2 - 1
    const y = 1 - ((e.clientY - r.top) / r.height) * 2
    if (down) {
      moved = Math.max(moved, Math.hypot(e.clientX - down.x, e.clientY - down.y))
      drag = {yaw: down.yaw - (e.clientX - down.x) * 0.006, pitch: Math.max(-0.25, Math.min(0.9, down.pitch + (e.clientY - down.y) * 0.004))}
      return
    }
    predGoal = pointerRay(look, r.width / Math.max(1, r.height), x, y)
    if (pred[1] > 50) pred = [...predGoal]
    lastMove = t
  }
  const onDown = (e: PointerEvent) => {
    down = {x: e.clientX, y: e.clientY, yaw: drag.yaw, pitch: drag.pitch}
    moved = 0
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onUp = () => {
    if (down && moved < 6) schedule.next(t)
    down = null
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") schedule.next(t)
  }

  window.addEventListener("pointermove", onMove, {passive: true})
  window.addEventListener("resize", start)
  if (opts.interactive) {
    canvas.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("keydown", onKey)
    canvas.style.cursor = "grab"
    canvas.style.touchAction = "none"
  }
  start()

  return {
    setActive(on) {
      active = on
      if (on) start()
      else cancelAnimationFrame(raf)
    },
    dispose() {
      active = false
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("resize", start)
      canvas.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("keydown", onKey)
      stage.dispose()
      swarm.dispose()
      const held = canvas as Held
      if (held.__swarmOwner === owner) held.__swarmLose?.loseContext()
    },
  }
}
