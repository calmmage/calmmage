export type ArtCategory = "all" | "simulations" | "demoscene" | "studies" | "worlds"

export type ParticleShape = "lemniscate" | "heart"

export type TechBackdrop = {
  id: "blueprint" | "radar" | "circuit" | "oscilloscope" | "vector"
  label: string
}

export const TECH_BACKDROPS: TechBackdrop[] = [
  {id: "blueprint", label: "Blueprint"},
  {id: "radar", label: "Radar"},
  {id: "circuit", label: "Circuit"},
  {id: "oscilloscope", label: "CRT"},
  {id: "vector", label: "Vector"},
]

export type VariantOption = {
  id: string
  label: string
  gif: string
}

export type ArtPiece = {
  id: string
  title: string
  category: Exclude<ArtCategory, "all">
  /** Short hover tooltip / subtitle description */
  summary: string
  /** Interaction cue shown when live */
  hint: string
  /** Default looping GIF preview */
  gif: string
  kind: "particles" | "iframe" | "demoscene" | "gif-switcher" | "showcase"
  /** Live iframe URL when hovered (or opened full stage) */
  iframeSrc?: string
  /** Full-stage iframe URL if different from compact embed */
  modalSrc?: string
  /** Demoscene slug for native GPU canvas mount on hover */
  demoSlug?: string
  /** Direct standalone or external URL */
  href?: string
  external?: boolean
  /** Optional variant switcher (e.g. NotchBanner math designs) */
  variants?: VariantOption[]
  featured?: boolean
}

export const ART_CATEGORIES: {id: ArtCategory; label: string}[] = [
  {id: "all", label: "All"},
  {id: "simulations", label: "Simulations"},
  {id: "demoscene", label: "Demoscene"},
  {id: "studies", label: "Visual Studies"},
  {id: "worlds", label: "Little Worlds"},
]

export const ART_PIECES: ArtPiece[] = [
  {
    id: "particle-fields",
    title: "Particle Fields",
    category: "simulations",
    summary: "Lemniscate & Heart particle trails on switchable techy backdrops",
    hint: "Move pointer to scatter · click for a pulse · switch shape & backdrop below",
    gif: "/art-previews/particles-lemniscate.gif",
    kind: "particles",
    iframeSrc: "/showcase/particles/index.html?shape=lemniscate&bg=blueprint&hud=0",
    modalSrc: "/showcase/particles/index.html?shape=lemniscate&bg=blueprint&hud=1",
    href: "/showcase/particles/index.html",
    featured: true,
  },
  {
    id: "the-mantle",
    title: "The Mantle",
    category: "simulations",
    summary: "Live cloth banner physics — pull a fold, change fabric, or cut a seam",
    hint: "Drag the fabric to pull · switch to Cut to slice a seam",
    gif: "/art-previews/the-mantle.gif",
    kind: "iframe",
    iframeSrc: "/showcase/cloth/index.html?embed=1",
    modalSrc: "/showcase/cloth/index.html",
    href: "/showcase/cloth/index.html",
    featured: true,
  },
  {
    id: "demoscene-pillars",
    title: "Pillar Field",
    category: "demoscene",
    summary: "Endless rising pillars swept by a CAD wireframe wave",
    hint: "Hover for ripples · click to launch a wireframe front",
    gif: "/art-previews/demoscene-pillars.gif",
    kind: "demoscene",
    demoSlug: "pillars",
    href: "/lab/pillars",
  },
  {
    id: "demoscene-fractal",
    title: "Fractal Cathedral",
    category: "demoscene",
    summary: "Raymarched inversion-fold lace with 16k crawling surface lights",
    hint: "Hover to steer · click to fire a light flare",
    gif: "/art-previews/demoscene-fractal.gif",
    kind: "demoscene",
    demoSlug: "fractal",
    href: "/lab/fractal",
  },
  {
    id: "demoscene-galaxy",
    title: "Spiral Galaxy",
    category: "demoscene",
    summary: "Half a million stars orbiting a warm galactic core",
    hint: "Hover to bend arms with gravity · drag to orbit · click for shockwave",
    gif: "/art-previews/demoscene-galaxy.gif",
    kind: "demoscene",
    demoSlug: "galaxy",
    href: "/lab/galaxy",
  },
  {
    id: "demoscene-swarm",
    title: "Swarm",
    category: "demoscene",
    summary: "131k flocking agents assembling towers, knots, crystals and helices",
    hint: "Hover to scatter · drag to orbit · click for next form",
    gif: "/art-previews/demoscene-swarm.gif",
    kind: "demoscene",
    demoSlug: "swarm",
    href: "/lab/swarm",
  },
  {
    id: "demoscene-net",
    title: "Starlight Net",
    category: "demoscene",
    summary: "Live glowing cloth mantle suspended from bright stars in night wind",
    hint: "Drag a fold · shift-drag to cut · double-click to tear",
    gif: "/art-previews/demoscene-net.gif",
    kind: "demoscene",
    demoSlug: "net",
    href: "/lab/net",
  },
  {
    id: "demoscene-fluid",
    title: "Nebula Fluid",
    category: "demoscene",
    summary: "GPU fluid currents and dark dust backlit by a bright star",
    hint: "Hover to stir gas · drag to swirl · click for a supernova",
    gif: "/art-previews/demoscene-fluid.gif",
    kind: "demoscene",
    demoSlug: "fluid",
    href: "/lab/fluid",
  },
  {
    id: "constellations",
    title: "Constellations",
    category: "simulations",
    summary: "Interactive celestial starfield and constellation visualizer",
    hint: "Move and explore the live star map",
    gif: "/art-previews/constellations.gif",
    kind: "iframe",
    iframeSrc: "https://constellations.calmmage.com/",
    modalSrc: "https://constellations.calmmage.com/",
    href: "https://constellations.calmmage.com/",
    external: true,
  },
  {
    id: "matrix",
    title: "Matrix Effects",
    category: "simulations",
    summary: "Interactive letter-particle field reactive to hover and clicks",
    hint: "Move pointer or click to disturb the glyph field",
    gif: "/art-previews/matrix.gif",
    kind: "iframe",
    iframeSrc: "https://matrix.calmmage.com/",
    modalSrc: "https://matrix.calmmage.com/",
    href: "https://matrix.calmmage.com/",
    external: true,
  },
  {
    id: "starloom",
    title: "Starloom",
    category: "simulations",
    summary: "Warp-speed 3D starfield you steer, boost, and loop through",
    hint: "Steer through the starfield and weave loops",
    gif: "/art-previews/starloom.gif",
    kind: "iframe",
    iframeSrc: "https://starloom-xi.vercel.app/",
    modalSrc: "https://starloom-xi.vercel.app/",
    href: "https://starloom-xi.vercel.app/",
    external: true,
  },
  {
    id: "fume",
    title: "Fume",
    category: "simulations",
    summary: "WebGPU soap bubbles, smoke vents, and draggable stone corridor",
    hint: "Real captures across stone, cosmos, wood & wireframe moods",
    gif: "/art-previews/fume.gif",
    kind: "showcase",
    href: "https://github.com/calmmage/fume",
    external: true,
  },
  {
    id: "silhouette",
    title: "Silhouette · Stardust",
    category: "studies",
    summary: "WebGL gold stardust streaming into couture gown contours on warm black",
    hint: "Sweep cursor to scatter gold dust · watch the gown re-form",
    gif: "/art-previews/silhouette.gif",
    kind: "iframe",
    iframeSrc: "/showcase/silhouette/index.html",
    modalSrc: "/showcase/silhouette/index.html",
    href: "/showcase/silhouette/index.html",
  },
  {
    id: "cloth-atlas",
    title: "Cloth Atlas",
    category: "studies",
    summary: "Moving textile, optical & graphic emblem studies of the hooded flag",
    hint: "Hover or tap the chips to inspect each moving emblem study",
    gif: "/art-previews/cloth-atlas.gif",
    kind: "iframe",
    iframeSrc: "/showcase/cloth-atlas/index.html",
    modalSrc: "/showcase/cloth-atlas/index.html",
    href: "/showcase/cloth-atlas/index.html",
  },
  {
    id: "notch-banner",
    title: "NotchBanner · Math Curtains",
    category: "studies",
    summary: "4K Metal XPBD velvet curtains & mathematical shader studies for macOS",
    hint: "Switch between 4 live Metal renders · open the math story or macOS app",
    gif: "/art-previews/notch-apollonian.gif",
    kind: "gif-switcher",
    href: "https://blog.calmmage.com/banner-math",
    external: true,
    variants: [
      {id: "apollonian", label: "Apollonian", gif: "/art-previews/notch-apollonian.gif"},
      {id: "chladni", label: "Chladni", gif: "/art-previews/notch-chladni.gif"},
      {id: "lorenz", label: "Lorenz", gif: "/art-previews/notch-lorenz.gif"},
      {id: "poincare", label: "Poincaré", gif: "/art-previews/notch-poincare.gif"},
    ],
  },
  {
    id: "world-orrery",
    title: "Orrery",
    category: "worlds",
    summary: "Coupled celestial gears from Little Worlds",
    hint: "Click rings or press arrow keys to align the constellation",
    gif: "/art-previews/world-orrery.gif",
    kind: "iframe",
    iframeSrc: "/showcase/little-worlds/index.html?world=orrery&embed=1",
    modalSrc: "/showcase/little-worlds/index.html?world=orrery",
    href: "/showcase/little-worlds/index.html?world=orrery",
  },
  {
    id: "world-tide",
    title: "Tidal Pool",
    category: "worlds",
    summary: "Luminous water ripples tuned until three rings meet at one pearl",
    hint: "Tap a source then the pearl, or use arrow keys",
    gif: "/art-previews/world-tide.gif",
    kind: "iframe",
    iframeSrc: "/showcase/little-worlds/index.html?world=tide&embed=1",
    modalSrc: "/showcase/little-worlds/index.html?world=tide",
    href: "/showcase/little-worlds/index.html?world=tide",
  },
  {
    id: "world-smoke",
    title: "Silk Current",
    category: "worlds",
    summary: "Steer fine mint silk currents gently through floating rings",
    hint: "Click anywhere to guide the silk current, or use arrow keys",
    gif: "/art-previews/world-smoke.gif",
    kind: "iframe",
    iframeSrc: "/showcase/little-worlds/index.html?world=smoke&embed=1",
    modalSrc: "/showcase/little-worlds/index.html?world=smoke",
    href: "/showcase/little-worlds/index.html?world=smoke",
  },
  {
    id: "world-dune",
    title: "Dune Study",
    category: "worlds",
    summary: "Pour terra, ochre and sage sand grains and watch slopes settle",
    hint: "Click over any bowl to pour sand, or press arrows + Space",
    gif: "/art-previews/world-dune.gif",
    kind: "iframe",
    iframeSrc: "/showcase/little-worlds/index.html?world=sand&embed=1",
    modalSrc: "/showcase/little-worlds/index.html?world=sand",
    href: "/showcase/little-worlds/index.html?world=sand",
  },
]
