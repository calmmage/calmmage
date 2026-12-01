"use client"

import {useState} from "react"
import {setupPrompt} from "@/lib/offer/actions"
import {cn} from "@/lib/utils"

/** The free route made concrete: a setup prompt to paste into your own agent, its repo one click away. */
export function TryPrompt({repo, summary, className}: {repo: string; summary: string; className?: string}) {
  const prompt = setupPrompt(repo)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <details className={cn("group", className)}>
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
        {summary} <span aria-hidden className="transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="mt-2 max-w-2xl rounded-lg border border-border bg-card/60 p-4">
        <p className="text-xs text-muted-foreground">Paste this into your agent (Claude Code, Codex, Cursor):</p>
        <p className="mt-2 select-all break-words font-mono text-sm leading-relaxed text-foreground">{prompt}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-10 items-center rounded-lg bg-primary/15 px-4 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            {copied ? "Copied ✓" : "Copy the prompt"}
          </button>
          <a href={repo} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-primary">
            {repo.replace("https://", "")} ↗
          </a>
        </div>
      </div>
    </details>
  )
}
