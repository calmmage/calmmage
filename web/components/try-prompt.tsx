"use client"

import {useState} from "react"
import {setupPrompt} from "@/lib/offer/actions"
import {cn} from "@/lib/utils"
import {SwapLabel} from "@/components/swap-label"

/** The free route made concrete: a setup prompt to paste into your own agent, its repo one click away. */
export function TryPrompt({repo, summary, tip, className}: {repo: string; summary: string; tip?: string; className?: string}) {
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
      <summary data-tip={tip ?? "A prompt for your own agent: it sets this up for you, free"} className="cursor-pointer list-none py-3 font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
        {summary}&nbsp;<span aria-hidden className="inline-block transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="mt-2 max-w-2xl rounded-lg border border-border bg-card/60 p-4">
        <p className="select-all break-words font-mono text-sm leading-relaxed text-foreground">{prompt}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copy}
            data-tip="Copies the prompt: paste it into Claude Code, Codex or Cursor"
            className="inline-flex h-10 items-center rounded-lg bg-primary/15 px-4 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <SwapLabel on={Boolean(copied)} idle="Copy the prompt" done="Copied ✓" />
          </button>
          <a href={repo} target="_blank" rel="noopener noreferrer" data-tip="The code on GitHub, open" className="text-sm text-muted-foreground hover:text-primary">
            {repo.replace("https://", "")} ↗
          </a>
        </div>
      </div>
    </details>
  )
}
