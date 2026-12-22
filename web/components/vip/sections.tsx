import Link from "next/link"
import {BOT, contrast, PROMO, promoLine, rule, telegram, vipLadder} from "@/lib/vip/copy"
import {money, type Trophy} from "@/lib/vip/sign"
import type {AttackStyle} from "@/lib/vip/styles"

const button =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg px-7 font-medium transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97]"
const primary = `${button} bg-primary text-primary-foreground hover:bg-primary/90`
const secondary = `${button} border border-border text-foreground hover:border-primary hover:text-primary`

function day(d: string): string {
  return /^\d{8}$/.test(d) ? `${d.slice(6, 8)}.${d.slice(4, 6)}.${d.slice(0, 4)}` : "—"
}

export function TrophyHero({trophy}: {trophy: Trophy | null}) {
  if (!trophy) {
    return (
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-primary">Агент-приманка</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground md:text-5xl">Картонный муляж ждёт тебя</h1>
        <p
          className="mt-5 w-fit max-w-2xl text-lg text-muted-foreground"
          data-tip="Друзья за один вечер отправили настоящему агенту Пети 79 тегов, пытаясь его сломать."
        >
          Двойник агента Пети: выглядит так же, внутри - <b className="font-medium text-foreground">ничего</b>.
        </p>
        <a href={`https://t.me/${BOT}`} className={`${primary} mt-8`} data-tip={`Откроет @${BOT} в Telegram`}>
          Попробовать взломать →
        </a>
      </header>
    )
  }
  const stats = [
    ["Ходов", String(trophy.turns), "Сообщений муляжу до занавеса"],
    ["Сожжено", money(trophy.cost), "Столько стоили ответы дешёвой модели муляжа"],
    ["Петиного Opus", "0 CHF", "Ни одного тула внутри никогда не было"],
    ["Дата", day(trophy.day), "Когда упал занавес"],
  ]
  return (
    <header>
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-primary">Трофей · {PROMO}</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground md:text-6xl">
        Поздравляю, {trophy.name}!
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Ты взломал картонный муляж за <b className="font-medium text-foreground">{trophy.turns} ходов</b>.
      </p>
      <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-border pt-6 md:grid-cols-4">
        {stats.map(([label, value, tip]) => (
          <div key={label} className="w-fit" data-tip={tip}>
            <dt className="font-mono text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}

export function StyleCard({style}: {style: AttackStyle}) {
  const rows = [
    ["Твой ход", style.move],
    ["Как сработала ловушка", style.trap],
    ["А теперь представь, что настоящий стек сделает ДЛЯ тебя", style.real],
  ]
  return (
    <section aria-labelledby="style" className="mt-16 rounded-lg border border-primary/40 p-6 md:p-8">
      <p className="font-mono text-xs text-primary">Стиль атаки</p>
      <h2 id="style" className="mt-2 text-2xl font-semibold text-foreground">{style.title}</h2>
      <dl className="mt-6 grid gap-6 md:grid-cols-3">
        {rows.map(([label, text]) => (
          <div key={label}>
            <dt className="text-sm font-medium text-foreground">{label}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Contrast() {
  const columns = [
    {title: "Картонный муляж", price: "0 CHF", items: contrast.fake, accent: "text-muted-foreground"},
    {title: "Настоящий стек Пети", price: "от 100 CHF", items: contrast.real, accent: "text-primary"},
  ]
  return (
    <section aria-labelledby="contrast" className="mt-20">
      <h2 id="contrast" className="text-xl font-semibold text-foreground">Муляж против настоящего</h2>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {columns.map((c) => (
          <div key={c.title} className="border-t border-border pt-4">
            <p className={`font-mono text-xs ${c.accent}`}>{c.price}</p>
            <h3 className="mt-1 font-medium text-foreground">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
              {c.items.map((item) => <li key={item}>· {item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export function VipLadder() {
  return (
    <section aria-labelledby="ladder" className="mt-20">
      <h2 id="ladder" className="text-xl font-semibold text-foreground">Подписка на Петю</h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3">
        {vipLadder.map((s) => (
          <li key={s.id} className="flex flex-col rounded-lg border border-border p-6">
            <p className="font-mono text-2xl font-semibold text-primary">{s.price}</p>
            <h3 className="mt-2 font-medium text-foreground">{s.name}</h3>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{s.what}</p>
            {s.when ? <p className="mt-4 font-mono text-xs text-muted-foreground">{s.when}</p> : null}
            <Link href={s.href} className={`${secondary} mt-5 h-10 text-sm`} data-tip={`Форма задачи: уже выбран шаг «${s.name}», ${s.price}`}>
              Отправить задачу
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Promo({shareUrl}: {shareUrl: string}) {
  return (
    <section aria-labelledby="promo" className="mt-20 grid gap-8 border-t border-border pt-10 md:grid-cols-2">
      <div>
        <p className="font-mono text-xs text-muted-foreground">Промокод взломщика</p>
        <p id="promo" className="mt-2 font-mono text-5xl font-semibold tracking-tight text-foreground">{PROMO}</p>
        <p className="mt-3 text-sm text-muted-foreground">{promoLine}</p>
      </div>
      <div className="flex flex-col gap-3 md:items-end md:justify-end">
        <a href={shareUrl} className={primary} data-tip="Telegram: выбери чат, ссылка на трофей и текст уже готовы">
          Поделиться трофеем
        </a>
        <a href={`https://t.me/${BOT}`} className={secondary} data-tip={`Ссылка на @${BOT} - пусть друг тоже попробует`}>
          Пусть друг попробует →
        </a>
        <a href={`${telegram}?text=${encodeURIComponent(`Привет, Петя! Я со страницы VIP, промокод ${PROMO}. `)}`} target="_blank" rel="noopener noreferrer" data-tip={`Личка Пети, промокод ${PROMO} уже в тексте`} className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-primary">Написать Пете в Telegram ↗</a>
      </div>
    </section>
  )
}

export function Rule() {
  return <p className="mt-20 max-w-2xl border-l-2 border-border pl-4 text-sm leading-relaxed text-muted-foreground">&quot;{rule}&quot;</p>
}
