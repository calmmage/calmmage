/** dont-shit-in-my-eyes 2.3 «make it easily reachable under 'i' in the interface of each page»: per page, Petr's own words
 * asking for it, verbatim, with where and when he said them. Only words with nothing private in them: no people, no deals.
 * Each quote is checked with `origins.py verify` against the original (pointers in trajectory/results/16-…md, kept local). */
export type WhyQuote = {said: string; en?: string; source: string}

const brief = "Petr, 1 Dec 2026, his brief for this site"

export const why: Record<"home" | "services" | "contact" | "art", WhyQuote[]> = {
  art: [
    {said: "Make it a gif preview gallery.", source: "Petr, Art gallery brief, 4 Dec 2026"},
    {said: "Load full interaction version only on hover", source: "Petr, Art gallery brief, 4 Dec 2026"},
  ],
  home: [
    {said: "design a proper landing / product offering based on my recent thoughts and ideas", source: brief},
    {
      said: "Вы всё то же самое можете сделать бесплатно. … Вы платите мне, чтобы снять вашу головную боль.",
      en: "You can do all the same things for free. … You pay me to take away your headache.",
      source: "Petr, on a call, Nov 2026: the rule the prices follow",
    },
  ],
  services: [
    {said: "build a decent personal services page", source: brief},
    {
      said: "… says what he wants on the call → my agents build it → before the next call he gets repo + url + demo video",
      source: "Petr, his note, 25 Oct 2026: the Process below",
    },
    {
      said: "Я ему могу сказать - а у вас есть сайт? А хотите?",
      en: "I can ask: do you have a website? Want one?",
      source: "Petr, 27 Nov 2026: «A website»",
    },
  ],
  contact: [
    {
      said: "Почему у тебя вообще несколько полей для ввода? Почему у тебя несколько кнопок?",
      en: "Why do you have several input fields at all? Why several buttons?",
      source: "Petr, 26 Nov 2026, about a form: why this one starts with one field and one button",
    },
    {
      said: "… says what he wants on the call → my agents build it → before the next call he gets repo + url + demo video",
      source: "Petr, his note, 25 Oct 2026: what happens after you send",
    },
  ],
}
