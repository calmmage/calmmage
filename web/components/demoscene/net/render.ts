// regl pipeline: sky → additive mantle (threads + satin film) → star knots → pins, into an HDR target;
// then a two-level bloom and a filmic composite to the screen.
import createREGL from "regl"
import type {Camera, V3} from "./camera"
import {norm} from "./camera"
import {triangles} from "./seams"
import type {Cloth} from "./sim"
import {clothFrag, clothVert, knotFrag, knotVert, pinVert} from "./shaders-cloth"
import {blurFrag, compositeFrag, downFrag, quadVert, skyFrag} from "./shaders-post"

export type Look = {px: number; thread: number; grid: [number, number]; hem: number; fog: number; fogStart: number; calmLeft: number; calmBottom: number; gain: number}

export const KEY: V3 = norm([0.55, 0.62, 0.55])
export const BACK: V3 = norm([-0.75, 0.05, -0.65])

type Target = createREGL.Framebuffer2D

// Dev mode mounts twice on one canvas (one shared GL context): only the last owner may lose the context.
const owners = new WeakMap<HTMLCanvasElement, number>()

export function makeRenderer(canvas: HTMLCanvasElement) {
  owners.set(canvas, (owners.get(canvas) ?? 0) + 1)
  const regl = createREGL({
    canvas,
    attributes: {antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance"},
    extensions: ["OES_standard_derivatives"],
    optionalExtensions: ["OES_texture_half_float", "OES_texture_half_float_linear", "EXT_color_buffer_half_float"],
  })
  type Props = Record<string, unknown>
  const P = (k: string) => regl.prop<Props, keyof Props>(k)
  const half = regl.hasExtension("OES_texture_half_float") && regl.hasExtension("EXT_color_buffer_half_float")
  const halfLinear = half && regl.hasExtension("OES_texture_half_float_linear")
  const target = (linear: boolean): Target => {
    const make = (colorType: "half float" | "uint8") =>
      regl.framebuffer({color: regl.texture({width: 4, height: 4, type: colorType, min: linear ? "linear" : "nearest", mag: linear ? "linear" : "nearest"}), depth: false, stencil: false})
    if (half && (!linear || halfLinear)) {
      try {
        return make("half float")
      } catch {
        /* fall through to 8-bit */
      }
    }
    return make("uint8")
  }
  const scene = target(false)
  const halfT = target(true)
  const q1 = target(true)
  const q2 = target(true)
  const e1 = target(true)
  const e2 = target(true)

  const quad = regl.buffer([-1, -1, 3, -1, -1, 3])
  const pass = (frag: string, uniforms: Record<string, unknown>) =>
    regl({vert: quadVert, frag, attributes: {aPos: quad}, count: 3, depth: {enable: false}, uniforms, framebuffer: P("fbo")})
  const sky = pass(skyFrag, {
    uFwd: P("fwd"), uRight: P("right"), uUp: P("up"), uTanY: P("tanY"), uAspect: P("aspect"),
    uTime: P("t"), uKey: KEY, uBack: BACK,
  })
  const down = pass(downFrag, {uSrc: P("src"), uTexel: P("texel"), uThreshold: P("threshold")})
  const blur = pass(blurFrag, {uSrc: P("src"), uDir: P("dir")})
  const composite = regl({vert: quadVert, frag: compositeFrag, attributes: {aPos: quad}, count: 3, depth: {enable: false}, framebuffer: null, uniforms: {
    uScene: scene, uBloomA: q1, uBloomB: e1, uRes: P("res"), uTime: P("t"), uExposure: 1.7,
    uCalmLeft: P("calmLeft"), uCalmBottom: P("calmBottom"),
  }})

  let clothBufs: ReturnType<typeof buffersFor> | null = null
  function buffersFor(c: Cloth) {
    const pos = regl.buffer({usage: "dynamic", type: "float", length: c.n * 12})
    const tu = regl.buffer({usage: "dynamic", type: "float", length: c.n * 12})
    const tv = regl.buffer({usage: "dynamic", type: "float", length: c.n * 12})
    const uv = regl.buffer(c.uv)
    const pins = regl.buffer({usage: "dynamic", type: "float", length: c.pins.length * 12})
    const seeds = regl.buffer(new Float32Array(c.pins.length).map((_, i) => i * 1.37))
    const tri = new Uint16Array((c.nx - 1) * (c.ny - 1) * 6)
    const elems = regl.elements({data: tri.subarray(0, triangles(c, tri)), type: "uint16", primitive: "triangles", usage: "dynamic"})
    return {cloth: c, pos, tu, tv, uv, pins, seeds, tri, elems, version: c.version}
  }

  const additive = {enable: true, func: {src: "one" as const, dst: "one" as const}}
  const meshAttrs = {pos: P("pos"), tu: P("tu"), tv: P("tv"), uv: P("uv")}
  const common = {
    uView: P("view"), uProj: P("proj"), uEye: P("eye"), uKey: KEY, uBack: BACK, uTime: P("t"),
    uHem: P("hem"), uFog: P("fog"), uFogStart: P("fogStart"), uPx: P("px"),
  }
  const drawCloth = regl({
    vert: clothVert, frag: clothFrag, attributes: meshAttrs, elements: P("elems"), blend: additive, depth: {enable: false},
    uniforms: {...common, uGrid: P("grid"), uThread: P("thread"), uGain: P("gain")}, framebuffer: scene,
  } as createREGL.DrawConfig)
  const drawKnots = regl({
    vert: knotVert, frag: knotFrag, attributes: meshAttrs, primitive: "points", count: P("count"), blend: additive, depth: {enable: false},
    uniforms: common, framebuffer: scene,
  } as createREGL.DrawConfig)
  const drawPins = regl({
    vert: pinVert, frag: knotFrag, attributes: {pos: P("pins"), seed: P("seeds")}, primitive: "points", count: P("count"),
    blend: additive, depth: {enable: false}, uniforms: {uView: P("view"), uProj: P("proj"), uPx: P("px"), uTime: P("t")}, framebuffer: scene,
  } as createREGL.DrawConfig)

  function draw(c: Cloth, cam: Camera, t: number, look: Look) {
    if (!clothBufs || clothBufs.cloth !== c) {
      clothBufs = buffersFor(c)
    } else if (clothBufs.version !== c.version) {
      clothBufs.elems({data: clothBufs.tri.subarray(0, triangles(c, clothBufs.tri)), type: "uint16", primitive: "triangles"})
      clothBufs.version = c.version
    }
    const B = clothBufs
    B.pos.subdata(c.p)
    B.tu.subdata(c.tu)
    B.tv.subdata(c.tv)
    B.pins.subdata(c.pinNow)
    const w = canvas.width, h = canvas.height
    scene.resize(w, h)
    const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1)
    halfT.resize(hw, hh)
    const qw = Math.max(1, w >> 2), qh = Math.max(1, h >> 2)
    q1.resize(qw, qh)
    q2.resize(qw, qh)
    const ew = Math.max(1, w >> 3), eh = Math.max(1, h >> 3)
    e1.resize(ew, eh)
    e2.resize(ew, eh)
    // Dev mode can run two renderers on one GL context: re-sync regl's cached GL state before drawing.
    ;(regl as unknown as {_refresh(): void})._refresh()
    regl.poll()
    sky({fbo: scene, fwd: cam.fwd, right: cam.right, up: cam.up, tanY: cam.tanY, aspect: cam.aspect, t})
    const props = {
      ...look, view: cam.view, proj: cam.proj, eye: cam.eye, t, pos: B.pos, tu: B.tu, tv: B.tv, uv: B.uv, elems: B.elems, count: c.n,
    }
    drawCloth(props)
    drawKnots(props)
    drawPins({view: cam.view, proj: cam.proj, px: look.px, t, pins: B.pins, seeds: B.seeds, count: c.pins.length})
    down({fbo: halfT, src: scene, texel: [1 / w, 1 / h], threshold: 0.55})
    down({fbo: q1, src: halfT, texel: [1 / hw, 1 / hh], threshold: 0})
    blur({fbo: q2, src: q1, dir: [1 / qw, 0]})
    blur({fbo: q1, src: q2, dir: [0, 1 / qh]})
    down({fbo: e1, src: q1, texel: [1 / qw, 1 / qh], threshold: 0})
    blur({fbo: e2, src: e1, dir: [1.5 / ew, 0]})
    blur({fbo: e1, src: e2, dir: [0, 1.5 / eh]})
    composite({res: [w, h], t, calmLeft: look.calmLeft, calmBottom: look.calmBottom})
  }

  return {
    draw,
    destroy() {
      const lose = regl._gl.getExtension("WEBGL_lose_context")
      regl.destroy()
      const left = (owners.get(canvas) ?? 1) - 1
      owners.set(canvas, left)
      // Not a timer for animation: give a remount on the same canvas a chance to claim the context first.
      setTimeout(() => {
        if ((owners.get(canvas) ?? 0) === 0) lose?.loseContext()
      }, 100)
    },
  }
}
