import { useEffect, useRef } from 'react'

export function useTrackingLoop(enabled, videoRef, consumers) {
  const consumersRef = useRef(consumers)
  consumersRef.current = consumers

  useEffect(() => {
    if (!enabled) return undefined
    let frame = 0
    let last = 0
    const tick = (time) => {
      const video = videoRef.current
      if (video && video.readyState >= 2 && time - last >= 33) {
        last = time
        consumersRef.current.forEach((consume) => consume(video, time))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [enabled, videoRef])
}
