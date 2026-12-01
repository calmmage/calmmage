import type {DemoModule} from "./types"

// One dynamic import per direction: the page downloads only the one it shows.
export const LOADERS: Record<string, () => Promise<DemoModule>> = {
  pillars: () => import("./pillars"),
  fractal: () => import("./fractal"),
  galaxy: () => import("./galaxy"),
  swarm: () => import("./swarm"),
  net: () => import("./net"),
  fluid: () => import("./fluid"),
}
