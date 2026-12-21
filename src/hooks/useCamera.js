import { useCallback, useEffect, useRef, useState } from 'react'
import { sampleBrightness } from '../utils/brightness'

export function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const brightCanvas = useRef(null)
  const lastSample = useRef(0)
  const dark = useRef(false)
  const wakeLockRef = useRef(null)
  const statusRef = useRef('idle')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [lowLight, setLowLight] = useState(false)
  statusRef.current = status

  const releaseWakeLock = useCallback(() => {
    const lock = wakeLockRef.current
    wakeLockRef.current = null
    lock?.release?.().catch(() => {})
  }, [])

  const acquireWakeLock = useCallback(async () => {
    if (!navigator.wakeLock?.request) return
    try {
      wakeLockRef.current = await navigator.wakeLock.request('screen')
    } catch {
      wakeLockRef.current = null
    }
  }, [])

  const attach = useCallback(async () => {
    const video = videoRef.current
    const stream = streamRef.current
    if (!video || !stream) return
    if (video.srcObject !== stream) video.srcObject = stream
    if (video.paused) {
      try {
        await video.play()
      } catch {
        /* playback can wait for another gesture */
      }
    }
  }, [])

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    releaseWakeLock()
    setStatus('idle')
    setLowLight(false)
    dark.current = false
  }, [releaseWakeLock])

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('missing')
      setError('This browser has no camera API, so hand movements cannot start.')
      return false
    }
    setStatus('requesting')
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      })
      streamRef.current = stream
      await attach()
      setStatus('live')
      await acquireWakeLock()
      return true
    } catch (err) {
      const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError'
      setStatus(denied ? 'denied' : 'error')
      setError(
        denied
          ? 'Camera permission is blocked. Allow the camera in the browser bar to use hand movements.'
          : 'The camera did not start.',
      )
      return false
    }
  }, [acquireWakeLock, attach])

  useEffect(() => {
    if (status === 'live') attach()
  }, [status, attach])

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && statusRef.current === 'live') acquireWakeLock()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      streamRef.current?.getTracks().forEach((track) => track.stop())
      releaseWakeLock()
    }
  }, [acquireWakeLock, releaseWakeLock])

  const observe = useCallback((video) => {
    const now = performance.now()
    if (now - lastSample.current < 1000) return
    lastSample.current = now
    if (!brightCanvas.current) brightCanvas.current = document.createElement('canvas')
    const level = sampleBrightness(video, brightCanvas.current)
    if (level == null) return
    const next = dark.current ? level < 58 : level < 40
    if (next !== dark.current) {
      dark.current = next
      setLowLight(next)
    }
  }, [])

  return { videoRef, status, error, lowLight, start, stop, observe }
}
