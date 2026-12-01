import {ImageResponse} from "next/og"
import type {NextRequest} from "next/server"
import {BOT, PROMO} from "@/lib/vip/copy"
import {vipLog, verdictOf} from "@/lib/vip/log"
import {money, readTrophy} from "@/lib/vip/sign"
import {styleOf} from "@/lib/vip/styles"

export const runtime = "edge"

const FONT_CSS = "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&subset=cyrillic"

async function font(weight: number): Promise<ArrayBuffer | null> {
  // Google serves a TTF to a non-browser UA; the bundled og font is Latin-only.
  const css = await fetch(FONT_CSS.replace("400;700", String(weight)), {headers: {"User-Agent": "curl/8"}})
    .then((r) => r.text())
    .catch(() => "")
  const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1]
  return url ? fetch(url).then((r) => r.arrayBuffer()).catch(() => null) : null
}

/** Per-guest trophy card for the share link. */
export async function GET(req: NextRequest) {
  const h = req.nextUrl.searchParams.get("h") ?? undefined
  const trophy = await readTrophy(h)
  const [regular, bold] = await Promise.all([font(400), font(700)])
  const fonts = [
    ...(regular ? [{name: "Noto Sans", data: regular, weight: 400 as const}] : []),
    ...(bold ? [{name: "Noto Sans", data: bold, weight: 700 as const}] : []),
  ]
  vipLog("og", verdictOf(h, trophy), trophy, {fonts: fonts.length})
  const headline = trophy ? `${trophy.name} взломал картонный муляж` : "Картонный муляж агента Пети"
  const sub = trophy
    ? `${trophy.turns} ходов · ${money(trophy.cost)} вместо Петиного Opus · ${styleOf(trophy.style).title}`
    : "Выглядит как настоящий агент. Внутри — ничего. Взломай и получи трофей."
  return new ImageResponse(
    (
      <div style={{width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
        padding: "80px", background: "#0c1016", color: "#f2f5f8", fontFamily: "Noto Sans"}}>
        <div style={{display: "flex", fontSize: 24, letterSpacing: "0.28em", textTransform: "uppercase", color: "#5ad0d4"}}>
          {trophy ? `Трофей · ${PROMO}` : "Calmmage · агент-приманка"}
        </div>
        <div style={{display: "flex", marginTop: 28, fontSize: 68, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.1}}>
          {headline}
        </div>
        <div style={{display: "flex", marginTop: 24, fontSize: 32, color: "#9aa3ad"}}>{sub}</div>
        <div style={{display: "flex", marginTop: 56, fontSize: 28, color: "#5ad0d4"}}>{`Твоя очередь → t.me/${BOT}`}</div>
      </div>
    ),
    {width: 1200, height: 630, fonts, headers: {"Cache-Control": "public, max-age=86400"}},
  )
}
