// Galaxy (node 02, direction B): the old 5k-point blue star sphere unfolds into a GPU particle galaxy.
// three.js WebGPURenderer + TSL compute; falls back to WebGL 2 by itself (fewer stars there).
import * as THREE from "three/webgpu"
import {slowGate, slowStep} from "../adapt"
import type {DemoMount} from "../types"
import {frameFor, planePoint, poseCamera, type View} from "./camera"
import {buildGalaxy, countsFor} from "./scene"

const T_START = 1.6 // live clock starts with the sphere already beginning to unfold
const STILL_T = 26

export const mount: DemoMount = async (canvas, opts) => {
  const forceWebGL = new URLSearchParams(window.location.search).has("gl")
  const renderer = new THREE.WebGPURenderer({canvas, antialias: false, alpha: false, forceWebGL, powerPreference: "high-performance"})
  await renderer.init()
  const webgl = Boolean((renderer.backend as {isWebGLBackend?: boolean}).isWebGLBackend)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.72
  const g = buildGalaxy(renderer, countsFor(opts.phone, webgl))
  const {U, camera} = g
  canvas.dataset.backend = webgl ? "webgl2" : "webgpu"

  const frame = frameFor(opts.interactive, opts.phone)
  const view: View = {az: 0, el: 0, zoom: 1, lookX: 0, lookY: 0}
  const look = {x: 0, y: 0}
  const ptr = {x: 0.5, y: 0.5, seen: false, at: -99}
  const wellTarget = new THREE.Vector3()
  const hit = new THREE.Vector3()
  let wellOn = false
  let scale = opts.phone ? 0.75 : 0.85
  let active = true
  let raf = 0
  let frames = 0
  const slow = slowGate()
  let acc = 0
  let prev = performance.now()
  let simT = T_START

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * scale
    const w = Math.max(1, canvas.clientWidth)
    const h = Math.max(1, canvas.clientHeight)
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr)
    const size = renderer.getSize(new THREE.Vector2())
    if (size.x !== w || size.y !== h) renderer.setSize(w, h, false)
    U.pxK.value = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / (h * dpr)
    return [w, h]
  }

  const draw = (t: number, dt: number, live: boolean) => {
    const [w, h] = resize()
    look.x += (view.lookX - look.x) * 0.03
    look.y += (view.lookY - look.y) * 0.03
    poseCamera(camera, t, {...view, lookX: look.x, lookY: look.y}, frame, w, h)
    U.time.value = t
    U.dt.value = dt
    U.sim.value = live ? 1 : 0
    if (live) {
      if (ptr.seen && planePoint(camera, ptr.x, ptr.y, hit)) {
        wellTarget.copy(hit)
        wellOn = t - ptr.at < (opts.interactive ? 5 : 2.5)
      } else wellOn = false
      U.well.value.lerp(wellTarget, 0.12)
      U.wellAmp.value += ((wellOn ? (opts.interactive ? 1.3 : 0.8) : 0) - U.wellAmp.value) * 0.05
      U.burstAge.value += dt
    }
    for (const c of g.computes) renderer.compute(c)
    g.pipeline.render()
  }

  const tick = (now: number) => {
    if (!active) return
    const ms = now - prev
    prev = now
    const dt = Math.min(ms, 50) / 1000
    simT += dt
    draw(simT, dt, true)
    acc += ms
    frames += 1
    if (frames === 40 || acc > 700) {
      const avg = acc / frames
      if (slow(avg) && scale > 0.45) scale = Math.max(0.45, scale * slowStep(avg))
      else if (avg < 14 && scale < 1) scale = Math.min(1, scale * 1.08)
      frames = 0
      acc = 0
    }
    if (active) raf = requestAnimationFrame(tick)
  }

  const fixed = opts.fixedT !== null ? opts.fixedT : opts.still ? STILL_T : null
  const start = () => {
    cancelAnimationFrame(raf)
    prev = performance.now()
    if (fixed !== null) draw(fixed, 0, false)
    else if (active) raf = requestAnimationFrame(tick)
  }

  // pointer: hover = gravity well (both); lab adds drag to orbit, click for a shockwave, wheel to zoom
  let drag: {x: number; y: number; az: number; el: number; moved: number} | null = null
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ptr.x = (e.clientX - r.left) / r.width
    ptr.y = (e.clientY - r.top) / r.height
    ptr.seen = true
    ptr.at = simT
    view.lookX = (ptr.x - 0.5) * 2
    view.lookY = (0.5 - ptr.y) * 2
    if (drag) {
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy))
      view.az = drag.az - dx * 0.005
      view.el = drag.el + dy * 0.004
    }
  }
  const onDown = (e: PointerEvent) => {
    drag = {x: e.clientX, y: e.clientY, az: view.az, el: view.el, moved: 0}
  }
  const onUp = () => {
    if (drag && drag.moved < 6 && planePoint(camera, ptr.x, ptr.y, hit)) {
      U.burst.value.copy(hit)
      U.burstAge.value = 0
    }
    drag = null
  }
  const onWheel = (e: WheelEvent) => {
    e.preventDefault()
    view.zoom = Math.min(1.8, Math.max(0.45, view.zoom * Math.exp(e.deltaY * 0.001)))
  }

  window.addEventListener("pointermove", onMove, {passive: true})
  window.addEventListener("resize", start)
  const prevTouch = canvas.style.touchAction
  if (opts.interactive) {
    canvas.style.touchAction = "none"
    canvas.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    canvas.addEventListener("wheel", onWheel, {passive: false})
  }

  try {
    draw(fixed ?? simT, 0, fixed === null)
  } catch (err) {
    g.dispose()
    renderer.dispose()
    throw err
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
      canvas.removeEventListener("wheel", onWheel)
      canvas.style.touchAction = prevTouch
      g.dispose()
      renderer.dispose()
    },
  }
}
