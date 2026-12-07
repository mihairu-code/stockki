import { useSyncExternalStore } from 'react'

/** Размеры меню домов, rem. */
const MENU_REM = {
  /** Шаг между кружками — с запасом под подпись. */
  stepMax: 4.75,
  /** Уже этого подписи налезут друг на друга. */
  labelStepMin: 4,
  /** Колонка приложения (как .app). */
  columnMax: 30,
  side: 1.5,
  avatar: 2.75,
} as const

const subscribe = (onChange: () => void) => {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}
const remSize = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
/** Она же и шрифт, если в браузере выбран крупный текст. */
const columnRem = () => Math.min(window.innerWidth / remSize(), MENU_REM.columnMax)

/** Чем больше домов и чем уже экран, тем плотнее кружки, и подписи пропадают. У «+» и кнопки-ссылки они помещаются всегда. */
export function useMenuFit(homes: number): { labels: boolean } {
  const column = useSyncExternalStore(subscribe, columnRem, () => MENU_REM.columnMax)
  const step = Math.min(MENU_REM.stepMax, (column - 2 * MENU_REM.side - MENU_REM.avatar) / Math.max(homes, 1))
  return { labels: step >= MENU_REM.labelStepMin }
}
