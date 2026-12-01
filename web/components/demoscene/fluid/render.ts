// Frame composition: light map → HDR scene → stars on top → bloom → tonemapped canvas.
import type {ProgramInfo} from "twgl.js"
import {type Formats, type GL, type Passes, type Target, freeTarget, target} from "./gl"
import type {Fluid} from "./sim"
import type {Particles} from "./particles"
import {VS} from "./sim-shaders"
import {LIGHT, SCENE} from "./render-shaders"
import {BRIGHT, DOWN, FINAL, UP} from "./post-shaders"

export type View = {
  time: number
  star: [number, number]
  look: [number, number]
  flash: [number, number, number]
  frame: number
}

const LEVELS = 5

export class Renderer {
  private light: Target | null = null
  private hdr: Target | null = null
  private bloom: Target[] = []
  private p: Record<"light" | "scene" | "bright" | "down" | "up" | "final", ProgramInfo>

  constructor(private gl: GL, private passes: Passes, private fmt: Formats) {
    this.p = {
      light: passes.program(VS, LIGHT),
      scene: passes.program(VS, SCENE),
      bright: passes.program(VS, BRIGHT),
      down: passes.program(VS, DOWN),
      up: passes.program(VS, UP),
      final: passes.program(VS, FINAL),
    }
  }

  /** (Re)allocate the screen-sized targets; the light map follows the dye resolution. */
  ensure(w: number, h: number, fluid: Fluid) {
    const gl = this.gl
    const lw = Math.ceil(fluid.size.dyeW / 2)
    const lh = Math.ceil(fluid.size.dyeH / 2)
    if (!this.light || this.light.w !== lw || this.light.h !== lh) {
      if (this.light) freeTarget(gl, this.light)
      this.light = target(gl, lw, lh, this.fmt.rgba)
    }
    if (this.hdr && this.hdr.w === w && this.hdr.h === h) return
    this.freeScreen()
    this.hdr = target(gl, w, h, this.fmt.rgba)
    let bw = w
    let bh = h
    for (let i = 0; i < LEVELS; i++) {
      bw = Math.max(1, bw >> 1)
      bh = Math.max(1, bh >> 1)
      this.bloom.push(target(gl, bw, bh, this.fmt.rgba))
    }
  }

  draw(fluid: Fluid, stars: Particles, v: View, canvasSize: [number, number], phone: boolean) {
    const {gl, passes: P, p} = this
    const hdr = this.hdr as Target
    const light = this.light as Target
    const dye = fluid.dye.read.tex
    const aspect = fluid.aspect
    const flash = v.flash
    P.run(p.light, {uDye: dye, uStar: v.star, uFlash: flash, uAspect: aspect}, light)
    P.run(p.scene, {
      uDye: dye,
      uLight: light.tex,
      uDyeTexel: [1 / fluid.size.dyeW, 1 / fluid.size.dyeH],
      uLightTexel: [1 / light.w, 1 / light.h],
      uLook: v.look,
      uStar: v.star,
      uFlash: flash,
      uAspect: aspect,
      uTime: v.time,
      uPxH: 1 / hdr.h,
      uStarZ: 0.15,
      uKey: 0.95,
    }, hdr)
    const px = hdr.h / 900
    stars.render(hdr, dye, {px: Math.max(1, px), time: v.time, look: v.look, gain: phone ? 1.4 : 1})

    const b = this.bloom
    P.run(p.bright, {uSrc: hdr.tex, uTexel: [1 / hdr.w, 1 / hdr.h], uTh: 1.1}, b[0])
    for (let i = 1; i < b.length; i++) P.run(p.down, {uSrc: b[i - 1].tex, uTexel: [1 / b[i - 1].w, 1 / b[i - 1].h]}, b[i])
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    for (let i = b.length - 1; i > 0; i--) P.run(p.up, {uSrc: b[i].tex, uTexel: [1 / b[i].w, 1 / b[i].h], uK: 0.9}, b[i - 1])
    gl.disable(gl.BLEND)
    P.run(p.final, {uScene: hdr.tex, uBloom: b[0].tex, uExposure: 1.15, uBloomK: 0.4, uFrame: v.frame % 64}, null, canvasSize)
  }

  private freeScreen() {
    if (this.hdr) freeTarget(this.gl, this.hdr)
    for (const t of this.bloom) freeTarget(this.gl, t)
    this.hdr = null
    this.bloom = []
  }

  dispose() {
    this.freeScreen()
    if (this.light) freeTarget(this.gl, this.light)
  }
}
