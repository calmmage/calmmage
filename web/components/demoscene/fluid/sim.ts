// The fluid: velocity, pressure and a 3-channel dye (gas, dust, heat) stepped with stable fluids.
import type {ProgramInfo} from "twgl.js"
import {type Formats, type GL, type Passes, type Swap, type Target, freeSwap, freeTarget, swap, target} from "./gl"
import * as S from "./sim-shaders"

export type Splat = {x: number; y: number; r: number; vel: [number, number]; dye: [number, number, number]}
/** Supernova shock: centre x, y (uv), source strength (uv/s), soft core radius. strength 0 = off. */
export type Push = [number, number, number, number]
export type FluidSize = {simW: number; simH: number; dyeW: number; dyeH: number}

type Progs = Record<"advect" | "advectDye" | "shape" | "curl" | "vort" | "div" | "scale" | "pres" | "grad" | "splat", ProgramInfo>

export function fluidPrograms(p: Passes): Progs {
  return {
    advect: p.program(S.VS, S.ADVECT),
    advectDye: p.program(S.VS, S.ADVECT_DYE),
    shape: p.program(S.VS, S.SHAPE),
    curl: p.program(S.VS, S.CURL),
    vort: p.program(S.VS, S.VORTICITY),
    div: p.program(S.VS, S.DIVERGENCE),
    scale: p.program(S.VS, S.SCALE),
    pres: p.program(S.VS, S.PRESSURE),
    grad: p.program(S.VS, S.GRADIENT),
    splat: p.program(S.VS, S.SPLAT),
  }
}

export class Fluid {
  vel: Swap
  dye: Swap
  pres: Swap
  div: Target
  curl: Target
  shape: Target
  private hat: Target
  readonly aspect: number
  private texel: [number, number]

  constructor(
    private gl: GL,
    private passes: Passes,
    private p: Progs,
    fmt: Formats,
    readonly size: FluidSize,
    private jacobi: number,
  ) {
    const {simW, simH, dyeW, dyeH} = size
    this.aspect = simW / simH
    this.texel = [1 / simW, 1 / simH]
    this.vel = swap(gl, simW, simH, fmt.rg)
    this.pres = swap(gl, simW, simH, fmt.r, gl.NEAREST)
    this.div = target(gl, simW, simH, fmt.r, gl.NEAREST)
    this.curl = target(gl, simW, simH, fmt.r, gl.NEAREST)
    this.dye = swap(gl, dyeW, dyeH, fmt.rgba)
    this.shape = target(gl, Math.ceil(dyeW / 3), Math.ceil(dyeH / 3), fmt.rg)
    this.hat = target(gl, dyeW, dyeH, fmt.rgba)
  }

  /** Re-draw the slowly drifting nebula shape the dye relaxes toward. */
  updateShape(t: number, star: [number, number], calm: [number, number, number, number]) {
    this.passes.run(this.p.shape, {uAspect: this.aspect, uTime: t, uStar: star, uCalm: calm}, this.shape)
  }

  /** Start from the resting shape: the first frame is already a full nebula. */
  fillFromShape() {
    this.passes.run(this.p.scale, {uSrc: this.shape.tex, uK: 1}, this.dye.write)
    this.dye.swap()
  }

  splat(list: Splat[]) {
    for (let i = 0; i < list.length; i += 8) {
      const chunk = list.slice(i, i + 8)
      const pt = new Float32Array(32)
      const vel = new Float32Array(32)
      const dye = new Float32Array(32)
      chunk.forEach((s, k) => {
        pt.set([s.x, s.y, s.r, 0], k * 4)
        vel.set([s.vel[0], s.vel[1], 0, 0], k * 4)
        dye.set([s.dye[0], s.dye[1], s.dye[2], 0], k * 4)
      })
      const base = {uCount: chunk.length, uPt: pt, uAspect: this.aspect}
      this.passes.run(this.p.splat, {...base, uSrc: this.vel.read.tex, uVal: vel}, this.vel.write)
      this.vel.swap()
      if (chunk.some((s) => s.dye[0] || s.dye[1] || s.dye[2])) {
        // dye splats are thinner than the force that carries them: filaments, not blobs
        const thin = new Float32Array(pt)
        for (let k = 0; k < chunk.length; k++) thin[k * 4 + 2] *= 0.45
        this.passes.run(this.p.splat, {...base, uPt: thin, uSrc: this.dye.read.tex, uVal: dye}, this.dye.write)
        this.dye.swap()
      }
    }
  }

  step(dt: number, t: number, push: Push, curlK: number) {
    const {passes: P, p} = this
    const uTexel = this.texel
    P.run(p.curl, {uVel: this.vel.read.tex, uTexel}, this.curl)
    P.run(p.vort, {
      uVel: this.vel.read.tex,
      uCurl: this.curl.tex,
      uTexel,
      uCurlK: curlK,
      uDt: dt,
      uTime: t,
      uNoiseK: 1.6 * (this.size.simH / 200),
      uAspect: this.aspect,
    }, this.vel.write)
    this.vel.swap()
    P.run(p.div, {uVel: this.vel.read.tex, uTexel}, this.div)
    P.run(p.scale, {uSrc: this.pres.read.tex, uK: 0.8}, this.pres.write)
    this.pres.swap()
    for (let i = 0; i < this.jacobi; i++) {
      P.run(p.pres, {uP: this.pres.read.tex, uDiv: this.div.tex, uTexel}, this.pres.write)
      this.pres.swap()
    }
    P.run(p.grad, {uP: this.pres.read.tex, uVel: this.vel.read.tex, uTexel}, this.vel.write)
    this.vel.swap()
    const shock = {uPush: push, uAspect: this.aspect, uSimH: this.size.simH, uTexel, uDt: dt}
    P.run(p.advect, {...shock, uVel: this.vel.read.tex, uSrc: this.vel.read.tex, uDiss: 0.25}, this.vel.write)
    this.vel.swap()
    P.run(p.advect, {...shock, uVel: this.vel.read.tex, uSrc: this.dye.read.tex, uDiss: 0}, this.hat)
    P.run(p.advectDye, {
      ...shock,
      uVel: this.vel.read.tex,
      uSrc: this.dye.read.tex,
      uHat: this.hat.tex,
      uDyeTexel: [1 / this.size.dyeW, 1 / this.size.dyeH],
      uShape: this.shape.tex,
      uRelax: 0.1,
      uDiss: [0.0, 0.0, 0.55, 0.0],
    }, this.dye.write)
    this.dye.swap()
  }

  dispose() {
    const gl = this.gl
    for (const s of [this.vel, this.dye, this.pres]) freeSwap(gl, s)
    for (const t of [this.div, this.curl, this.shape, this.hat]) freeTarget(gl, t)
  }
}
