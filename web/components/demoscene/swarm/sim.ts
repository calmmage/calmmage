// GPGPU ping-pong on OGL: position and velocity live in float textures (one texel per agent),
// each step = velocity pass → position pass → aux pass. Fixed 60 Hz steps keep it deterministic.
import {Mesh, Program, RenderTarget, Texture, Triangle} from "ogl"
import type {OGLRenderingContext, Renderer} from "ogl"
import {auxFragment, posFragment, simVertex, velFragment} from "./glsl-sim"

export type SimInputs = {
  t: number
  shape: number
  buildT: number
  relT: number
  a1: [number, number, number]
  a2: [number, number, number]
  pred: [number, number, number]
  predAmp: number
}

type Pair = {tex: Texture; rts: [RenderTarget, RenderTarget]}

function seedData(w: number, h: number) {
  const n = w * h
  const pos = new Float32Array(n * 4)
  const vel = new Float32Array(n * 4)
  let s = 1234567
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
  for (let i = 0; i < n; i++) {
    // a loose flock in a thick ring around the build site
    const a = rnd() * Math.PI * 2
    const r = 2.2 + rnd() * 2.6
    pos[i * 4] = Math.cos(a) * r
    pos[i * 4 + 1] = (rnd() - 0.5) * 2.6 + 0.4
    pos[i * 4 + 2] = Math.sin(a) * r
    pos[i * 4 + 3] = 1
    vel[i * 4] = -Math.sin(a) * 0.8
    vel[i * 4 + 2] = Math.cos(a) * 0.8
  }
  return {pos, vel}
}

export class Swarm {
  readonly w: number
  readonly h: number
  readonly nb: number
  private gl: OGLRenderingContext
  private renderer: Renderer
  private pos: Pair
  private vel: Pair
  readonly aux: RenderTarget
  private velMesh: Mesh
  private posMesh: Mesh
  private auxMesh: Mesh
  private geo: Triangle

  constructor(renderer: Renderer, w: number, h: number, builderShare: number) {
    this.renderer = renderer
    this.gl = renderer.gl
    const gl = this.gl as OGLRenderingContext & WebGL2RenderingContext
    if (!renderer.isWebgl2) throw new Error("swarm: needs WebGL 2")
    const float = !!renderer.getExtension("EXT_color_buffer_float")
    const half = !float && !!renderer.getExtension("EXT_color_buffer_half_float")
    if (!float && !half) throw new Error("swarm: no float render targets")
    const type = float ? gl.FLOAT : gl.HALF_FLOAT
    const internalFormat = float ? gl.RGBA32F : gl.RGBA16F
    this.w = w
    this.h = h
    this.nb = Math.floor(w * h * builderShare)
    const {pos, vel} = seedData(w, h)
    const rtOpts = {width: w, height: h, type, internalFormat, format: gl.RGBA, minFilter: gl.NEAREST, depth: false}
    const pair = (data: Float32Array): Pair => ({
      tex: new Texture(gl, {image: data, width: w, height: h, type: gl.FLOAT, format: gl.RGBA, internalFormat: gl.RGBA32F, minFilter: gl.NEAREST, magFilter: gl.NEAREST, generateMipmaps: false, flipY: false}),
      rts: [new RenderTarget(gl, rtOpts), new RenderTarget(gl, rtOpts)],
    })
    this.pos = pair(pos)
    this.vel = pair(vel)
    this.aux = new RenderTarget(gl, rtOpts)
    this.geo = new Triangle(gl)
    const common = () => ({
      tPos: {value: this.pos.tex},
      tVel: {value: this.vel.tex},
      uDim: {value: [w, h]},
      uNb: {value: this.nb},
      uShape: {value: 0},
      uT: {value: 0},
      uDt: {value: 1 / 60},
      uBuildT: {value: -1},
      uRelT: {value: -1},
    })
    const mk = (fragment: string, extra: Record<string, {value: unknown}> = {}) => {
      const program = new Program(gl, {vertex: simVertex, fragment, uniforms: {...common(), ...extra}, depthTest: false, depthWrite: false, cullFace: false})
      const m = new Mesh(gl, {geometry: this.geo, program})
      m.frustumCulled = false
      return m
    }
    this.velMesh = mk(velFragment, {uA1: {value: [0, 0, 0]}, uA2: {value: [0, 0, 0]}, uPred: {value: [0, 99, 0]}, uPredAmp: {value: 0}})
    this.posMesh = mk(posFragment)
    this.auxMesh = mk(auxFragment)
  }

  get posTex() {
    return this.pos.tex
  }
  get velTex() {
    return this.vel.tex
  }

  private run(mesh: Mesh, target: RenderTarget, inp: SimInputs, dt: number) {
    const u = mesh.program.uniforms
    u.tPos.value = this.pos.tex
    u.tVel.value = this.vel.tex
    u.uShape.value = inp.shape
    u.uT.value = inp.t
    u.uDt.value = dt
    u.uBuildT.value = inp.buildT
    u.uRelT.value = inp.relT
    this.renderer.render({scene: mesh, target, clear: false})
  }

  private flip(p: Pair, mesh: Mesh, inp: SimInputs, dt: number) {
    const target = p.rts[0].texture === p.tex ? p.rts[1] : p.rts[0]
    this.run(mesh, target, inp, dt)
    p.tex = target.texture
  }

  step(inp: SimInputs, dt: number, withAux: boolean) {
    const u = this.velMesh.program.uniforms
    u.uA1.value = inp.a1
    u.uA2.value = inp.a2
    u.uPred.value = inp.pred
    u.uPredAmp.value = inp.predAmp
    this.flip(this.vel, this.velMesh, inp, dt)
    this.flip(this.pos, this.posMesh, inp, dt)
    if (withAux) this.run(this.auxMesh, this.aux, inp, dt)
  }

  dispose() {
    const gl = this.gl as OGLRenderingContext & WebGL2RenderingContext
    for (const p of [this.pos, this.vel]) {
      gl.deleteTexture(p.tex.texture)
      for (const rt of p.rts) {
        gl.deleteTexture(rt.texture.texture)
        gl.deleteFramebuffer(rt.buffer)
      }
    }
    gl.deleteTexture(this.aux.texture.texture)
    gl.deleteFramebuffer(this.aux.buffer)
    for (const m of [this.velMesh, this.posMesh, this.auxMesh]) m.program.remove()
    this.geo.remove()
  }
}
