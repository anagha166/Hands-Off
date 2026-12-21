import { useEffect, useRef } from 'react'
import { HAND_CONNECTIONS } from '../utils/gestures'

function drawHand(ctx, landmarks, width, height, pose) {
  ctx.lineWidth = 4
  ctx.strokeStyle = '#ffe14a'
  ctx.lineCap = 'round'
  HAND_CONNECTIONS.forEach(([start, end]) => {
    const a = landmarks[start]
    const b = landmarks[end]
    ctx.beginPath()
    ctx.moveTo(a.x * width, a.y * height)
    ctx.lineTo(b.x * width, b.y * height)
    ctx.stroke()
  })
  ctx.fillStyle = '#f6f3ea'
  landmarks.forEach((point) => {
    ctx.beginPath()
    ctx.arc(point.x * width, point.y * height, 5, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.strokeStyle = '#ffe14a'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(landmarks[4].x * width, landmarks[4].y * height)
  ctx.lineTo(landmarks[8].x * width, landmarks[8].y * height)
  ctx.stroke()
}

export default function WebcamPip({
  videoRef,
  handLandmarksRef,
  poseRef,
  status,
  error,
  lowLight,
  onStart,
}) {
  const canvasRef = useRef(null)
  const live = status === 'live'

  useEffect(() => {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas || !video) return undefined
    const ctx = canvas.getContext('2d')
    let frame = 0
    const loop = () => {
      if (video.videoWidth && video.videoWidth !== canvas.width) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (handLandmarksRef.current) {
        drawHand(ctx, handLandmarksRef.current, canvas.width, canvas.height, poseRef.current)
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [videoRef, handLandmarksRef, poseRef])

  return (
    <div className="fixed bottom-5 right-5 z-30 w-[min(70vw,240px)]">
      <div className={live ? 'overflow-hidden rounded-[22px] bg-black shadow-lg ring-1 ring-black/10' : 'sr-only'}>
        <div className="relative aspect-video [transform:scaleX(-1)]">
          <video ref={videoRef} className="absolute inset-0 h-full w-full object-fill" autoPlay playsInline muted />
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </div>
      </div>
      {live && lowLight && (
        <p className="mt-2 rounded-2xl bg-white/90 px-3 py-2 text-[13px] leading-snug text-[#1d1d1f] shadow-sm">
          Low light. Add a lamp so tracking stays steady.
        </p>
      )}
      {!live && error && (
        <div className="rounded-[22px] bg-white p-4 text-[#1d1d1f] shadow-lg ring-1 ring-black/10">
          <p className="text-[14px] leading-snug">{error}</p>
          <button type="button" onClick={onStart} className="mt-3 text-[14px] font-medium text-[#007aff]">
            Try again
          </button>
        </div>
      )}
    </div>
  )
}
