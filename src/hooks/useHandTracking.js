import { useCallback, useEffect, useRef, useState } from 'react'
import { HandLandmarker } from '@mediapipe/tasks-vision'
import { createGestureTracker, describePose } from '../utils/gestures'
import { HAND_MODEL_URL, createLandmarker } from '../utils/visionModels'

export function useHandTracking(onEvent) {
  const onEventRef = useRef(onEvent)
  onEventRef.current = onEvent
  const landmarkerRef = useRef(null)
  const landmarksRef = useRef(null)
  const poseRef = useRef('none')
  const trackerRef = useRef(createGestureTracker())
  const labelRef = useRef('Show one hand')
  const holdRef = useRef(0)
  const swipeUntil = useRef(0)
  const swipeLabel = useRef('')
  const scrollUntil = useRef(0)
  const movesRef = useRef(null)
  const starting = useRef(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [gesture, setGesture] = useState('Show one hand')
  const [holdProgress, setHoldProgress] = useState(0)

  const init = useCallback(() => {
    if (landmarkerRef.current) return Promise.resolve()
    if (starting.current) return starting.current
    starting.current = (async () => {
      try {
        setStatus('loading')
        landmarkerRef.current = await createLandmarker(HandLandmarker, HAND_MODEL_URL, {
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.5,
        })
        setStatus('ready')
      } catch (err) {
        setStatus('error')
        setError(err?.message || 'Hand model failed to load.')
      }
    })()
    return starting.current
  }, [])

  const consume = useCallback((video, timestamp) => {
    const landmarker = landmarkerRef.current
    if (!landmarker) return
    let result
    try {
      result = landmarker.detectForVideo(video, timestamp)
    } catch {
      return
    }
    const landmarks = result.landmarks?.[0] ?? null
    landmarksRef.current = landmarks
    if (movesRef.current) trackerRef.current.setMoves(movesRef.current)
    const output = trackerRef.current.update(landmarks, timestamp)
    poseRef.current = output.pose
    let timerLabel = ''
    output.events.forEach((event) => {
      const result = onEventRef.current?.(event)
      if (event.type === 'timer' && typeof result === 'string') timerLabel = result
    })

    const step = output.events.find((event) => event.type === 'step')
    const hint = output.events.find((event) => event.type === 'hint')
    if (step) {
      swipeUntil.current = timestamp + 800
      swipeLabel.current = step.direction === 'next' ? 'Next step' : 'Previous step'
    }
    if (output.events.some((event) => event.type === 'timer')) {
      swipeUntil.current = timestamp + 800
      swipeLabel.current = timerLabel || 'Timer started'
    }
    if (hint) {
      swipeUntil.current = timestamp + 900
      swipeLabel.current = hint.label || 'Swipe farther'
    }
    if (output.events.some((event) => event.type === 'scroll')) scrollUntil.current = timestamp + 200
    let nextLabel = describePose(output.pose)
    if (timestamp < scrollUntil.current) nextLabel = 'Scrolling'
    if (timestamp < swipeUntil.current) nextLabel = swipeLabel.current
    if (nextLabel !== labelRef.current) {
      labelRef.current = nextLabel
      setGesture(nextLabel)
    }
    if (Math.abs(output.holdProgress - holdRef.current) >= 0.05 || output.holdProgress === 0) {
      holdRef.current = output.holdProgress
      setHoldProgress(output.holdProgress)
    }
  }, [])

  const setMoves = useCallback((moves) => {
    movesRef.current = moves
    trackerRef.current.setMoves(moves)
  }, [])

  return { init, consume, setMoves, landmarksRef, poseRef, status, error, gesture, holdProgress }
}
