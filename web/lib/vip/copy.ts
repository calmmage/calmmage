// «Подписка на Петю»: Petr's VIP ladder, 28 Nov 2026 (names and promises in his words).
// Prices and contact steps come from the site ladder (lib/offer/ladder.ts).
import {booking, ladder, ladderRule, type StepId} from "@/lib/offer/ladder"

export const BOT = "calmmage_agent_lab_bot"
export const PROMO = "HACK-0"
export const promoLine = "+0% скидки — друзьям скидок нет, зато лучший сервис."

type VipStep = {id: StepId; name: string; what: string; when: string}

const vip: VipStep[] = [
  {
    id: "oneshot",
    name: "Агент Лев",
    what: "Одна конкретная задача: скрипт, бот-команда, мини-страница, парсер. One-shot агентный проход, результат и видео-проходка.",
    when: "24–48 ч",
  },
  {
    id: "multiagent",
    name: "Агент Петя",
    what: "Реальная мультиагентная система Пети (не картонный муляж!): изолированные ворктри, UX-отчёт по пути пользователя, 2–3 варианта, ревью Пети перед выдачей.",
    when: "До недели",
  },
  {
    id: "personal",
    name: "Живой Петя · день в день",
    what: "Лично Петя: старт день в день, личный созвон, живой прототип в день обращения, проект под ключ и месяц докрутки.",
    when: "Старт сегодня",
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
    "Изолированные ворктри, проверка результата, видео «просил vs получил»",
    "Петя смотрит на результат до того, как его увидишь ты",
  ],
}

export const rule = ladderRule.ru
export const telegram = booking.telegram
