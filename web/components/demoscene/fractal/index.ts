// Fractal flythrough (node 02): a raymarched Kleinian cathedral, light packets crawling over its lace,
// pulse fronts sweeping through. Raw WebGL 2: a low-res raymarch (color + packed depth), a full-res
// composite, then thousands of sprites snapped onto the surface and depth-tested against the march.
import type {DemoMount} from "../types"
import {slowGate, slowStep} from "../adapt"
import {cameraAt, pathPoint, pointAlong, SPEED, type V3} from "./camera"
import {acquireGL} from "./context"
import {freeTarget, program, seeds, target, triangle, type Target} from "./gpu"
import {blitFragment, blitVertex, particleFragment, particleVertex} from "./particles"
import {fragmentSource, header, vertexSource, type Quality} from "./shader"

const FOCAL = 1.55
const AUTO_PERIOD = 7.5 // seconds between the automatic pulse fronts

/** The automatic front for time t: born far ahead on the path, it rushes back through the camera. */
function autoPulse(t: number): [V3, number] {
  const born = Math.floor(t / AUTO_PERIOD) * AUTO_PERIOD
  return [pathPoint(born * SPEED + 14), born]
}

export const mount: DemoMount = async (canvas, opts) => {
  const {gl, release} = await acquireGL(canvas)
  const q: Quality = opts.phone ? {steps: 72, shadowSteps: 14, iter: 6, snap: 4} : {steps: 110, shadowSteps: 22, iter: 7, snap: 5}
  const march = program(gl, vertexSource, fragmentSource(q))
  const blit = program(gl, blitVertex, blitFragment)
  const sprites = program(gl, particleVertex(header(q)), particleFragment)
  const tri = triangle(gl)
  const pts = seeds(gl, opts.phone ? 7000 : 16000)

  const calm = opts.interactive ? 0 : opts.phone ? 2 : 1
  // march resolution in CSS pixels: start modest, climb while frames keep up, never climb past a drop
  // a single frame (poster, ?t=, reduced motion) is rendered at full march resolution
  let scale = opts.still || opts.fixedT !== null ? 1 : opts.phone ? 0.75 : 0.6
  let ceiling = 1
  let rt: Target | null = null
  let look: [number, number] = [0, 0]
  let lookTarget: [number, number] = [0, 0]
  // user pulse slots: origin + birth time (seconds of the demo clock)
  const user: [V3, number][] = [[[0, 0, 0], -100], [[0, 0, 0], -100]]
  let nextSlot = 0
  let flare: [V3, number] = [[0, 0, 0], -100] // lab click: a point light
  let lastHoverPulse = -100
  let active = true
  let raf = 0
  let frames = 0
  const slow = slowGate()
  let acc = 0
  let prev = performance.now()
  const t0 = prev - 26_000 // start mid-flight: the first frame is the poster
  const clock = () => opts.fixedT ?? (performance.now() - t0) / 1000
  const pulseData = new Float32Array(12)

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr))
    const ch = Math.max(1, Math.floor(canvas.clientHeight * dpr))
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
    }
    const w = Math.max(1, Math.floor(canvas.clientWidth * scale))
    const h = Math.max(1, Math.floor(canvas.clientHeight * scale))
    if (!rt || rt.w !== w || rt.h !== h) {
      freeTarget(gl, rt)
      rt = target(gl, w, h)
    }
    return rt
  }

  const camUniforms = (p: typeof march, cam: ReturnType<typeof cameraAt>, t: number) => {
    gl.uniform1f(p.u("uTime"), t)
    gl.uniform3fv(p.u("uRo"), cam.ro)
    gl.uniform3fv(p.u("uFwd"), cam.fwd)
    gl.uniform3fv(p.u("uRight"), cam.right)
    gl.uniform3fv(p.u("uUp"), cam.up)
    gl.uniform4fv(p.u("uPulse"), pulseData)
    gl.uniform1f(p.u("uFocal"), FOCAL)
    gl.uniform1f(p.u("uCalm"), calm)
  }

  const draw = () => {
    const t = clock()
    look = [look[0] + (lookTarget[0] - look[0]) * 0.03, look[1] + (lookTarget[1] - look[1]) * 0.03]
    const cam = cameraAt(t, look)
    const [ao, ab] = autoPulse(t)
    pulseData.set([...ao, ab, ...user[0][0], user[0][1], ...user[1][0], user[1][1]])
    const r = resize()
    // 1. raymarch into the low-res target
    gl.bindFramebuffer(gl.FRAMEBUFFER, r.fbo)
    gl.viewport(0, 0, r.w, r.h)
    gl.useProgram(march.prog)
    camUniforms(march, cam, t)
    gl.uniform2f(march.u("uRes"), r.w, r.h)
    gl.uniform4f(march.u("uFlare"), ...flare[0], flare[1])
    gl.bindVertexArray(tri.vao)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // 2. upscale to the canvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(blit.prog)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, r.color)
    gl.uniform1i(blit.u("uColor"), 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // 3. packets at full resolution, additive, hidden behind nearer structure
    gl.useProgram(sprites.prog)
    camUniforms(sprites, cam, t)
    gl.uniform2f(sprites.u("uRes"), canvas.width, canvas.height)
    gl.uniform1f(sprites.u("uSpeed"), SPEED)
    gl.uniform1f(sprites.u("uSize"), 1)
    gl.bindTexture(gl.TEXTURE_2D, r.depth)
    gl.uniform1i(sprites.u("uDepth"), 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.bindVertexArray(pts.vao)
    gl.drawArrays(gl.POINTS, 0, pts.count)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
  }

  const tick = (now: number) => {
    acc += now - prev
    prev = now
    draw()
    frames += 1
    if (frames === 30 || acc > 700) {
      const avg = acc / frames
      if (slow(avg) && scale > 0.3) {
        scale = Math.max(0.3, scale * slowStep(avg))
        ceiling = scale
      } else if (avg < 17.5 && scale < ceiling) scale = Math.min(ceiling, scale * 1.06)
      frames = 0
      acc = 0
    }
    if (active) raf = requestAnimationFrame(tick)
  }

  /** Screen point (client px) → a world point a few units into the structure under it. */
  const fire = (cx: number, cy: number, dist: number) => {
    const b = canvas.getBoundingClientRect()
    const sx = ((cx - b.left) / b.width - 0.5) * 2 * (b.width / b.height)
    const sy = (0.5 - (cy - b.top) / b.height) * 2
    const t = clock()
    user[nextSlot] = [pointAlong(cameraAt(t, look), sx, sy, dist, FOCAL), t]
    nextSlot = 1 - nextSlot
    return user[1 - nextSlot]
  }

  const onMove = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    lookTarget = [((e.clientX - b.left) / b.width - 0.5) * 2, (0.5 - (e.clientY - b.top) / b.height) * 2]
    // hover sends a soft pulse from under the cursor, at most every 1.6 s
    const t = clock()
    if (t - lastHoverPulse > 1.6) {
      lastHoverPulse = t
      fire(e.clientX, e.clientY, 2.2)
    }
  }
  // lab: a click is a flare right where you point
  const onDown = (e: PointerEvent) => {
    flare = fire(e.clientX, e.clientY, 1.4)
  }

  const start = () => {
    cancelAnimationFrame(raf)
    prev = performance.now()
    if (opts.still || opts.fixedT !== null) draw()
    else if (active) raf = requestAnimationFrame(tick)
  }

  window.addEventListener("pointermove", onMove, {passive: true})
  if (opts.interactive) window.addEventListener("pointerdown", onDown)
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
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("resize", start)
      freeTarget(gl, rt)
      ;[march, blit, sprites, tri, pts].forEach((x) => x.free())
      release()
    },
  }
}
