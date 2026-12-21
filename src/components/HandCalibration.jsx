import { useState } from 'react'
import { poseFromLandmarks } from '../utils/gestures'
import { MOVE_STEPS, directionName, vectorFromSamples } from '../utils/handMoves'

export default function HandCalibration({ landmarksRef, onSave, onClose }) {
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState({})
  const [phase, setPhase] = useState('ready')
  const [note, setNote] = useState('')
  const step = MOVE_STEPS[index]

  const record = () => {
    setPhase('recording')
    setNote('Move now')
    const samples = []
    const started = performance.now()
    const tick = () => {
      const landmarks = landmarksRef.current
      if (landmarks?.[0]) {
        samples.push({
          x: 1 - landmarks[0].x,
          y: landmarks[0].y,
          shape: poseFromLandmarks(landmarks),
        })
      }
      if (performance.now() - started < 1200) {
        requestAnimationFrame(tick)
        return
      }
      const vector = vectorFromSamples(samples)
      const shapes = samples.map((sample) => sample.shape).filter((shape) => shape && shape !== 'none')
      const shape = shapes.sort((a, b) => shapes.filter((item) => item === b).length - shapes.filter((item) => item === a).length)[0]
      if (!vector || !shapes.length) {
        setPhase('ready')
        setNote(samples.length ? 'That movement was too small. Try a longer motion.' : 'No hand in view. Hold your hand where the camera can see it.')
        return
      }
      if (shape === 'open' || shape === 'partial') {
        setPhase('ready')
        setNote('An open palm is ignored. Point to scroll, move a fist sideways to change steps, or move a fist up to start and then pause the timer.')
        return
      }
      const saved = { ...vector, shape }
      setDraft((current) => ({ ...current, [step.id]: saved }))
      setPhase('saved')
      setNote(`Saved: ${directionName(saved)}`)
    }
    requestAnimationFrame(tick)
  }

  const advance = () => {
    if (!draft[step.id]) return
    if (index < MOVE_STEPS.length - 1) {
      setIndex(index + 1)
      setPhase('ready')
      setNote('')
      return
    }
    onSave(draft)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-[28px] bg-white p-6 shadow-xl">
        <p className="text-[13px] text-black/45">Hand movement {index + 1} of {MOVE_STEPS.length}</p>
        <h2 className="mt-1 text-[28px] font-semibold tracking-tight">{step.title}</h2>
        <p className="mt-2 text-[17px] leading-snug text-black/60">{step.detail}</p>
        <p className={`mt-4 min-h-6 ${phase === 'saved' ? 'text-[22px] font-semibold text-[#1d1d1f]' : 'text-[15px] text-black/70'}`} aria-live="polite">{note}</p>
        <div className="mt-6 flex items-center gap-2">
          <button
            type="button"
            onClick={record}
            disabled={phase === 'recording'}
            className="rounded-full bg-[#1d1d1f] px-5 py-2.5 text-[15px] font-medium text-white disabled:opacity-40"
          >
            {phase === 'recording' ? 'Recording' : draft[step.id] ? 'Record again' : 'Record'}
          </button>
          <button
            type="button"
            onClick={advance}
            disabled={!draft[step.id] || phase === 'recording'}
            className="rounded-full bg-white px-5 py-2.5 text-[15px] font-medium shadow-sm ring-1 ring-black/10 disabled:opacity-30"
          >
            {index === MOVE_STEPS.length - 1 ? 'Done' : 'Next'}
          </button>
          <button type="button" onClick={onClose} className="ml-auto text-[15px] text-black/45">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
