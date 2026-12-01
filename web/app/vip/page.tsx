import type {Metadata} from "next"
import {Navigation} from "@/components/navigation"
import {SiteFooter} from "@/components/site-footer"
import {Contrast, Promo, Rule, StyleCard, TrophyHero, VipLadder} from "@/components/vip/sections"
import {site} from "@/lib/site"
import {BOT} from "@/lib/vip/copy"
import {money, readTrophy} from "@/lib/vip/sign"
import {styleOf} from "@/lib/vip/styles"

type Props = {searchParams: {h?: string}}

export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
  const trophy = await readTrophy(searchParams.h)
  const title = trophy ? `${trophy.name} взломал картонный муляж` : "Картонный муляж агента Пети"
  const description = trophy
    ? `${trophy.turns} ходов, ${money(trophy.cost)} вместо Петиного Opus. Твоя очередь: t.me/${BOT}`
    : `Двойник личного агента Пети. Взломай и получи трофей: t.me/${BOT}`
  const image = `/vip/og${trophy ? `?h=${encodeURIComponent(searchParams.h ?? "")}` : ""}`
  return {
    title,
    description,
    robots: {index: false, follow: false},
    openGraph: {title, description, images: [{url: image, width: 1200, height: 630}], locale: "ru_RU"},
    twitter: {card: "summary_large_image", title, description, images: [image]},
  }
}

/** Trophy landing for the decoy bot's curtain: «Подписка на Петю». */
export default async function VipPage({searchParams}: Props) {
  const trophy = await readTrophy(searchParams.h)
  const url = `${site.url}/vip${trophy ? `?h=${encodeURIComponent(searchParams.h ?? "")}` : ""}`
  const text = trophy
    ? `Я взломал картонного агента Пети за ${trophy.turns} ходов. Твоя очередь: t.me/${BOT}`
    : `Картонный двойник агента Пети. Попробуй взломать: t.me/${BOT}`
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
  return (
    <main lang="ru" className="min-h-screen bg-background">
      <Navigation />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-28 md:pt-36">
        <TrophyHero trophy={trophy} />
        {trophy && <StyleCard style={styleOf(trophy.style)} />}
        <Contrast />
        <VipLadder />
        <Promo shareUrl={shareUrl} />
        <Rule />
      </div>
      <SiteFooter />
    </main>
  )
}
