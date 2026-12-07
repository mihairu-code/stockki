import { KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

const SENSOR_OPTIONS = {
  mouse: {
    /** В списке — только по вертикали: горизонталь остаётся свайпу. */
    vertical: { activationConstraint: { distance: { y: 6 }, tolerance: { x: 10 } } },
    /** Меню домов: свайпа там нет. */
    any: { activationConstraint: { distance: 6 } },
  },
  /** Палец — удержанием, иначе это прокрутка или свайп. */
  touch: { activationConstraint: { delay: 250, tolerance: 8 } },
  keyboard: { coordinateGetter: sortableKeyboardCoordinates },
}

export interface DragSensorOptions {
  mouse?: keyof typeof SENSOR_OPTIONS.mouse
  /** Там, где есть другой путь, — без клавиатуры. */
  keyboard?: boolean
}

export function useDragSensors({ mouse = 'vertical', keyboard = true }: DragSensorOptions = {}) {
  const keyboardSensor = useSensor(KeyboardSensor, SENSOR_OPTIONS.keyboard)
  return useSensors(
    useSensor(MouseSensor, SENSOR_OPTIONS.mouse[mouse]),
    useSensor(TouchSensor, SENSOR_OPTIONS.touch),
    keyboard ? keyboardSensor : null,
  )
}
