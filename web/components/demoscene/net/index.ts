// Net of light: the site's cloth study taken into the night sky. A vast mantle of fine glowing threads
// with star knots, hung from a few big stars, billowing in slow wind. Simulated live (position-based
// cloth on the CPU), rendered with regl: lit fibres, satin sheen, warm light through the gauze, bloom.
import type {DemoMount} from "../types"
import {slowGate, slowStep} from "../adapt"
import type {Camera} from "./camera"
import {cameraAt, layoutFor} from "./camera"
import {attachHands} from "./input"
import type {Look} from "./render"
import {makeRenderer} from "./render"
import {reseam} from "./seams"
import {Cloth} from "./sim"

const STEP = 1 / 60
const START = 14 // scene seconds at the first live frame: mid-billow, never an empty poster

function buildCloth(aspect: number, phone: boolean) {
  const layout = layoutFor(aspect)
  const nx = phone ? 72 : 160
  const h = layout.width / (nx - 1)
  const ny = Math.round(layout.height / h) + 1
  const c = new Cloth(nx, ny, layout)
  if (phone) c.iterations = 4
  return c
}

/** Hang the cloth, let it settle, then simulate the last seconds before `t` so any frame is mid-motion. */
function prime(c: Cloth, t: number) {
  const t0 = Math.max(0, t - 5)
  c.reset(t0)
  reseam(c)
  for (let s = 0; s < 90; s++) c.step(t0, STEP, null)
  for (let tt = t0; tt < t - 1e-6; tt += STEP) c.step(tt, STEP, null)
}

export const mount: DemoMount = async (canvas, opts) => {
  const renderer = makeRenderer(canvas)
  const aspectNow = () => canvas.clientWidth / Math.max(1, canvas.clientHeight)
  let portrait = aspectNow() < 1
  let cloth = buildCloth(aspectNow(), opts.phone)
  let simT = opts.fixedT ?? START
  prime(cloth, simT)
  let cam: Camera = cameraAt(simT, aspectNow(), [0, 0])
  const hands = attachHands(canvas, () => cloth, () => cam, opts.interactive, opts.phone)

  let scale = opts.phone ? 0.75 : 0.85
  let active = true
  let raf = 0
  let prev = performance.now()
  let acc = 0
  let frames = 0
  const slow = slowGate()
  let frameMs = 0

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr * scale))
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr * scale))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    if (aspectNow() < 1 !== portrait) {
      portrait = !portrait
      cloth = buildCloth(aspectNow(), opts.phone)
      prime(cloth, simT)
    }
  }

  const lookFor = (): Look => {
    const px = canvas.width / Math.max(1, canvas.clientWidth)
    const g = Math.min(1.25, Math.max(0.7, canvas.clientHeight / 900))
    return {
      px: px * g,
      thread: Math.max(1, px * 0.95),
      grid: [(cloth.nx - 1) * 2, (cloth.ny - 1) * 2],
      hem: portrait ? 0.45 : 0.3,
      fog: portrait ? 0.05 : 0.045,
      fogStart: portrait ? 16 : 15,
      calmLeft: !opts.interactive && !portrait ? 1 : 0,
      calmBottom: !opts.interactive && portrait ? 1 : 0,
      gain: portrait ? 0.6 : 1, // the narrow view stacks more folds per pixel
    }
  }

  const draw = () => {
    resize()
    hands.update()
    cam = cameraAt(simT, aspectNow(), hands.look, !opts.interactive && !portrait ? -2.2 : 0)
    renderer.draw(cloth, cam, simT, lookFor())
  }

  const tick = (now: number) => {
    if (!active) return // a cancelled frame can still arrive (virtual clocks ignore cancelAnimationFrame)
    const dt = Math.min(0.1, (now - prev) / 1000)
    prev = now
    acc += dt
    let steps = 0
    while (acc >= STEP && steps < 2) {
      cloth.step(simT, STEP, hands.push(cam, simT))
      simT += STEP
      acc -= STEP
      steps++
    }
    if (steps === 2) acc = Math.min(acc, STEP)
    draw()
    frameMs += dt * 1000
    if (++frames === 40 || frameMs > 700) {
      const avg = frameMs / frames
      if (slow(avg) && scale > 0.4) scale = Math.max(0.4, scale * slowStep(avg))
      else if (avg < 14 && scale < 1) scale = Math.min(1, scale * 1.08)
      frames = 0
      frameMs = 0
    }
    if (active) raf = requestAnimationFrame(tick)
  }

  const start = () => {
    cancelAnimationFrame(raf)
    prev = performance.now()
    if (opts.still || opts.fixedT !== null) draw()
    else if (active) raf = requestAnimationFrame(tick)
  }

  window.addEventListener("resize", start)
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
      window.removeEventListener("resize", start)
      hands.dispose()
      renderer.destroy()
    },
  }
}
