const STORAGE_KEY = 'handsoff.hand-moves.v1'

export const DEFAULT_MOVES = {
  scroll: { x: 0, y: -1, shape: 'point' },
  next: { x: 1, y: 0, shape: 'fist' },
  prev: { x: -1, y: 0, shape: 'fist' },
  timer: { x: 0, y: -1, shape: 'fist' },
}

export const MOVE_STEPS = [
  {
    id: 'scroll',
    title: 'Scroll',
    detail: 'Point with one finger and move the way you want the page to go down. An open palm does nothing.',
  },
  {
    id: 'next',
    title: 'Next step',
    detail: 'Make a fist and move the way you want the next step. Keep this a different shape from scrolling.',
  },
  {
    id: 'prev',
    title: 'Previous step',
    detail: 'Make a fist and move the way you want to go back a step.',
  },
  {
    id: 'timer',
    title: 'Timer',
    detail: 'Make a fist and move it up. The first time starts the timer. The next time pauses it.',
  },
]

function unit(vector) {
  if (!vector) return null
  const length = Math.hypot(vector.x, vector.y)
  if (length < 0.04) return null
  const shape = vector.shape === 'point' || vector.shape === 'fist' ? vector.shape : null
  return { x: vector.x / length, y: vector.y / length, shape }
}

function keep(vector, fallbackShape) {
  const next = unit(vector)
  if (!next) return null
  return { ...next, shape: next.shape || fallbackShape }
}

export function loadHandMoves() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    const scroll = keep(saved?.scroll, 'point')
    const next = keep(saved?.next, 'fist')
    const prev = keep(saved?.prev, 'fist')
    const timer = keep(saved?.timer, 'fist') || DEFAULT_MOVES.timer
    if (!scroll || !next || !prev) return { ...DEFAULT_MOVES }
    return { scroll, next, prev, timer }
  } catch {
    return { ...DEFAULT_MOVES }
  }
}

export function saveHandMoves(moves) {
  const next = {
    scroll: keep(moves.scroll, 'point'),
    next: keep(moves.next, 'fist'),
    prev: keep(moves.prev, 'fist'),
    timer: keep(moves.timer, 'fist'),
  }
  if (!next.scroll || !next.next || !next.prev || !next.timer) return null
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  return next
}

export function directionName(vector) {
  if (!vector) return ''
  const way = Math.abs(vector.x) > Math.abs(vector.y)
    ? (vector.x > 0 ? 'to the right' : 'to the left')
    : (vector.y > 0 ? 'down' : 'up')
  const shape = vector.shape === 'point' ? 'pointing' : vector.shape === 'fist' ? 'fist' : ''
  return shape ? `${shape}, ${way}` : way
}

export function vectorFromSamples(samples) {
  if (!samples || samples.length < 4) return null
  const first = samples[0]
  const last = samples[samples.length - 1]
  return unit({ x: last.x - first.x, y: last.y - first.y })
}
