import { KOI_CELL, KOI_CODES, type KoiPalette, type Rgba } from './koiPond'

const COLOR_TOKENS: Record<number, string> = {
  [KOI_CELL.white]: '--koi-white',
  [KOI_CELL.red]: '--koi-red',
  [KOI_CELL.black]: '--koi-black',
  [KOI_CELL.gold]: '--koi-gold',
  [KOI_CELL.finWhite]: '--koi-fin-white',
  [KOI_CELL.finGold]: '--koi-fin-gold',
  [KOI_CELL.finBase]: '--koi-fin-base',
  [KOI_CELL.eye]: '--koi-eye',
  [KOI_CELL.shadow]: '--koi-shadow',
  [KOI_CELL.ripple]: '--koi-ripple',
  [KOI_CELL.eyeShine]: '--koi-eye-shine',
}

const TRANSPARENT: Rgba = [0, 0, 0, 0]

/** #rgb, #rrggbb или rgb(r g b / a%) — так цвета записаны в tokens.css. */
export function parseKoiColor(value: string): Rgba {
  const text = value.trim()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)
  if (hex) {
    const digits = hex[1].length === 3 ? [...hex[1]].map((d) => d + d).join('') : hex[1]
    const channel = (at: number) => parseInt(digits.slice(at, at + 2), 16)
    return [channel(0), channel(2), channel(4), 255]
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(text)
  if (!rgb) return TRANSPARENT
  const alpha = rgb[4] === undefined ? 1 : Number(rgb[4]) / (rgb[5] ? 100 : 1)
  return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), Math.round(alpha * 255)]
}

/** k > 0 — темнее, k < 0 — светлее; прозрачность та же. */
function mix(rgb: Rgba, k: number): Rgba {
  const channel = (v: number) => Math.round(k > 0 ? v * (1 - k) : v + (255 - v) * -k)
  return [channel(rgb[0]), channel(rgb[1]), channel(rgb[2]), rgb[3]]
}

/** Палитра из токенов --koi-* текущей темы; тона блика, тени и кромки — доли затемнения. */
export function readKoiPalette(read: (token: string) => string): KoiPalette {
  const number = (token: string) => Number(read(token)) || 0
  const [shine, shadow, line, ray, edge, edgeWhite] = [
    '--koi-tone-shine',
    '--koi-tone-shadow',
    '--koi-tone-line',
    '--koi-tone-ray',
    '--koi-tone-edge',
    '--koi-tone-edge-white',
  ].map(number)
  const tones: KoiPalette['tones'] = [{ shades: [TRANSPARENT], edge: TRANSPARENT, ray: TRANSPARENT }]
  for (let code = 1; code <= KOI_CODES; code++) {
    const base = parseKoiColor(read(COLOR_TOKENS[code]))
    tones[code] = {
      shades: [base, mix(base, shine), mix(base, shadow), mix(base, line)],
      edge: mix(base, code === KOI_CELL.white ? edgeWhite : edge),
      ray: mix(base, ray),
    }
  }
  return { alpha: number('--koi-alpha'), tones }
}
