"use client"

import {useEffect, useRef} from "react"

/**
 * A lab card's film (basic-visual-decency 2.4 / 3.3): loops only while it is on screen, so six 1080p films never all
 * load and play at once; with reduced motion it stays on its poster and plays only under the pointer.
 */
export function LabFilm({slug}: {slug: string}) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const play = () => void v.play().catch(() => {})
    if (still) {
      const card = v.closest("a")
      const stop = () => v.pause()
      card?.addEventListener("pointerenter", play)
      card?.addEventListener("pointerleave", stop)
      return () => {
        card?.removeEventListener("pointerenter", play)
        card?.removeEventListener("pointerleave", stop)
      }
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()), {threshold: 0.25})
    io.observe(v)
    return () => io.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      className="aspect-video w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
      src={`/lab/films/${slug}.mp4`}
      poster={`/demoscene/${slug}.jpg`}
      muted
      loop
      playsInline
      preload="none"
    />
  )
}
