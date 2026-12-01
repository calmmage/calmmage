/**
 * A button label that changes («Copy the text» → «Copied ✓») without the button changing size: both labels sit in
 * one grid cell, the wider one sets the width (basic-visual-decency 1.2 «the control keeps its size»).
 */
export function SwapLabel({on, idle, done}: {on: boolean; idle: string; done: string}) {
  return (
    <span className="grid">
      <span className={`col-start-1 row-start-1 ${on ? "invisible" : ""}`}>{idle}</span>
      <span className={`col-start-1 row-start-1 ${on ? "" : "invisible"}`} aria-hidden={!on}>
        {done}
      </span>
    </span>
  )
}
