"use client"

import {useEffect} from "react"

/** Sets <html lang> for a section in another language; the root layout stays static with lang="en". */
export function HtmlLang({lang}: {lang: string}) {
  useEffect(() => {
    const was = document.documentElement.lang
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = was
    }
  }, [lang])
  return null
}
