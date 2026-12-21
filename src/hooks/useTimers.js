import { useCallback, useEffect, useRef, useState } from 'react'
import { playAlarm } from '../utils/audio'

export function useTimers(onDone) {
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const alarmed = useRef(new Set())
  const seq = useRef(1)
  const [timers, setTimers] = useState([])

  const add = useCallback((label, ms) => {
    const id = `t${seq.current}`
    seq.current += 1
    const duration = Math.max(1000, ms)
    setTimers((list) => [
      {
        id,
        label,
        duration,
        remaining: duration,
        endsAt: Date.now() + duration,
        paused: false,
        done: false,
      },
      ...list,
    ].slice(0, 4))
    return id
  }, [])

  const toggle = useCallback((id) => {
    setTimers((list) => list.map((timer) => {
      if (timer.id !== id || timer.done) return timer
      if (timer.paused) return { ...timer, paused: false, endsAt: Date.now() + timer.remaining }
      return { ...timer, paused: true, remaining: Math.max(0, timer.endsAt - Date.now()) }
    }))
  }, [])

  const cancel = useCallback((id) => {
    setTimers((list) => list.filter((timer) => timer.id !== id))
  }, [])

  const cancelAll = useCallback(() => setTimers([]), [])

  const pauseLatest = useCallback(() => {
    setTimers((list) => {
      const target = list.find((timer) => !timer.done && !timer.paused)
      if (!target) return list
      return list.map((timer) => (
        timer.id === target.id
          ? { ...timer, paused: true, remaining: Math.max(0, timer.endsAt - Date.now()) }
          : timer
      ))
    })
  }, [])

  const resumeLatest = useCallback(() => {
    setTimers((list) => {
      const target = list.find((timer) => !timer.done && timer.paused)
      if (!target) return list
      return list.map((timer) => (
        timer.id === target.id
          ? { ...timer, paused: false, endsAt: Date.now() + timer.remaining }
          : timer
      ))
    })
  }, [])

  useEffect(() => {
    const tick = window.setInterval(() => {
      setTimers((list) => {
        let changed = false
        const next = list.map((timer) => {
          if (timer.paused || timer.done) return timer
          const remaining = timer.endsAt - Date.now()
          changed = true
          if (remaining <= 0) return { ...timer, remaining: 0, done: true }
          return { ...timer, remaining }
        })
        return changed ? next : list
      })
    }, 200)
    return () => window.clearInterval(tick)
  }, [])

  useEffect(() => {
    timers.forEach((timer) => {
      if (!timer.done || alarmed.current.has(timer.id)) return
      alarmed.current.add(timer.id)
      playAlarm()
      onDoneRef.current?.(timer)
    })
  }, [timers])

  return { timers, add, toggle, cancel, cancelAll, pauseLatest, resumeLatest }
}
