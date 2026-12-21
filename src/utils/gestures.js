import { DEFAULT_MOVES } from './handMoves.js'

const STEP_SPEED = 1.05
const STEP_TRAVEL = 0.09
const STEP_COOLDOWN_MS = 900
const HINT_AFTER_S = 0.22
const HINT_MIN_PATH = 0.03
const SCROLL_MIN = 0.018
const SCROLL_GAIN = 1800
const MIN_PALM = 0.045

export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function extendedFingers(landmarks) {
  const fingers = [
    [8, 5],
    [12, 9],
    [16, 13],
    [20, 17],
  ]
  return fingers.reduce((count, [tip, mcp]) => {
    const reach = dist(landmarks[tip], landmarks[0])
    const base = dist(landmarks[mcp], landmarks[0])
    return count + (reach > base * 1.12 ? 1 : 0)
  }, 0)
}

export function poseFromLandmarks(landmarks) {
  if (!landmarks || landmarks.length < 21) return 'none'
  const extended = extendedFingers(landmarks)
  if (extended >= 4) return 'open'
  if (extended === 0) return 'fist'
  if (extended === 1) return 'point'
  return 'partial'
}

export function describePose(pose) {
  if (pose === 'open' || pose === 'partial') return 'Open palm, resting'
  if (pose === 'point') return 'Pointing'
  if (pose === 'fist') return 'Fist'
  return 'Show one hand'
}

function dot(motion, vector) {
  return motion.x * vector.x + motion.y * vector.y
}

export function createGestureTracker() {
  let moves = DEFAULT_MOVES
  let history = []
  let cooldownUntil = 0
  let lastWrist = null

  function update(landmarks, time) {
    const events = []
    if (!landmarks || landmarks.length < 21) {
      history = []
      lastWrist = null
      return { events, pose: 'none', holdProgress: 0 }
    }

    const palm = Math.max(dist(landmarks[0], landmarks[9]), 1e-4)
    if (palm < MIN_PALM) {
      history = []
      lastWrist = null
      return { events, pose: 'none', holdProgress: 0 }
    }

    const wrist = { x: 1 - landmarks[0].x, y: landmarks[0].y }
    const pose = poseFromLandmarks(landmarks)
    const scrollShape = moves.scroll.shape || 'point'
    const stepShape = moves.next.shape || 'fist'
    const timerMove = moves.timer || DEFAULT_MOVES.timer
    const timerShape = timerMove.shape || 'fist'

    if (pose === 'open' || pose === 'partial') {
      history = []
      lastWrist = wrist
      return { events, pose, holdProgress: 0 }
    }

    if (lastWrist && (pose === scrollShape || pose === stepShape || pose === timerShape)) {
      const dx = wrist.x - lastWrist.x
      const dy = wrist.y - lastWrist.y
      const travel = Math.hypot(dx, dy)
      if (travel > 0.008) {
        const motion = { x: dx / travel, y: dy / travel }
        const choices = []
        if (pose === scrollShape) {
          choices.push({ kind: 'scroll', align: Math.abs(dot(motion, moves.scroll)), signed: dot({ x: dx, y: dy }, moves.scroll) })
        }
        if (pose === stepShape) {
          const nextAlign = dot(motion, moves.next)
          const prevAlign = dot(motion, moves.prev)
          choices.push(nextAlign >= prevAlign
            ? { kind: 'next', align: nextAlign }
            : { kind: 'prev', align: prevAlign })
        }
        if (pose === timerShape) {
          choices.push({ kind: 'timer', align: dot(motion, timerMove) })
        }
        choices.sort((a, b) => b.align - a.align)
        const winner = choices[0]
        const rival = choices[1]
        const clear = winner && winner.align > 0.55 && (!rival || winner.align - rival.align >= 0.18)
        if (clear && winner.kind === 'scroll' && travel >= SCROLL_MIN) {
          history = []
          events.push({ type: 'scroll', delta: winner.signed * SCROLL_GAIN })
        } else if (clear && winner.kind !== 'scroll' && winner.align > 0.72 && time >= cooldownUntil) {
          history.push({ t: time, x: wrist.x, y: wrist.y })
          history = history.filter((sample) => time - sample.t <= 240)
          const origin = history[0]
          const dt = (time - origin.t) / 1000
          if (history.length >= 3 && dt >= 0.08) {
            const path = Math.hypot(wrist.x - origin.x, wrist.y - origin.y)
            if (path / dt >= STEP_SPEED && path >= STEP_TRAVEL) {
              events.push(winner.kind === 'timer'
                ? { type: 'timer' }
                : { type: 'step', direction: winner.kind })
              cooldownUntil = time + STEP_COOLDOWN_MS
              history = []
            } else if (dt >= HINT_AFTER_S && path >= HINT_MIN_PATH && path < STEP_TRAVEL) {
              events.push({ type: 'hint', label: 'Swipe farther' })
              cooldownUntil = time + 700
              history = []
            }
          }
        }
      }
    } else {
      history = []
    }
    lastWrist = wrist
    return { events, pose, holdProgress: 0 }
  }

  return {
    update,
    setMoves(next) {
      if (next?.scroll && next?.next && next?.prev) {
        moves = { ...DEFAULT_MOVES, ...next, timer: next.timer || DEFAULT_MOVES.timer }
      }
    },
  }
}
