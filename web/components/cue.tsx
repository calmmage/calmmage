import {Fragment} from "react"
import {cn} from "@/lib/utils"

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/** Numbers people scan for: money, percentages, durations and counts with their unit. */
const NUM = String.raw`(?:\$|CHF\s?)?\d(?:[\d,./]*\d)?(?:\s?(?:%|CHF|h\b|days?\b|hours?\b|months?\b|tests\b))?`

/** text-visual-cues: the words someone looks for on a second visit stand out, the rest stays quiet.
 * `bold`: exact phrases from the text. `nums`: key numbers too. Plain text stays plain in data, so metadata, search and mail stay clean. */
export function Cue({text, bold = [], nums = false, className}: {text: string; bold?: readonly string[]; nums?: boolean; className?: string}) {
  const parts = [...bold.filter((b) => text.includes(b)).map(esc), ...(nums ? [NUM] : [])]
  if (!parts.length) return <>{text}</>
  const pieces = text.split(new RegExp(`(${parts.join("|")})`, "g"))
  return (
    <>
      {pieces.map((p, i) =>
        i % 2 ? (
          <strong key={i} className={cn("font-semibold text-foreground", className)}>
            {p}
          </strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  )
}
