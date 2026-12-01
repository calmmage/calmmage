// Pillar field: an endless grid of boxes in coordinated motion under a glowing star sky; a front turns it
// into a glowing CAD carcass and rebuilds it (clock; on the lab page also on click).
import type {DemoMount} from "../types"
import {cameraAt, groundPoint} from "./camera"
import {fragmentSource, vertexSource} from "./shader"
import {clockSweep, pointSweep} from "./sweep"
import {slowGate, slowStep} from "../adapt"

type GL = WebGLRenderingContext

function compile(gl: GL, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)
  if (!s) throw new Error("no shader")
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "compile")
  return s
}

function makeProgram(gl: GL, phone: boolean): WebGLProgram {
  const p = gl.createProgram()
  if (!p) throw new Error("no program")
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vertexSource))
  // phones walk fewer cells per ray
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, phone ? fragmentSource.replace("i < 90", "i < 72") : fragmentSource))
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link")
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(p, "aPos")
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.useProgram(p)
  return p
}

export const mount: DemoMount = async (canvas, opts) => {
  const gl = canvas.getContext("webgl", {antialias: false, alpha: false, powerPreference: "high-performance"}) as GL | null
  if (!gl) throw new Error("no webgl")
  const prog = makeProgram(gl, opts.phone)
  const u = (n: string) => gl.getUniformLocation(prog, n)
  const U = {res: u("uRes"), time: u("uTime"), ro: u("uRo"), fwd: u("uFwd"), right: u("uRight"), up: u("uUp"), ptr: u("uPtr"), amp: u("uPtrAmp"), swA: u("uSwA"), swB: u("uSwB"), text: u("uText")}

  let scale = opts.phone ? 0.5 : 0.7
  const top = opts.phone ? 0.75 : 1
  let look: [number, number] = [0, 0]
  let lookTarget: [number, number] = [0, 0]
  let ptr: [number, number] = [0, -999]
  let amp = 0
  let lastMove = -10
  let clickAt: [number, number] | null = null
  let clickT = 0
  let active = true
  let raf = 0
  let frames = 0
  let acc = 0
  const slow = slowGate()
  let prev = performance.now()
  const t0 = prev - 12_000 // start mid-flight, not on an empty first frame

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr * scale))
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr * scale))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }

  const draw = (now: number) => {
    const t = opts.fixedT ?? (now - t0) / 1000
    look = [look[0] + (lookTarget[0] - look[0]) * 0.04, look[1] + (lookTarget[1] - look[1]) * 0.04]
    amp = Math.max(0, Math.min(1, 1.6 - (t - lastMove) * 0.35))
    const cam = cameraAt(t, look)
    resize()
    gl.uniform2f(U.res, canvas.width, canvas.height)
    gl.uniform1f(U.time, t)
    gl.uniform3fv(U.ro, cam.ro)
    gl.uniform3fv(U.fwd, cam.fwd)
    gl.uniform3fv(U.right, cam.right)
    gl.uniform3fv(U.up, cam.up)
    gl.uniform2f(U.ptr, ptr[0], ptr[1])
    gl.uniform1f(U.amp, amp)
    gl.uniform1f(U.text, opts.interactive ? 0.35 : 1)
    gl.uniform4fv(U.swA, clockSweep(t))
    gl.uniform4fv(U.swB, pointSweep(t, clickAt, clickT))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const tick = (now: number) => {
    acc += now - prev
    prev = now
    draw(now)
    frames += 1
    if (frames === 40 || acc > 700) {
      const avg = acc / frames
      if (slow(avg) && scale > 0.3) scale = Math.max(0.3, scale * slowStep(avg))
      // phones stop at 0.75: a fast frame must not climb to full density and heat the phone (mobile-navigation, node 13)
      else if (avg < 13 && scale < top) scale = Math.min(top, scale * 1.1)
      frames = 0
      acc = 0
    }
    if (active) raf = requestAnimationFrame(tick)
  }

  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    const uv: [number, number] = [((x - 0.5) * 2 * r.width) / r.height, (0.5 - y) * 2]
    const t = (performance.now() - t0) / 1000
    return {x, y, t, g: groundPoint(cameraAt(t, look), uv)}
  }

  const onMove = (e: PointerEvent) => {
    const {x, y, t, g} = pick(e)
    lookTarget = [(x - 0.5) * 2, (0.5 - y) * 2]
    if (g) {
      ptr = g
      lastMove = t
    }
  }

  // Lab only: a click on the field starts a carcass sweep from that point.
  const onDown = (e: PointerEvent) => {
    if ((e.target as Element | null)?.closest?.("a, button, input, select, textarea")) return
    const {t, g} = pick(e)
    if (g) {
      clickAt = g
      clickT = t
    }
  }

  const start = () => {
    cancelAnimationFrame(raf)
    prev = performance.now()
    if (opts.still || opts.fixedT !== null) draw(prev)
    else if (active) raf = requestAnimationFrame(tick)
  }

  window.addEventListener("pointermove", onMove, {passive: true})
  if (opts.interactive) window.addEventListener("pointerdown", onDown, {passive: true})
  window.addEventListener("resize", start)
  draw(performance.now())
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
      // React dev mounts twice on one canvas (one shared context): free our objects, never lose the context.
      gl.deleteProgram(prog)
      window.removeEventListener("resize", start)
    },
  }
}
