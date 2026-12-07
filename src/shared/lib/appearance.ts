import { APP_ICONS, appIconFiles, DEFAULT_APP_ICON, type AppIcon } from './appIcons'
import { readStored, writeStored } from './storage'
import { createStore, useStore } from './store'

/** 'auto' — тема берётся из настроек устройства. */
const THEMES = ['auto', 'light', 'dark'] as const
export type ThemeSetting = (typeof THEMES)[number]

/** В порядке кружков в настройках; цвета — в app/styles/tokens.css. */
export const ACCENTS = ['green', 'forest', 'petrol', 'blue', 'slate', 'violet', 'rose', 'coral', 'mustard', 'graphite'] as const
export type Accent = (typeof ACCENTS)[number]

/* Убранные акценты и их замена; ту же замену делает скрипт в index.html до первой отрисовки. */
const RETIRED_ACCENTS = new Map<string, Accent>([['teal', 'petrol']])

export const DOT_PLACES = ['icon-right', 'icon-left', 'after-name'] as const
export type DotPlace = (typeof DOT_PLACES)[number]

export const BACKGROUNDS = ['koi', 'dots', 'plain'] as const
export type Background = (typeof BACKGROUNDS)[number]

interface Appearance {
  theme: ThemeSetting
  accent: Accent
  icon: AppIcon
  colorSafe: boolean
  dotPlace: DotPlace
  minimal: boolean
  background: Background
}

const STORAGE_KEYS = {
  /* Тему, акцент и фон читает и скрипт в index.html: всё ставится до первой отрисовки, без мигания. */
  theme: 'home-stock:theme',
  accent: 'home-stock:accent',
  icon: 'home-stock:app-icon',
  /* Система не сообщает вебу о нарушениях цветового зрения, поэтому режим только ручной. */
  colorSafe: 'home-stock:color-safe',
  dotPlace: 'home-stock:dot-place',
  minimal: 'home-stock:minimal',
  background: 'home-stock:background',
} as const

const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

/** Убранный акцент заменяется и перезаписывается, чтобы замена случилась один раз. */
function readAccent(): Accent {
  const stored = readStored(STORAGE_KEYS.accent)
  const replacement = stored === null ? undefined : RETIRED_ACCENTS.get(stored)
  if (replacement) {
    writeStored(STORAGE_KEYS.accent, replacement)
    return replacement
  }
  return ACCENTS.includes(stored as Accent) ? (stored as Accent) : 'green'
}

function read(): Appearance {
  const theme = readStored(STORAGE_KEYS.theme)
  const icon = readStored(STORAGE_KEYS.icon)
  const dotPlace = readStored(STORAGE_KEYS.dotPlace)
  const background = readStored(STORAGE_KEYS.background)
  return {
    theme: theme === 'light' || theme === 'dark' ? theme : 'auto',
    accent: readAccent(),
    icon: APP_ICONS.includes(icon as AppIcon) ? (icon as AppIcon) : DEFAULT_APP_ICON,
    colorSafe: readStored(STORAGE_KEYS.colorSafe) === 'on',
    dotPlace: DOT_PLACES.includes(dotPlace as DotPlace) ? (dotPlace as DotPlace) : 'icon-right',
    minimal: readStored(STORAGE_KEYS.minimal) === 'on',
    background: BACKGROUNDS.includes(background as Background) ? (background as Background) : 'koi',
  }
}

const store = createStore<Appearance>(read())

/** iPhone берёт apple-touch-icon при «На экран Домой», Android — иконку манифеста при установке: сменить иконку сразу веб-приложение не может. */
function applyIcon(icon: AppIcon): void {
  const files = appIconFiles(icon)
  const links: [string, string][] = [
    ['icon', files.svg],
    ['apple-touch-icon', files.touch],
    // Ссылку на манифест vite-plugin-pwa добавляет только в сборке.
    ['manifest', files.manifest],
  ]
  for (const [rel, file] of links) {
    const link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
    if (link) link.href = `/${file}`
  }
}

/** Атрибуты для стилей и цвет системной панели вокруг приложения. */
function apply(): void {
  const { theme, accent, icon, colorSafe, dotPlace, minimal, background } = store.get()
  const root = document.documentElement
  root.dataset.theme = theme === 'auto' ? (systemDark.matches ? 'dark' : 'light') : theme
  root.dataset.accent = accent
  root.toggleAttribute('data-color-safe', colorSafe)
  root.dataset.dotPlace = dotPlace
  root.toggleAttribute('data-minimal', minimal)
  root.dataset.background = background

  const panelColor = getComputedStyle(root).getPropertyValue('--bg').trim()
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.removeAttribute('media')
    meta.content = panelColor
  }
  applyIcon(icon)
}

export function startAppearance(): void {
  apply()
  systemDark.addEventListener('change', apply)
}

export function setTheme(theme: ThemeSetting): void {
  writeStored(STORAGE_KEYS.theme, theme === 'auto' ? null : theme)
  store.set({ ...store.get(), theme })
  apply()
}

export function setAccent(accent: Accent): void {
  writeStored(STORAGE_KEYS.accent, accent === 'green' ? null : accent)
  store.set({ ...store.get(), accent })
  apply()
}

export function setAppIcon(icon: AppIcon): void {
  writeStored(STORAGE_KEYS.icon, icon === DEFAULT_APP_ICON ? null : icon)
  store.set({ ...store.get(), icon })
  apply()
}

export function setColorSafe(colorSafe: boolean): void {
  writeStored(STORAGE_KEYS.colorSafe, colorSafe ? 'on' : null)
  store.set({ ...store.get(), colorSafe })
  apply()
}

export function setDotPlace(dotPlace: DotPlace): void {
  writeStored(STORAGE_KEYS.dotPlace, dotPlace === 'icon-right' ? null : dotPlace)
  store.set({ ...store.get(), dotPlace })
  apply()
}

export function setMinimal(minimal: boolean): void {
  writeStored(STORAGE_KEYS.minimal, minimal ? 'on' : null)
  store.set({ ...store.get(), minimal })
  apply()
}

export function setBackground(background: Background): void {
  writeStored(STORAGE_KEYS.background, background === 'koi' ? null : background)
  store.set({ ...store.get(), background })
  apply()
}

export const useAppearance = () => useStore(store)
