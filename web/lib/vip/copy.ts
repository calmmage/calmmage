// «Подписка на Петю»: names from Petr, 28 Nov 2026 («за сто баксов агент Лев, за тысячу агент Петя, за десять тысяч Петя… день в день»).
// What each step is: his own lines (9 Nov pricing call, 19 Oct friends format, 26 Oct «под ключ»). No delivery times: he never named them.
// Prices and contact steps come from the site ladder (lib/offer/ladder.ts).
import {booking, ladder, ladderRule, type StepId} from "@/lib/offer/ladder"

export const BOT = "calmmage_agent_lab_bot"
export const PROMO = "HACK-0"
export const promoLine = "+0% скидки - друзьям скидок нет, зато лучший сервис."

type VipStep = {id: StepId; name: string; what: string; when?: string}

const vip: VipStep[] = [
  {
    id: "oneshot",
    name: "Агент Лев",
    what: "Собираем ваши спеки, кормим эти спеки агенту, пара правок и все.",
  },
  {
    id: "multiagent",
    name: "Агент Петя",
    what: "Закину все материалы в агентов и посмотрю чтобы они что-нибудь хорошее сделали.",
  },
  {
    id: "personal",
    name: "Живой Петя · день в день",
    what: "Проект под ключ: беру и строю так же, как свои вайбкод-проекты для друзей. Если хотите, чтобы там был я живой, то дорого.",
  },
]

export const vipLadder = vip.map((step) => {
  const base = ladder.find((s) => s.id === step.id)
  return {...step, price: base?.price ?? "", href: `/contact?step=${step.id}`}
})

export const contrast = {
  fake: [
    "Дешёвая модель, ~$0.0002 за ответ",
    "0 тулов, 0 файлов, 0 доступа к Макам",
    "Фейковые логи и фейковый /vault",
    "Умеет только красиво отказывать",
  ],
  real: [
    "Claude, Codex, Grok и Antigravity в одной связке",
    "~45 упакованных скиллов, по которым агенты работают каждый день",
    "Изолированные ворктри, проверка результата, видео \"просил vs получил\"",
    "Петя смотрит на результат до того, как его увидишь ты",
  ],
}

export const rule = ladderRule.ru
/** «Написать Пете в Telegram» opens his DM, not the channel (node 08). */
export const telegram = booking.dm
