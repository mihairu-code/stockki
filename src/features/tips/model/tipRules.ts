import { stockState } from '@/entities/product'
import type { Product, Section } from '@/shared/api'
import { DAY_MS } from '@/shared/lib/time'

/** Пороги советов: с какого дня, числа продуктов или действий совет становится уместным. */
export const TIP_THRESHOLDS = {
  /** Сначала обучение. */
  fromDay: 3,
  /** Совет 1: продукт удалили меньше чем через столько дней после добавления — похоже на разовую покупку. */
  oneOffDays: 7,
  /** Совет 1 — пока удаление свежее: через пару дней повод уже никто не вспомнит. */
  oneOffFreshDays: 2,
  /** Совет 2: закончилось, не в покупках и не менялось столько дней. */
  staleDays: 21,
  /** Совет 5: строк в покупках — с этого числа порядок магазина уже заметен. */
  shopOrderAt: 8,
  /** Совет 6: в разделе столько продуктов — искать глазами уже трудно (как и с лупой). */
  crowdedAt: 20,
  /** Совет 7: столько продуктов — минималистичный вид помещает на экран заметно больше. */
  minimalAt: 40,
  /** Совет 8: столько раз отметили «закончилось» прямо в магазине. */
  quickBuys: 3,
  /** Совет 3+4 без iPhone: дом уже ценен — столько дней или столько продуктов. */
  accountDays: 7,
  accountProducts: 15,
  /** Совет 3+4 на iPhone в Safari — с этого захода: человек вернулся и, похоже, остаётся. */
  accountOpens: 3,
  /** Совет «Меню домов» без второго дома: дом обжит — столько дней и столько продуктов. */
  homesDays: 14,
  homesProducts: 15,
} as const

/** Удалённый продукт похож на разовую покупку: добавлен меньше недели назад (повод для совета 1). */
export const looksOneOff = (createdAt: string, now: number): boolean => now - Date.parse(createdAt) < TIP_THRESHOLDS.oneOffDays * DAY_MS

/** Совет 1: продукт, добавленный меньше недели назад, удалили недавно. */
export const oneOffDue = (deletedAt: number, now: number): boolean =>
  deletedAt > 0 && now - deletedAt < TIP_THRESHOLDS.oneOffFreshDays * DAY_MS

/**
 * Совет 2: продукт, который давно закончился и больше не нужен, — закончился, не в покупках
 * и не менялся TIP_THRESHOLDS.staleDays дней. Из нескольких — самый давний.
 */
export function staleProduct(products: readonly Product[], now: number): Product | undefined {
  const stale = products.filter(
    (product) =>
      stockState(product) === 'out' && !product.to_buy && now - Date.parse(product.updated_at) >= TIP_THRESHOLDS.staleDays * DAY_MS,
  )
  return stale.sort((a, b) => Date.parse(a.updated_at) - Date.parse(b.updated_at))[0]
}

/** Сколько полных недель прошло — для текста совета 2. */
export const weeksSince = (date: string, now: number): number => Math.floor((now - Date.parse(date)) / (7 * DAY_MS))

/** Совет 6: самый тесный раздел, если в нём TIP_THRESHOLDS.crowdedAt продуктов и больше. */
export function crowdedSection(
  sections: readonly Section[],
  products: readonly Product[],
): { section: Section; count: number } | undefined {
  let found: { section: Section; count: number } | undefined
  for (const section of sections) {
    const count = products.filter((product) => product.section_id === section.id).length
    if (count >= TIP_THRESHOLDS.crowdedAt && count > (found?.count ?? 0)) found = { section, count }
  }
  return found
}

interface AccountTipInput {
  anonymous: boolean
  googleAvailable: boolean
  /** iPhone или iPad в браузере: у приложения с экрана «Домой» будет своё хранилище. */
  appleBrowser: boolean
  opens: number
  days: number
  products: number
}

/** Совет 3+4 «Не потерять дом»: без аккаунта, когда дому уже есть что терять. */
export function accountTipDue({ anonymous, googleAvailable, appleBrowser, opens, days, products }: AccountTipInput): boolean {
  if (!anonymous || !googleAvailable) return false
  if (appleBrowser) return products > 0 && opens >= TIP_THRESHOLDS.accountOpens
  return days >= TIP_THRESHOLDS.accountDays || products >= TIP_THRESHOLDS.accountProducts
}

/** С одним домом — с 14-го дня и при 15 продуктах; со вторым домом совет приходит сразу. */
export function homeSettled({ days, products }: { days: number; products: number }): boolean {
  return days >= TIP_THRESHOLDS.homesDays && products >= TIP_THRESHOLDS.homesProducts
}
