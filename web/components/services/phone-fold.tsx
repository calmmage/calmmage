"use client"

import {useState} from "react"
import {cn} from "@/lib/utils"

/** Phone only: a tall picture shows its top and folds the rest behind one tap (design-code «Dim, don't delete»). */
export function PhoneFold({children, label}: {children: React.ReactNode; label: string}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="md:hidden">
      <div className={cn("relative overflow-hidden", open ? "" : "max-h-72")}>
        {children}
        {open ? null : <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent" />}
      </div>
      <button
        type="button"
        aria-expanded={open}
        data-tip={open ? "Fold the picture back" : "The rest of the form picture"}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-10 w-full items-center justify-center gap-1 border-t border-border text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {label} <span className={cn("transition-transform duration-150", open && "rotate-180")}>↓</span>
      </button>
    </div>
  )
}
