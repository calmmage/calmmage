// Keeps a demoscene piece from stalling the page on machines without a real GPU.
// After-build gate, 1 Dec 2026: with software GL the hero ran at 3 fps and navigation took 3.9 s.

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i

/** True when the browser draws WebGL on the CPU (SwiftShader, llvmpipe, Microsoft Basic Render). */
export function softwareGL(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl")
    if (!gl) return false
    const info = gl.getExtension("WEBGL_debug_renderer_info")
    const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return SOFTWARE.test(name)
  } catch {
    return false
  }
}

/**
 * Watches the frame rate once the piece is live: after a short warm-up, if the median frame
 * takes longer than `slowMs` (under ~20 fps) the piece is too heavy here → `onSlow`.
 * Only visible time counts. Returns a cancel function.
 */
export function watchFrames(onSlow: () => void, {warmMs = 800, spanMs = 2500, slowMs = 50} = {}): () => void {
  let raf = 0
  let prev = 0
  let start = 0
  const gaps: number[] = []
  const tick = (now: number) => {
    if (document.hidden) {
      prev = 0
    } else if (prev) {
      if (!start) start = now
      if (now - start > warmMs) gaps.push(now - prev)
    }
    prev = document.hidden ? 0 : now
    if (start && now - start > warmMs + spanMs && gaps.length) {
      const median = [...gaps].sort((a, b) => a - b)[gaps.length >> 1]
      if (median > slowMs) onSlow()
      return
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(raf)
}
