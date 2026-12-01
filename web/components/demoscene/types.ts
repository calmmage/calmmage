// The one contract every demoscene direction implements. The host (demoscene-canvas.tsx) owns the page;
// a direction owns only its canvas: its own render loop, its own pointer listeners, its own cleanup.

export type DemoOptions = {
  /** prefers-reduced-motion: draw one good frame and stop. */
  still: boolean
  /** ?t=SECONDS: draw the frame at that time and stop (screenshots, posters). */
  fixedT: number | null
  /** Narrow screen (< 700 px): lower resolution / counts. */
  phone: boolean
  /** Full-screen lab page: drag, click and keys are allowed. On the home hero only hover / pointer move. */
  interactive: boolean
}

export type DemoHandle = {
  /** false when off-screen or the tab is hidden: stop the loop; true: resume. */
  setActive(on: boolean): void
  dispose(): void
}

/** Resolves when the first frame is on screen. Throws when the device cannot run it: the host shows the poster. */
export type DemoMount = (canvas: HTMLCanvasElement, opts: DemoOptions) => Promise<DemoHandle>

export type DemoModule = {mount: DemoMount}
