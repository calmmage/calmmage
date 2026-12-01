"use client"

import {useEffect, useRef, useState} from "react"
import {cameraAt, groundPoint} from "./camera"
import {fragmentSource, vertexSource} from "./shader"

type GL = WebGLRenderingContext

function compile(gl: GL, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("demoscene shader:", gl.getShaderInfoLog(s))
    return null
  }
  return s
}

function makeProgram(gl: GL): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, vertexSource)
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  if (!vs || !fs) return null
  const p = gl.createProgram()
  if (!p) return null
  gl.attachShader(p, vs)
  gl.attachShader(p, fs)
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(p, "aPos")
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.useProgram(p)
  return p
}

/** Full-bleed realtime shader. Falls back to the poster when WebGL is missing; one still frame on reduced motion. */
export function DemosceneCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", {antialias: false, alpha: false, powerPreference: "high-performance"}) as GL | null
    const prog = gl ? makeProgram(gl) : null
    if (!gl || !prog) {
      setFailed(true)
      return
    }
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = {res: u("uRes"), time: u("uTime"), ro: u("uRo"), fwd: u("uFwd"), right: u("uRight"), up: u("uUp"), ptr: u("uPtr"), amp: u("uPtrAmp")}

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const params = new URLSearchParams(window.location.search)
    const fixedT = params.has("t") ? Number(params.get("t")) : null
    let scale = window.innerWidth < 700 ? 0.5 : 0.7
    let look: [number, number] = [0, 0]
    let lookTarget: [number, number] = [0, 0]
    let ptr: [number, number] = [0, -999]
    let amp = 0
    let lastMove = -10
    let visible = true
    let raf = 0
    let frames = 0
    let acc = 0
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
      const t = fixedT ?? (now - t0) / 1000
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
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      return {t, cam}
    }

    const tick = (now: number) => {
      const dt = now - prev
      prev = now
      draw(now)
      acc += dt
      frames += 1
      if (frames === 40) {
        const avg = acc / frames
        if (avg > 24 && scale > 0.3) scale *= 0.85
        else if (avg < 13 && scale < 1) scale = Math.min(1, scale * 1.1)
        frames = 0
        acc = 0
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(tick)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      lookTarget = [(x - 0.5) * 2, (0.5 - y) * 2]
      const uv: [number, number] = [((x - 0.5) * 2 * r.width) / r.height, (0.5 - y) * 2]
      const t = (performance.now() - t0) / 1000
      const g = groundPoint(cameraAt(t, look), uv)
      if (g) {
        ptr = g
        lastMove = t
      }
    }

    const start = () => {
      cancelAnimationFrame(raf)
      prev = performance.now()
      if (still || fixedT !== null) draw(prev)
      else raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
    })
    io.observe(canvas)
    const onVis = () => !document.hidden && start()
    document.addEventListener("visibilitychange", onVis)
    window.addEventListener("pointermove", onMove, {passive: true})
    window.addEventListener("resize", start)
    start()
    canvas.dataset.ready = "1"

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("resize", start)
    }
  }, [])

  return (
    <div className="demoscene-poster absolute inset-0">
      {!failed && <canvas ref={ref} className="h-full w-full" aria-hidden="true" />}
    </div>
  )
}
