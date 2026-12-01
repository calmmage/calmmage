import {NextResponse, type NextRequest} from "next/server"
import {site} from "@/lib/site"
import {BOT} from "@/lib/vip/copy"
import {vipLog, verdictOf} from "@/lib/vip/log"
import {readTrophy} from "@/lib/vip/sign"

/** «Поделиться трофеем»: log the click, then hand over to Telegram's share sheet. */
export async function GET(req: NextRequest) {
  const h = req.nextUrl.searchParams.get("h") ?? undefined
  const trophy = await readTrophy(h)
  const url = `${site.url}/vip${trophy ? `?h=${encodeURIComponent(h ?? "")}` : ""}`
  const text = trophy
    ? `Я взломал картонного агента Пети за ${trophy.turns} ходов. Твоя очередь: t.me/${BOT}`
    : `Картонный двойник агента Пети. Попробуй взломать: t.me/${BOT}`
  vipLog("share", verdictOf(h, trophy), trophy)
  const share = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
  return NextResponse.redirect(share, {status: 302, headers: {"Cache-Control": "no-store"}})
}
