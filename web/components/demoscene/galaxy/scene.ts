// Builds the galaxy: populations sized to the device, compute passes, sprites, far field, bloom pipeline.
import * as THREE from "three/webgpu"
import {instancedArray, pass} from "three/tsl"
import {bloom} from "three/addons/tsl/display/BloomNode.js"
import {makeDust, makeField, makeGlow, makeStars} from "./seed"
import {makeSim, makeUniforms, type Sim} from "./sim"
import {simMaterial, sprites, staticMaterial} from "./materials"

export type Counts = {stars: number; dust: number; glow: number; field: number; bloom: boolean; gain: number}

export function countsFor(phone: boolean, webgl: boolean): Counts {
  if (phone) return {stars: webgl ? 90_000 : 140_000, dust: 30_000, glow: 10_000, field: 2_500, bloom: true, gain: webgl ? 1.3 : 1}
  return {stars: webgl ? 260_000 : 520_000, dust: 90_000, glow: 30_000, field: 6_000, bloom: true, gain: webgl ? 1.35 : 1}
}

export type Galaxy = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  U: ReturnType<typeof makeUniforms>
  computes: THREE.ComputeNode[]
  pipeline: THREE.RenderPipeline
  dispose(): void
}

const BG = new THREE.Color().setRGB(0.012, 0.018, 0.03, THREE.SRGBColorSpace) // ≈ oklch(0.08 0.02 240)

export function buildGalaxy(renderer: THREE.WebGPURenderer, n: Counts): Galaxy {
  const U = makeUniforms()
  const scene = new THREE.Scene()
  scene.background = BG
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400)

  const sims: Sim[] = [
    makeSim(makeGlow(n.glow), U),
    makeSim(makeStars(n.stars, n.gain), U),
    makeSim(makeDust(n.dust), U),
  ]
  const looks = ["glow", "star", "dust"] as const
  const mats: THREE.SpriteNodeMaterial[] = []
  sims.forEach((s, k) => {
    const m = simMaterial(s, U, looks[k])
    mats.push(m)
    scene.add(sprites(m, s.count, k + 1))
  })

  const field = makeField(n.field)
  const fPos = instancedArray(field.pos, "vec4")
  const fCol = instancedArray(field.col, "vec4")
  const fMat = staticMaterial(fPos, fCol, U)
  mats.push(fMat)
  scene.add(sprites(fMat, n.field, 0))

  const pipeline = new THREE.RenderPipeline(renderer)
  const scenePass = pass(scene, camera)
  const color = scenePass.getTextureNode("output")
  pipeline.outputNode = n.bloom ? color.add(bloom(color, 0.5, 0.4, 0.55)) : color

  return {
    scene,
    camera,
    U,
    computes: sims.map((s) => s.compute),
    pipeline,
    dispose() {
      pipeline.dispose()
      scenePass.dispose()
      for (const m of mats) m.dispose()
      scene.traverse((o) => (o as THREE.Sprite).isSprite && (o as THREE.Sprite).geometry.dispose())
      for (const s of sims) s.dispose()
    },
  }
}
