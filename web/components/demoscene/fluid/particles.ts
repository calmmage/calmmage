// Tens of thousands of stars carried by the gas: a GPGPU ping-pong of positions, drawn as soft points.
import * as twgl from "twgl.js"
import {type Formats, type GL, type Passes, type Swap, type Target, freeSwap, swap} from "./gl"
import {DRAW_FS, DRAW_VS, UPDATE} from "./particle-shaders"
import {VS} from "./sim-shaders"

/** Seeded PRNG: the same stars every load, so ?t= frames are reproducible. */
function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Particles {
  state: Swap
  private update: twgl.ProgramInfo
  private draw: twgl.ProgramInfo
  private seed = 0

  constructor(private gl: GL, private passes: Passes, fmt: Formats, readonly side: number) {
    this.update = passes.program(VS, UPDATE)
    this.draw = passes.program(DRAW_VS, DRAW_FS)
    this.state = swap(gl, side, side, fmt.pos, gl.NEAREST)
    const n = side * side
    const data = new Float32Array(n * 4)
    const rnd = mulberry32(146)
    for (let i = 0; i < n; i++) data.set([rnd(), rnd(), 0.15 + 0.85 * rnd(), rnd()], i * 4)
    gl.bindTexture(gl.TEXTURE_2D, this.state.read.tex)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, side, side, gl.RGBA, gl.FLOAT, data)
  }

  get count() {
    return this.side * this.side
  }

  step(dt: number, vel: WebGLTexture, texel: [number, number], push: [number, number, number, number], aspect: number, simH: number) {
    this.seed = (this.seed + 1) % 997
    this.passes.run(this.update, {
      uState: this.state.read.tex,
      uVel: vel,
      uTexel: texel,
      uDt: dt,
      uSeed: this.seed,
      uPush: push,
      uAspect: aspect,
      uSimH: simH,
    }, this.state.write)
    this.state.swap()
  }

  /** Additively draw into `into` (the HDR scene). */
  render(into: Target, dye: WebGLTexture, u: {px: number; time: number; look: [number, number]; gain: number}) {
    const gl = this.gl
    twgl.bindFramebufferInfo(gl, into.fbi)
    gl.useProgram(this.draw.program)
    twgl.setUniforms(this.draw, {uState: this.state.read.tex, uDye: dye, uW: this.side, uPx: u.px, uTime: u.time, uLook: u.look, uGain: u.gain})
    gl.bindVertexArray(this.passes.empty)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.drawArrays(gl.POINTS, 0, this.count)
    gl.disable(gl.BLEND)
  }

  dispose() {
    freeSwap(this.gl, this.state)
  }
}
