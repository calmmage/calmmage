// Nebula: stars and dust carried by a GPU stable-fluids simulation, lit by a star behind the cloud.
import type {DemoMount} from "../types"
import {slowGate, slowStep} from "../adapt"
import {Passes, createContext, pickFormats} from "./gl"
import {Particles} from "./particles"
import {Renderer} from "./render"
import {Fluid, fluidPrograms} from "./sim"
import {Stir} from "./stir"

const WARMUP = 6 // seconds simulated before the first frame: it starts mid-motion
const STEP = 1 / 30
const CURL = 14

type Layout = {star: [number, number]; calm: [number, number, number, number]}

/** Laptop: text on the left, star on the right. Phone: text at the bottom, star near the top. */
const layoutFor = (aspect: number): Layout =>
  aspect >= 1 ? {star: [0.76, 0.6], calm: [1, 0, 0.2, 0.62]} : {star: [0.64, 0.8], calm: [0, 1, 0.28, 0.66]}

// Dev strict mode mounts twice on one canvas, and both share its context: lose it only when the last goes.
const live = new WeakMap<HTMLCanvasElement, number>()

export const mount: DemoMount = async (canvas, opts) => {
  const gl = createContext(canvas)
  live.set(canvas, (live.get(canvas) ?? 0) + 1)
  const fmt = pickFormats(gl)
  const passes = new Passes(gl)
  const progs = fluidPrograms(passes)
  const renderer = new Renderer(gl, passes, fmt)
  const stars = new Particles(gl, passes, fmt, opts.phone ? 160 : 256)
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)

  let scale = opts.phone ? 0.85 : 1
  let fluid: Fluid | null = null
  let stir = new Stir(1, 1, 1)
  let lay = layoutFor(1)
  let simT = 0
  let shapeAge = 0
  let flash: [number, number, number] = [0, 0, 0]
  let look: [number, number] = [0, 0]
  let lookTarget: [number, number] = [0, 0]
  let frame = 0

  const stepSim = (dt: number) => {
    const f = fluid as Fluid
    simT += dt
    shapeAge += dt
    if (shapeAge > 0.2) {
      f.updateShape(simT, lay.star, lay.calm)
      shapeAge = 0
    }
    const shock = stir.shock(simT)
    flash = shock.flash
    f.splat([...stir.hands(simT, dt), ...stir.drain()])
    f.step(dt, simT, shock.push, CURL)
    stars.step(dt, f.vel.read.tex, [1 / f.size.simW, 1 / f.size.simH], shock.push, f.aspect, f.size.simH)
  }

  const advance = (seconds: number) => {
    const n = Math.round(seconds / STEP)
    for (let i = 0; i < n; i++) {
      stepSim(STEP)
      if (i % 40 === 39) gl.flush()
    }
  }

  const build = () => {
    const aspect = Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight)
    const sShort = opts.phone ? 112 : 192
    const dShort = opts.phone ? 420 : 720
    const fit = (short: number): [number, number] =>
      aspect >= 1 ? [Math.round(short * aspect), short] : [short, Math.round(short / aspect)]
    const [simW, simH] = fit(sShort)
    const [dyeW, dyeH] = fit(dShort)
    fluid?.dispose()
    fluid = new Fluid(gl, passes, progs, fmt, {simW, simH, dyeW, dyeH}, opts.phone ? 14 : 22)
    lay = layoutFor(aspect)
    stir = new Stir(simW, simH, aspect, lay.calm)
    simT = 0
    fluid.updateShape(0, lay.star, lay.calm)
    fluid.fillFromShape()
    advance(WARMUP)
  }

  const draw = () => {
    const f = fluid as Fluid
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr * scale))
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr * scale))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    look = [look[0] + (lookTarget[0] - look[0]) * 0.03, look[1] + (lookTarget[1] - look[1]) * 0.03]
    renderer.ensure(w, h, f)
    renderer.draw(f, stars, {time: simT, star: lay.star, look, flash, frame: frame++}, [w, h], opts.phone)
  }

  build()
  if (opts.fixedT !== null) advance(Math.max(0, opts.fixedT))

  let active = true
  let raf = 0
  let prev = performance.now()
  let acc = 0
  let frames = 0
  const slow = slowGate()

  const tick = (now: number) => {
    const ms = now - prev
    prev = now
    const dt = Math.min(Math.max(ms, 0) / 1000, STEP)
    if (dt > 0) stepSim(dt)
    draw()
    acc += ms
    frames += 1
    if (frames === 40 || acc > 700) {
      const avg = acc / frames
      if (slow(avg) && scale > 0.45) scale = Math.max(0.45, scale * slowStep(avg))
      else if (avg < 14 && scale < (opts.phone ? 0.85 : 1)) scale = Math.min(1, scale * 1.08)
      frames = 0
      acc = 0
    }
    if (active) raf = requestAnimationFrame(tick)
  }

  const frozen = opts.still || opts.fixedT !== null
  const start = () => {
    cancelAnimationFrame(raf)
    prev = performance.now()
    if (frozen) draw()
    else if (active) raf = requestAnimationFrame(tick)
  }

  // ---- pointer: hover stirs everywhere; drag and click only on the lab page ----
  let last: [number, number] | null = null
  let dragging = false
  let down: {x: number; y: number; at: number} | null = null
  const toUv = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]
  }
  const onMove = (e: PointerEvent) => {
    const [x, y] = toUv(e)
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      last = null
      return
    }
    lookTarget = [(x - 0.5) * 2, (y - 0.5) * 2]
    if (last && !frozen) stir.move(last[0], last[1], x, y, dragging)
    last = [x, y]
  }
  const onDown = (e: PointerEvent) => {
    dragging = true
    down = {x: e.clientX, y: e.clientY, at: performance.now()}
    canvas.setPointerCapture?.(e.pointerId)
  }
  const onUp = (e: PointerEvent) => {
    dragging = false
    if (down && performance.now() - down.at < 300 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10) {
      const [x, y] = toUv(e)
      stir.nova(x, y, simT)
    }
    down = null
  }
  const onResize = () => {
    const f = fluid as Fluid
    const aspect = Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight)
    // phone toolbars nudge the height all the time: rebuild only on a real shape change
    if (Math.abs(Math.log(aspect / f.aspect)) > 0.2) build()
    start()
  }

  window.addEventListener("pointermove", onMove, {passive: true})
  window.addEventListener("resize", onResize)
  if (opts.interactive) {
    canvas.style.touchAction = "none"
    canvas.addEventListener("pointerdown", onDown)
    canvas.addEventListener("pointerup", onUp)
  }
  draw()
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
      window.removeEventListener("resize", onResize)
      canvas.removeEventListener("pointerdown", onDown)
      canvas.removeEventListener("pointerup", onUp)
      fluid?.dispose()
      stars.dispose()
      renderer.dispose()
      passes.dispose()
      const left = (live.get(canvas) ?? 1) - 1
      live.set(canvas, left)
      if (left === 0) gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}
