// Scene assembly: instanced darts (main + shadow pass), the ground that catches the swarm's shadow, the sky.
import {Camera, Geometry, Mat4, Mesh, Program, RenderTarget, Triangle, Vec3} from "ogl"
import type {OGLRenderingContext, Renderer} from "ogl"
import {dartFragment, dartVertex, groundFragment, groundVertex, shadowFragment, shadowVertex, skyFragment, skyVertex} from "./glsl-draw"
import type {Swarm} from "./sim"

const GROUND_Y = -2.2

// A paper-plane dart: tip forward (+z), wings along x, a low ridge on top. Flat-shaded, 4 faces.
function dartGeometry() {
  const tip = [0, 0, 1]
  const l = [-0.5, 0, -0.35]
  const r = [0.5, 0, -0.35]
  const top = [0, 0.16, -0.2]
  const faces = [
    [tip, l, top],
    [tip, top, r],
    [l, r, top],
    [tip, r, l],
  ]
  const pos: number[] = []
  const nrm: number[] = []
  for (const [a, b, c] of faces) {
    const u = new Vec3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const v = new Vec3(c[0] - a[0], c[1] - a[1], c[2] - a[2])
    const n = new Vec3().cross(u, v).normalize()
    for (const p of [a, b, c]) {
      pos.push(...p)
      nrm.push(n.x, n.y, n.z)
    }
  }
  return {pos: new Float32Array(pos), nrm: new Float32Array(nrm)}
}

export type Look = {eye: [number, number, number]; target: [number, number, number]; fov: number; shift: [number, number]; light: [number, number, number]; calm: number}

export class Stage {
  readonly camera: Camera
  private renderer: Renderer
  private lightCam: Camera
  private shadowRT: RenderTarget
  private shadowVP = new Mat4()
  private darts: Mesh
  private dartsShadow: Mesh
  private ground: Mesh
  private sky: Mesh
  private shared: Record<string, {value: unknown}>

  constructor(renderer: Renderer, swarm: Swarm, opts: {size: number; shadowRes: number}) {
    const gl = renderer.gl as OGLRenderingContext & WebGL2RenderingContext
    this.renderer = renderer
    this.camera = new Camera(gl, {near: 0.1, far: 60})
    this.lightCam = new Camera(gl, {left: -6.5, right: 6.5, bottom: -6.5, top: 6.5, near: 0.5, far: 30})
    const float = !!renderer.getExtension("EXT_color_buffer_float")
    this.shadowRT = new RenderTarget(gl, {
      width: opts.shadowRes,
      height: opts.shadowRes,
      type: float ? gl.FLOAT : gl.HALF_FLOAT,
      internalFormat: float ? gl.RGBA32F : gl.RGBA16F,
      format: gl.RGBA,
      minFilter: gl.NEAREST,
      depth: true,
    })
    const {pos, nrm} = dartGeometry()
    const n = swarm.w * swarm.h
    const idx = new Float32Array(n)
    for (let i = 0; i < n; i++) idx[i] = i
    const geo = new Geometry(gl, {
      position: {size: 3, data: pos},
      normal: {size: 3, data: nrm},
      aIdx: {size: 1, instanced: 1, data: idx},
    })
    this.shared = {
      tPos: {value: swarm.posTex},
      tVel: {value: swarm.velTex},
      tAux: {value: swarm.aux.texture},
      uDim: {value: [swarm.w, swarm.h]},
      uSize: {value: opts.size},
      uShadowVP: {value: this.shadowVP},
      tShadow: {value: this.shadowRT.texture},
      uShadowTexel: {value: 1 / opts.shadowRes},
      uLight: {value: new Vec3(0, 1, 0)},
      uKey: {value: [1.75, 1.5, 1.18]},
      uSky: {value: [0.05, 0.09, 0.17]},
      uHorizon: {value: [0.003, 0.007, 0.016]},
      uZenith: {value: [0.0012, 0.0026, 0.0058]},
      uT: {value: 0},
      uHold: {value: 0},
      uHorizonY: {value: 0},
      uCalm: {value: [0, 0]},
    }
    const prog = (vertex: string, fragment: string) => new Program(gl, {vertex, fragment, uniforms: this.shared, cullFace: false})
    this.darts = new Mesh(gl, {geometry: geo, program: prog(dartVertex, dartFragment)})
    this.dartsShadow = new Mesh(gl, {geometry: geo, program: prog(shadowVertex, shadowFragment)})
    const g = 40
    const groundGeo = new Geometry(gl, {
      position: {size: 3, data: new Float32Array([-g, GROUND_Y, -g, g, GROUND_Y, -g, g, GROUND_Y, g, -g, GROUND_Y, -g, g, GROUND_Y, g, -g, GROUND_Y, g])},
    })
    this.ground = new Mesh(gl, {geometry: groundGeo, program: prog(groundVertex, groundFragment)})
    this.sky = new Mesh(gl, {geometry: new Triangle(gl), program: new Program(gl, {vertex: skyVertex, fragment: skyFragment, uniforms: this.shared, depthTest: false, depthWrite: false, cullFace: false})})
    for (const m of [this.darts, this.dartsShadow, this.ground, this.sky]) m.frustumCulled = false
  }

  render(swarm: Swarm, look: Look, aspect: number, t: number, hold: number, shadow = true) {
    const s = this.shared
    s.tPos.value = swarm.posTex
    s.tVel.value = swarm.velTex
    s.uT.value = t
    s.uHold.value = hold
    s.uCalm.value = [this.renderer.width, look.calm]
    const L = new Vec3(...look.light).normalize()
    ;(s.uLight.value as Vec3).copy(L)

    // camera with an off-centre projection (the structure sits beside the text on the hero)
    const cam = this.camera
    cam.position.set(...look.eye)
    cam.lookAt(look.target)
    cam.perspective({fov: look.fov, aspect})
    cam.projectionMatrix[8] = -look.shift[0]
    cam.projectionMatrix[9] = -look.shift[1]
    cam.updateMatrixWorld()
    // where the far horizon lands on screen, for the sky gradient
    const fwd = new Vec3(look.target[0] - look.eye[0], 0, look.target[2] - look.eye[2]).normalize().multiply(50)
    const hz = new Vec3(look.eye[0] + fwd.x, GROUND_Y, look.eye[2] + fwd.z).applyMatrix4(cam.viewMatrix).applyMatrix4(cam.projectionMatrix)
    s.uHorizonY.value = hz.y

    // shadow map from the key light
    const lc = this.lightCam
    lc.position.set(L.x * 14, L.y * 14, L.z * 14)
    lc.lookAt([0, -0.5, 0])
    lc.updateMatrixWorld()
    this.shadowVP.multiply(lc.projectionMatrix, lc.viewMatrix)
    if (shadow) {
      const gl = this.renderer.gl
      gl.clearColor(1, 1, 1, 1)
      this.renderer.render({scene: this.dartsShadow, camera: lc, target: this.shadowRT, clear: true})
      gl.clearColor(0, 0, 0, 1)
    }

    this.renderer.render({scene: this.sky, clear: true})
    this.renderer.render({scene: this.ground, camera: cam, clear: false})
    this.renderer.render({scene: this.darts, camera: cam, clear: false})
  }

  dispose() {
    const gl = this.renderer.gl
    for (const m of [this.darts, this.dartsShadow, this.ground, this.sky]) m.program.remove()
    this.darts.geometry.remove()
    this.ground.geometry.remove()
    this.sky.geometry.remove()
    gl.deleteTexture(this.shadowRT.texture.texture)
    gl.deleteFramebuffer(this.shadowRT.buffer)
  }
}
