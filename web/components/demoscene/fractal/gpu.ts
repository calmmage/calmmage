// Small WebGL 2 helpers: programs, the low-res march target (color + packed depth), the sprite buffer.
type GL = WebGL2RenderingContext

function compile(gl: GL, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)
  if (!s) throw new Error("fractal: no shader")
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("fractal: " + (gl.getShaderInfoLog(s) || "compile"))
  return s
}

export type Program = {prog: WebGLProgram; u: (name: string) => WebGLUniformLocation | null; free: () => void}

export function program(gl: GL, vs: string, fs: string): Program {
  const p = gl.createProgram()
  if (!p) throw new Error("fractal: no program")
  const a = compile(gl, gl.VERTEX_SHADER, vs)
  const b = compile(gl, gl.FRAGMENT_SHADER, fs)
  gl.attachShader(p, a)
  gl.attachShader(p, b)
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("fractal: link " + gl.getProgramInfoLog(p))
  gl.deleteShader(a)
  gl.deleteShader(b)
  const cache = new Map<string, WebGLUniformLocation | null>()
  const u = (n: string) => {
    if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n))
    return cache.get(n) ?? null
  }
  return {prog: p, u, free: () => gl.deleteProgram(p)}
}

/** Full-screen triangle VAO bound to attribute 0. */
export function triangle(gl: GL) {
  const vao = gl.createVertexArray()
  const buf = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(null)
  return {vao, free: () => (gl.deleteBuffer(buf), gl.deleteVertexArray(vao))}
}

/** One float seed per sprite at attribute 0. */
export function seeds(gl: GL, count: number) {
  const vao = gl.createVertexArray()
  const buf = gl.createBuffer()
  const data = new Float32Array(count)
  for (let i = 0; i < count; i++) data[i] = i
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(null)
  return {vao, count, free: () => (gl.deleteBuffer(buf), gl.deleteVertexArray(vao))}
}

function tex(gl: GL, w: number, h: number, filter: number) {
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return t
}

export type Target = {fbo: WebGLFramebuffer | null; color: WebGLTexture | null; depth: WebGLTexture | null; w: number; h: number}

/** The march target: color (linear, upscaled) + packed distance (nearest: bytes must not blend). */
export function target(gl: GL, w: number, h: number): Target {
  const color = tex(gl, w, h, gl.LINEAR)
  const depth = tex(gl, w, h, gl.NEAREST)
  const fbo = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, depth, 0)
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("fractal: framebuffer")
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  return {fbo, color, depth, w, h}
}

export function freeTarget(gl: GL, t: Target | null) {
  if (!t) return
  gl.deleteFramebuffer(t.fbo)
  gl.deleteTexture(t.color)
  gl.deleteTexture(t.depth)
}
