// WebGL 2 context that survives the host re-mounting on the SAME canvas (React dev strict mode runs
// mount → dispose → mount): dispose only loses the context when no newer mount owns the canvas, and a
// mount that finds a lost context restores it first.
type GL = WebGL2RenderingContext

const generation = new WeakMap<HTMLCanvasElement, number>()
const losers = new WeakMap<HTMLCanvasElement, WEBGL_lose_context>()
const keepRestorable = (e: Event) => e.preventDefault()

export async function acquireGL(canvas: HTMLCanvasElement): Promise<{gl: GL; release: () => void}> {
  const gen = (generation.get(canvas) ?? 0) + 1
  generation.set(canvas, gen)
  canvas.addEventListener("webglcontextlost", keepRestorable)
  const gl = canvas.getContext("webgl2", {antialias: false, alpha: false, powerPreference: "high-performance"}) as GL | null
  if (!gl) throw new Error("fractal: no webgl2")
  if (gl.isContextLost()) {
    const ext = losers.get(canvas)
    if (!ext) throw new Error("fractal: context lost")
    await new Promise<void>((resolve) => {
      canvas.addEventListener("webglcontextrestored", () => resolve(), {once: true})
      ext.restoreContext()
    })
  }
  const ext = gl.getExtension("WEBGL_lose_context")
  if (ext) losers.set(canvas, ext)
  return {
    gl,
    release() {
      // the lost-event guard stays on the host's canvas (one shared no-op), so a later mount can restore
      if (generation.get(canvas) === gen) ext?.loseContext()
    },
  }
}
