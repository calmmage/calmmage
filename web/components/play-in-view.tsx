"use client"

import {useEffect, useRef, useState} from "react"

/**
 * basic-visual-decency 2.4 «Nothing moves unless something happened»: an illustration plays its animation once,
 * when half of it comes into view, then rests on its last frame (styles: `[data-play]` in app/motion.css).
 */
export function PlayInView({children, className}: {children: React.ReactNode; className?: string}) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setOn(true)
        io.disconnect()
      },
      {threshold: 0.5},
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} data-play={on ? "on" : ""} className={className}>
      {children}
    </div>
  )
}
