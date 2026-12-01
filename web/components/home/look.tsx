"use client"

import {createContext, useContext, type ReactNode} from "react"

/** redesign-enhance (node 14): the landing as it was («before») and the enhancer's proposal («next»), side by side until one ships. */
export type Look = "before" | "next"

const LookContext = createContext<Look>("before")

/** A function, not Context.Provider itself: a server component can only render client functions. */
export function LookProvider({value, children}: {value: Look; children: ReactNode}) {
  return <LookContext.Provider value={value}>{children}</LookContext.Provider>
}
export const useLook = () => useContext(LookContext)
