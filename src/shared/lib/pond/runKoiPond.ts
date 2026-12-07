import { readKoiPalette } from './koiPalette'
import { createKoiFlock, paintKoiRaster, rasterizeKoiFlock, resizeKoiFlock, stepKoiFlock, type KoiRaster } from './koiPond'

const FRAME = {
  /** Карпы медленные: 30 кадров в секунду хватает, а батарея целее. */
  seconds: 1 / 30,
  /** Если кадр в среднем дольше бюджета, пруд переходит на 20 кадров. */
  slowSeconds: 1 / 20,
  budgetMs: 3,
  /** Сколько кадров усреднять, прежде чем судить о бюджете. */
  budgetFrames: 30,
  /** Кадр браузера приходит чуть раньше или позже: два кадра по 1/60 с не должны оказаться короче 1/30. */
  slack: 0.004,
} as const

/** На скрытой вкладке кадров нет, при «Уменьшить движение» — один неподвижный кадр. Возвращает остановку. */
export function runKoiPond(canvas: HTMLCanvasElement, seed: number): () => void {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.documentElement

  const measure = (): [number, number] => {
    const { width, height } = canvas.getBoundingClientRect()
    return [width || window.innerWidth, height || window.innerHeight]
  }
  const readPalette = () => {
    const style = getComputedStyle(canvas)
    return readKoiPalette((token) => style.getPropertyValue(token))
  }

  const flock = createKoiFlock(seed, ...measure())
  let palette = readPalette()
  let raster: KoiRaster | undefined
  let image: ImageData | undefined
  let frame = 0
  let lastTime = 0
  let pending = 0
  let interval = FRAME.seconds
  let budgetSpent = 0
  let budgetFrames = 0

  function paint() {
    raster = rasterizeKoiFlock(flock, raster)
    const { width, height } = raster
    // Окно ещё без размера (свёрнуто, вкладка в фоне) — рисовать некуда; нарисуем после resize.
    if (!width || !height) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (!image || image.width !== width || image.height !== height) image = context!.createImageData(width, height)
    paintKoiRaster(raster, palette, image.data)
    context!.putImageData(image, 0, 0)
  }

  function watchBudget(spentMs: number) {
    if (interval === FRAME.slowSeconds) return
    budgetSpent += spentMs
    budgetFrames++
    if (budgetFrames < FRAME.budgetFrames) return
    if (budgetSpent / budgetFrames > FRAME.budgetMs) interval = FRAME.slowSeconds
    budgetSpent = 0
    budgetFrames = 0
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    pending += Math.min(0.1, (now - (lastTime || now)) / 1000)
    lastTime = now
    if (pending < interval - FRAME.slack) return
    const started = performance.now()
    stepKoiFlock(flock, pending)
    pending = 0
    paint()
    watchBudget(performance.now() - started)
  }

  function syncMotion() {
    const animate = !reducedMotion.matches && !document.hidden
    if (animate && !frame) {
      lastTime = 0
      pending = 0
      frame = requestAnimationFrame(tick)
    } else if (!animate && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  function resize() {
    resizeKoiFlock(flock, ...measure())
    paint()
  }

  const themeWatch = new MutationObserver(() => {
    palette = readPalette()
    paint()
  })

  paint()
  syncMotion()
  themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', syncMotion)
  reducedMotion.addEventListener('change', syncMotion)

  return () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    themeWatch.disconnect()
    window.removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', syncMotion)
    reducedMotion.removeEventListener('change', syncMotion)
  }
}
