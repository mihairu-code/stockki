/** Отступы окна подсказки, px. */
export const COACH_SPACING = {
  /** Вырез шире элемента на столько с каждой стороны. */
  spotPad: 6,
  /** Между вырезом и пузырём — под стрелку. */
  gap: 12,
  /** От края экрана. */
  edge: 12,
  /** Стрелка не ближе к углу пузыря. */
  arrowInset: 20,
} as const

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface CoachPlacementInput {
  target: Box
  viewport: { width: number; height: number }
  /** Уже измеренный при нужной ширине. */
  bubble: { width: number; height: number }
  /** Шапка, панель вкладок и вырезы экрана: туда пузырь не встаёт. */
  reserved: { top: number; bottom: number }
}

/** dock — карточка внизу, когда ни под вырезом, ни над ним пузырь не помещается. */
export type CoachSide = 'below' | 'above' | 'dock'

export interface CoachPlacement {
  spot: Box
  side: CoachSide
  left: number
  top: number
  /** От левого края пузыря; у карточки внизу стрелки нет. */
  arrow: number | null
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

/** Чистая функция: размеры меряет вызывающий. */
export function placeCoach({ target, viewport, bubble, reserved }: CoachPlacementInput): CoachPlacement {
  const spot = {
    left: target.left - COACH_SPACING.spotPad,
    top: target.top - COACH_SPACING.spotPad,
    width: target.width + COACH_SPACING.spotPad * 2,
    height: target.height + COACH_SPACING.spotPad * 2,
  }
  const spotBottom = spot.top + spot.height
  const floor = viewport.height - reserved.bottom

  let side: CoachSide
  let top: number
  if (spotBottom + COACH_SPACING.gap + bubble.height <= floor) {
    side = 'below'
    top = spotBottom + COACH_SPACING.gap
  } else if (spot.top - COACH_SPACING.gap - bubble.height >= reserved.top) {
    side = 'above'
    top = spot.top - COACH_SPACING.gap - bubble.height
  } else {
    side = 'dock'
    top = Math.max(reserved.top, floor - COACH_SPACING.edge - bubble.height)
  }

  const center = spot.left + spot.width / 2
  const left = clamp(center - bubble.width / 2, COACH_SPACING.edge, viewport.width - COACH_SPACING.edge - bubble.width)
  const arrow = side === 'dock' ? null : clamp(center - left, COACH_SPACING.arrowInset, bubble.width - COACH_SPACING.arrowInset)
  return { spot, side, left, top, arrow }
}
