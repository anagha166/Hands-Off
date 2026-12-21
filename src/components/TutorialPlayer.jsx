import { useEffect, useRef, useState } from 'react'

function Stage({ playing, frameIndex, workshop }) {
  return (
    <div className={`relative h-52 overflow-hidden bg-white ${playing ? 'stage-play' : ''}`}>
      <svg viewBox="0 0 640 220" className="h-full w-full" aria-hidden="true">
        <rect width="640" height="220" fill="#ffffff" />
        {workshop ? (
          <>
            <rect x="70" y="150" width="500" height="18" fill="#c5ced6" stroke="#14181c" strokeWidth="3" />
            <rect x="120" y="78" width="90" height="70" fill="#f6f3ea" stroke="#14181c" strokeWidth="3" />
            <circle cx="150" cy="112" r="8" fill={frameIndex > 1 ? '#ffe14a' : '#d0d5da'} stroke="#14181c" strokeWidth="3" />
            <g className="stage-bob" style={{ transformOrigin: '430px 120px' }}>
              <rect x="390" y="46" width="28" height="90" rx="8" fill="#ff6a3d" stroke="#14181c" strokeWidth="3" />
              <rect x="378" y="128" width="52" height="16" fill="#2a3038" stroke="#14181c" strokeWidth="3" />
            </g>
          </>
        ) : (
          <>
            <ellipse cx="250" cy="168" rx="120" ry="28" fill="#e7d7bc" stroke="#14181c" strokeWidth="3" />
            <path d="M150 150 h200 l-16 28 h-168 z" fill="#f3ead7" stroke="#14181c" strokeWidth="3" />
            <rect x="168" y="118" width="164" height="34" fill={frameIndex > 1 ? '#6b3a22' : '#f7f1e4'} stroke="#14181c" strokeWidth="3" />
            <g className="stage-bob" style={{ transformOrigin: '430px 90px' }}>
              <rect x="418" y="28" width="16" height="110" rx="6" fill="#ffe14a" stroke="#14181c" strokeWidth="3" />
              <circle cx="426" cy="24" r="16" fill="#fff" stroke="#14181c" strokeWidth="3" />
            </g>
          </>
        )}
        <text x="24" y="36" fill="#14181c" fontSize="18" fontFamily="IBM Plex Mono, monospace">
          {playing ? 'PLAYING' : 'PAUSED'} · {frameIndex + 1}
        </text>
      </svg>
    </div>
  )
}

export default function TutorialPlayer({ tutorial, playing, onToggle, workshop }) {
  const [frameIndex, setFrameIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const rootRef = useRef(null)
  const frames = tutorial.frames
  const current = frames[frameIndex] || frames[0]

  useEffect(() => {
    setFrameIndex(0)
    setProgress(0)
  }, [tutorial])

  useEffect(() => {
    if (!playing) return
    rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [playing])

  useEffect(() => {
    if (!playing) return undefined
    const started = performance.now()
    let last = 0
    let frame = 0
    const tick = (now) => {
      if (now - last > 200) {
        last = now
        const duration = Math.max(frames.length, 1) * 4
        const elapsed = ((now - started) / 1000) % duration
        const nextIndex = Math.min(frames.length - 1, Math.floor(elapsed / 4))
        setFrameIndex(nextIndex)
        setProgress(elapsed / duration)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, frames.length])

  return (
    <div ref={rootRef} className="ticket overflow-hidden">
      <div className={`flex items-center justify-between gap-4 px-5 py-4 ${playing ? 'bg-caution text-ink' : 'bg-paper text-ink'}`}>
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.16em]">{tutorial.title}</p>
          <p className="text-4xl font-bold leading-none">{playing ? 'Playing' : 'Paused'}</p>
        </div>
        <p className="text-xl">{playing ? 'Hold a fist again to pause' : 'Hold a fist for 1 second to play'}</p>
      </div>
      <Stage playing={playing} frameIndex={frameIndex} workshop={workshop} />
      <div className="bg-paper px-5 py-5 text-ink">
        <p className="font-mono text-sm uppercase tracking-wide text-ink/60">Frame {frameIndex + 1} of {frames.length}</p>
        <h3 className="mt-2 text-4xl font-bold leading-tight">{current.title}</h3>
        <p className="mt-3 text-2xl leading-snug">{current.caption}</p>
      </div>
      <div className="mx-5 mb-4 h-3 bg-ink/10">
        <div className="h-full bg-caution" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <button
        type="button"
        onClick={onToggle}
        className="hit w-full bg-ink text-3xl font-bold text-paper"
      >
        {playing ? 'Pause tutorial' : 'Play tutorial'}
      </button>
    </div>
  )
}
