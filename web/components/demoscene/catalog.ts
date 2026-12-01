// What each demoscene direction is, for the hero switch and the /lab gallery. No code imports here:
// the heavy modules load only through loaders.ts, one at a time.

export type DemoInfo = {
  slug: string
  title: string
  /** One line for visitors: what you are looking at. */
  line: string
  /** How to play with it. */
  hint: string
  /** The same on a phone: only what a finger really does there (pillars, fractal, fluid leave dragging to the page). */
  touchHint: string
  /** Rendering technique and library. */
  stack: string
  /** The top-tier work this direction learned from, with its validated win. */
  reference: {name: string; url: string; win: string}
}

export const DEMOS: DemoInfo[] = [
  {
    slug: "pillars",
    title: "Pillar field",
    line: "An endless city of pillars that rise, turn, huddle and march in waves under a glowing star sky; every 26 seconds a front turns it into a glowing CAD wireframe and builds it back.",
    hint: "Hover to send a ripple across the field, click to start a wireframe front from that point.",
    touchHint: "Tap to start a wireframe front from that point.",
    stack: "WebGL 1 · one fragment shader · exact grid traversal with analytic ray-box hits · anti-aliased CAD lines",
    reference: {
      name: "Inigo Quilez, «Intersectors»",
      url: "https://iquilezles.org/articles/intersectors/",
      win: "the analytic box hit used here; he co-founded Shadertoy",
    },
  },
  {
    slug: "fractal",
    title: "Fractal",
    line: "A slow flight through an endless fractal cathedral of beaded lace, computed per pixel, while thousands of small blue lights crawl over it.",
    hint: "Hover to steer the gaze and send pulses through the lights, click to fire a flare where you point.",
    touchHint: "Tap to fire a flare where you touch.",
    stack: "raw WebGL 2 · raymarched inversion-fold distance field · soft shadows, AO, fog · 16k surface lights",
    reference: {
      name: "Hartverdrahtet by Akronyme Analogiker",
      url: "https://www.pouet.net/prod.php?which=59086",
      win: "1st place, PC 4k intro, Revision 2012",
    },
  },
  {
    slug: "galaxy",
    title: "Galaxy",
    line: "The site's old sphere of blue points swirls into a barred spiral of half a million stars: warm core, blue arms, dust lanes, every star on its own orbit.",
    hint: "Hover to bend the arms with gravity, click for a shockwave, drag to orbit, scroll to zoom.",
    touchHint: "Tap for a shockwave, drag to orbit.",
    stack: "three.js 0.187 WebGPU + TSL compute (WebGL 2 fallback) · density-wave orbits · bloom",
    reference: {
      name: "three.js «webgpu / tsl / galaxy»",
      url: "https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_tsl_galaxy.html",
      win: "official example of a 119.9k-star library",
    },
  },
  {
    slug: "swarm",
    title: "Swarm",
    line: "131,072 small agents fly as one murmuration, then each takes its own slot and together they build a tower, a knot, a crystal or a helix.",
    hint: "Hover to scatter them and watch them repair it, drag to orbit, click or press Space for the next build.",
    touchHint: "Drag to orbit, tap for the next build.",
    stack: "OGL 1.0.11 · WebGL 2 GPGPU ping-pong · instanced darts with a live shadow map",
    reference: {
      name: "Craig Reynolds, «Boids»",
      url: "https://www.red3d.com/cwr/boids/",
      win: "flocking first used in Batman Returns; 1998 Academy Sci-Tech Award",
    },
  },
  {
    slug: "net",
    title: "Net",
    line: "A vast mantle of fine glowing threads hangs from a few bright stars and billows in a slow night wind, simulated live as real cloth.",
    hint: "Drag a fold to pull it, shift-drag (or C) to cut a seam, double-click to tear, R to mend.",
    touchHint: "Drag a fold to pull it.",
    stack: "live position-based cloth (160×56 nodes, tethers, aerodynamic wind) · regl 2.1.1 · hair-lit threads · HDR bloom",
    reference: {
      name: "Lusion, homepage cloth",
      url: "https://www.awwwards.com/case-study-for-lusion-by-lusion-winner-of-site-of-the-month-may.html",
      win: "Awwwards Site of the Month; theirs was baked in Houdini, this one is simulated live",
    },
  },
  {
    slug: "fluid",
    title: "Nebula",
    line: "Blue gas and dark dust curl in a real fluid simulation, lit from behind by a bright star, with tens of thousands of stars carried by the currents.",
    hint: "Hover to stir the gas, drag for strong swirls, click to set off a supernova.",
    touchHint: "Tap to set off a supernova.",
    stack: "WebGL 2 · twgl.js 7.0.5 · GPU stable fluids · light marched through the dust · 65k star particles",
    reference: {
      name: "Pavel Dobryakov, WebGL Fluid Simulation",
      url: "https://github.com/PavelDoGreat/WebGL-Fluid-Simulation",
      win: "17.0k GitHub stars",
    },
  },
]

export const HERO_DEFAULT = "pillars"

export const demoBySlug = (slug: string | null | undefined): DemoInfo | undefined =>
  DEMOS.find((d) => d.slug === slug)

export const nextDemo = (slug: string): DemoInfo => {
  const i = DEMOS.findIndex((d) => d.slug === slug)
  return DEMOS[(i + 1) % DEMOS.length]
}
