import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

const ZoomStage = forwardRef(function ZoomStage({ title, caption, children }, ref) {
  const viewportRef = useRef(null)
  const innerRef = useRef(null)
  const readoutRef = useRef(null)
  const state = useRef({ scale: 1, x: 0, y: 0 })
  const session = useRef(null)
  const drag = useRef(null)
  const [locked, setLocked] = useState(false)

  const apply = (next) => {
    const scale = clamp(next.scale, 1, 3)
    const limit = 240 * (scale - 1) + 28
    const x = clamp(next.x, -limit, limit)
    const y = clamp(next.y, -limit, limit)
    state.current = { scale, x, y }
    if (innerRef.current) {
      innerRef.current.style.transform = `translate(${x}px, ${y}px) scale(${scale})`
    }
    if (readoutRef.current) readoutRef.current.textContent = `${Math.round(scale * 100)}%`
  }

  useLayoutEffect(() => {
    apply(state.current)
  })

  useImperativeHandle(ref, () => ({
    beginPinch(ratio, point) {
      session.current = {
        ratio: Math.max(ratio, 0.05),
        point,
        ...state.current,
      }
      setLocked(true)
    },
    updatePinch(ratio, point) {
      const start = session.current
      if (!start) return
      const opened = clamp((ratio - 0.15) / 1.05, 0, 1)
      apply({
        scale: 1 + opened * 2,
        x: start.x + (point.x - start.point.x) * 1100,
        y: start.y + (point.y - start.point.y) * 1100,
      })
    },
    endPinch() {
      session.current = null
      setLocked(false)
    },
    reset() {
      session.current = null
      setLocked(false)
      apply({ scale: 1, x: 0, y: 0 })
    },
  }), [])

  useEffect(() => {
    const node = viewportRef.current
    if (!node) return undefined
    const onWheel = (event) => {
      event.preventDefault()
      const factor = event.deltaY < 0 ? 1.08 : 0.92
      apply({ ...state.current, scale: state.current.scale * factor })
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <section className="ticket overflow-hidden rounded-sm p-4 pl-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-ink/60">{title}</p>
          <p className="max-w-xl text-lg leading-snug">{caption}</p>
        </div>
        <div className="text-right">
          <p ref={readoutRef} className="font-mono text-3xl font-semibold">100%</p>
          <p className="text-sm uppercase tracking-wide">{locked ? 'Focus locked' : '1× to 3×'}</p>
        </div>
      </div>
      <div
        ref={viewportRef}
        className="relative min-h-[320px] cursor-grab overflow-hidden bg-white touch-none md:min-h-[440px]"
        onPointerDown={(event) => {
          if (event.target.closest('button')) return
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            ox: state.current.x,
            oy: state.current.y,
          }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          apply({
            scale: state.current.scale,
            x: drag.current.ox + (event.clientX - drag.current.x),
            y: drag.current.oy + (event.clientY - drag.current.y),
          })
        }}
        onPointerUp={() => {
          drag.current = null
        }}
      >
        <div ref={innerRef} className="origin-center p-3">
          {children}
        </div>
        {locked && (
          <p className="pointer-events-none absolute left-3 top-3 bg-caution px-3 py-1 text-xl font-bold text-ink">
            Focus locked
          </p>
        )}
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={() => {
            session.current = null
            setLocked(false)
            apply({ scale: 1, x: 0, y: 0 })
          }}
          className="hit bg-ink px-6 text-2xl font-bold text-paper"
        >
          Reset view
        </button>
      </div>
    </section>
  )
})

export default ZoomStage
