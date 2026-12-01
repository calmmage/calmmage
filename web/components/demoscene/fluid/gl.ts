// WebGL 2 plumbing for the nebula: context, float render-target formats, ping-pong targets, programs.
import * as twgl from "twgl.js"

export type GL = WebGL2RenderingContext
export type Fmt = {internal: number; format: number; type: number}
export type Target = {fbi: twgl.FramebufferInfo; tex: WebGLTexture; w: number; h: number}
export type Swap = {read: Target; write: Target; swap(): void}
export type Formats = {rgba: Fmt; rg: Fmt; r: Fmt; pos: Fmt}
export type Uniforms = Record<string, unknown>

export function createContext(canvas: HTMLCanvasElement): GL {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  })
  if (!gl) throw new Error("fluid: no WebGL 2")
  return gl
}

function renderable(gl: GL, f: Fmt): boolean {
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texImage2D(gl.TEXTURE_2D, 0, f.internal, 4, 4, 0, f.format, f.type, null)
  const fb = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(fb)
  gl.deleteTexture(tex)
  return ok
}

/**
 * Half-float targets for the simulation (EXT_color_buffer_float, or the older half-float extension some
 * mobile WebGL 2 drivers expose instead). RG/R fall back to RGBA when a driver can't render to them.
 * Particle positions want 32-bit floats (half floats quantise slow drifts); 16-bit is the fallback.
 * No renderable float format at all → throw, the host shows the poster.
 */
export function pickFormats(gl: GL): Formats {
  const full = !!gl.getExtension("EXT_color_buffer_float")
  if (!full) gl.getExtension("EXT_color_buffer_half_float")
  const H = gl.HALF_FLOAT
  const rgba = {internal: gl.RGBA16F, format: gl.RGBA, type: H}
  if (!renderable(gl, rgba)) throw new Error("fluid: no half-float render targets")
  const pick = (f: Fmt) => (renderable(gl, f) ? f : rgba)
  const pos32 = {internal: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT}
  return {
    rgba,
    rg: pick({internal: gl.RG16F, format: gl.RG, type: H}),
    r: pick({internal: gl.R16F, format: gl.RED, type: H}),
    pos: full && renderable(gl, pos32) ? pos32 : rgba,
  }
}

export function target(gl: GL, w: number, h: number, f: Fmt, filter: number = gl.LINEAR): Target {
  const tex = twgl.createTexture(gl, {
    width: w,
    height: h,
    internalFormat: f.internal,
    format: f.format,
    type: f.type,
    min: filter,
    mag: filter,
    wrap: gl.CLAMP_TO_EDGE,
    auto: false,
  })
  const fbi = twgl.createFramebufferInfo(gl, [{attachment: tex}], w, h)
  gl.clearColor(0, 0, 0, 0)
  gl.clear(gl.COLOR_BUFFER_BIT)
  return {fbi, tex, w, h}
}

export function swap(gl: GL, w: number, h: number, f: Fmt, filter?: number): Swap {
  const s = {read: target(gl, w, h, f, filter), write: target(gl, w, h, f, filter), swap() {
    const t = s.read
    s.read = s.write
    s.write = t
  }}
  return s
}

export function freeTarget(gl: GL, t: Target) {
  gl.deleteFramebuffer(t.fbi.framebuffer)
  gl.deleteTexture(t.tex)
}

export function freeSwap(gl: GL, s: Swap) {
  freeTarget(gl, s.read)
  freeTarget(gl, s.write)
}

/** Full-screen triangle shared by every pass (attribute 0), plus an empty VAO for attribute-less draws. */
export class Passes {
  private quad: WebGLVertexArrayObject
  readonly empty: WebGLVertexArrayObject
  private buf: WebGLBuffer
  private progs: twgl.ProgramInfo[] = []

  constructor(private gl: GL) {
    this.buf = gl.createBuffer() as WebGLBuffer
    this.quad = gl.createVertexArray() as WebGLVertexArrayObject
    this.empty = gl.createVertexArray() as WebGLVertexArrayObject
    gl.bindVertexArray(this.quad)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindVertexArray(null)
  }

  program(vs: string, fs: string): twgl.ProgramInfo {
    let err = ""
    const pi = twgl.createProgramInfo(this.gl, [vs, fs], {attribLocations: {aPos: 0}, errorCallback: (m: string) => (err += m)})
    if (!pi) {
      const gl = this.gl
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const s = gl.createShader(type) as WebGLShader
        gl.shaderSource(s, src)
        gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) err = gl.getShaderInfoLog(s) || err
        gl.deleteShader(s)
      }
      throw new Error("fluid: shader " + err.slice(0, 400))
    }
    this.progs.push(pi)
    return pi
  }

  /** Draw a full-screen pass into `to` (null = the canvas). */
  run(pi: twgl.ProgramInfo, uniforms: Uniforms, to: Target | null, size?: [number, number]) {
    const gl = this.gl
    if (to) twgl.bindFramebufferInfo(gl, to.fbi)
    else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, size ? size[0] : gl.drawingBufferWidth, size ? size[1] : gl.drawingBufferHeight)
    }
    gl.useProgram(pi.program)
    twgl.setUniforms(pi, uniforms)
    gl.bindVertexArray(this.quad)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  dispose() {
    const gl = this.gl
    for (const p of this.progs) gl.deleteProgram(p.program)
    gl.deleteBuffer(this.buf)
    gl.deleteVertexArray(this.quad)
    gl.deleteVertexArray(this.empty)
  }
}
