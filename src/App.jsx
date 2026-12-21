import { useCallback, useEffect, useRef, useState } from 'react'
import AnswerBanner from './components/AnswerBanner'
import PasteRecipe from './components/PasteRecipe'
import StatusHud from './components/StatusHud'
import WebcamPip from './components/WebcamPip'
import { IngredientList, PinnedStep } from './components/WorkspaceView'
import { useCamera } from './hooks/useCamera'
import { DEFAULT_URL, assertPublicHttpUrl, workspaceFromRecipe } from './utils/recipePage'
import { loadHandMoves, saveHandMoves } from './utils/handMoves'
import HandCalibration from './components/HandCalibration'
import { useHandTracking } from './hooks/useHandTracking'
import { useTimers } from './hooks/useTimers'
import { useTrackingLoop } from './hooks/useTrackingLoop'
import { playTick, unlockAudio } from './utils/audio'

export default function App() {
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [answer, setAnswer] = useState(null)
  const [pageUrl, setPageUrl] = useState(DEFAULT_URL)
  const [pageWorkspace, setPageWorkspace] = useState(null)
  const [pageStatus, setPageStatus] = useState('idle')
  const [pageError, setPageError] = useState('')
  const [handMoves, setHandMoves] = useState(loadHandMoves)
  const [handSetup, setHandSetup] = useState(false)

  const stepRef = useRef(stepIndex)
  const playingRef = useRef(playing)
  const mainRef = useRef(null)
  const zoomRef = useRef(null)
  const answerSeq = useRef(0)
  const actionsRef = useRef({})
  const workspaceRef = useRef(null)
  const pageUrlRef = useRef(pageUrl)

  stepRef.current = stepIndex
  playingRef.current = playing
  pageUrlRef.current = pageUrl

  const present = useCallback((banner, _speech, quiet = false) => {
    answerSeq.current += 1
    setAnswer({ id: answerSeq.current, banner, quiet: Boolean(quiet) })
  }, [])

  const timers = useTimers((timer) => {
    present(`${timer.label} is done`)
  })
  const onHandEvent = useCallback((event) => {
    actionsRef.current.onHand?.(event)
  }, [])

  const camera = useCamera()
  const hand = useHandTracking(onHandEvent)
  const handSetupRef = useRef(false)
  handSetupRef.current = handSetup

  useTrackingLoop(camera.status === 'live', camera.videoRef, [hand.consume, camera.observe])

  useEffect(() => {
    hand.init()
  }, [hand.init])

  useEffect(() => {
    hand.setMoves(handMoves)
  }, [hand.setMoves, handMoves])

  useEffect(() => {
    const onPointer = () => unlockAudio()
    const onKey = (event) => actionsRef.current.onKey?.(event)
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    if (!answer) return undefined
    const delay = answer.quiet ? 4500 : 16000
    const timer = window.setTimeout(() => {
      setAnswer((current) => (current?.id === answer.id ? null : current))
    }, delay)
    return () => window.clearTimeout(timer)
  }, [answer])

  const workspace = pageWorkspace
  workspaceRef.current = workspace

  useEffect(() => {
    zoomRef.current?.reset()
  }, [workspace?.id])

  useEffect(() => {
    actionsRef.current.openPage?.(DEFAULT_URL)
  }, [])

  actionsRef.current = {
    goToStep(nextIndex) {
      const steps = workspaceRef.current?.steps
      if (!steps?.length) return
      const clamped = Math.max(0, Math.min(steps.length - 1, nextIndex))
      if (clamped === stepRef.current) return
      stepRef.current = clamped
      setStepIndex(clamped)
      playTick()
    },
    scrollBy(delta) {
      const node = mainRef.current
      if (node) node.scrollTop += delta
    },
    scrollByHand(delta) {
      const node = mainRef.current
      if (node) node.scrollTop += delta
    },
    togglePlay() {
      const next = !playingRef.current
      playingRef.current = next
      setPlaying(next)
      present(
        next ? 'Tutorial playing' : 'Tutorial paused',
        next ? 'Tutorial playing. Hold a fist again to pause.' : 'Tutorial paused.',
      )
    },
    startStepTimer() {
      const active = timers.timers.find((timer) => !timer.done)
      if (active) {
        timers.toggle(active.id)
        return active.paused ? 'Timer resumed' : 'Timer paused'
      }
      const step = workspaceRef.current?.steps?.[stepRef.current]
      if (!step?.timerSec) {
        present('This step has no timer.')
        return 'No timer on this step'
      }
      timers.add(step.timerLabel || step.title, step.timerSec * 1000)
      return 'Timer started'
    },
    usePasted(next) {
      setPageWorkspace(next)
      stepRef.current = 0
      setStepIndex(0)
      setPageStatus('ready')
      setPageError('')
      if (mainRef.current) mainRef.current.scrollTop = 0
    },
    onHand(event) {
      if (handSetupRef.current) return
      const api = actionsRef.current
      if (event.type === 'scroll') api.scrollByHand(event.delta)
      if (event.type === 'step') {
        api.goToStep(stepRef.current + (event.direction === 'next' ? 1 : -1))
      }
      if (event.type === 'timer') api.startStepTimer()
    },
    async openPage(raw) {
      const typed = String(raw ?? pageUrlRef.current).trim()
      setPageUrl(typed)
      setPageStatus('loading')
      setPageError('')
      try {
        const pageUrlValue = assertPublicHttpUrl(typed)
        const response = await fetch(`/api/recipe?url=${encodeURIComponent(pageUrlValue)}`)
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || 'Could not open that page.')
        const next = workspaceFromRecipe(data, pageUrlValue)
        setPageWorkspace(next)
        stepRef.current = 0
        playingRef.current = false
        setStepIndex(0)
        setPlaying(false)
        setPageStatus('ready')
        if (mainRef.current) mainRef.current.scrollTop = 0
      } catch (error) {
        setPageStatus('error')
        setPageError(error.message || 'Could not open that page.')
      }
    },
    onKey(event) {
      const typing = event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement
      if (typing) return
      const api = actionsRef.current
      if (event.code.startsWith('Arrow')) event.preventDefault()
      if (event.code === 'ArrowRight' && !event.repeat) api.goToStep(stepRef.current + 1)
      if (event.code === 'ArrowLeft' && !event.repeat) api.goToStep(stepRef.current - 1)
      if (event.code === 'ArrowDown') api.scrollBy(280)
      if (event.code === 'ArrowUp') api.scrollBy(-280)
      if ((event.key === 'p' || event.key === 'P') && !event.repeat) api.togglePlay()
    },
  }

  const modelNote = hand.status === 'error' ? 'The hand model did not load.' : ''

  return (
      <div ref={mainRef} className="h-dvh overflow-auto">
        <div className="sticky top-0 z-20 border-b border-black/[0.06] bg-[#f5f5f7]/90 backdrop-blur-xl">
        <StatusHud
          cameraStatus={camera.status}
          onCamera={() => (camera.status === 'live' ? camera.stop() : camera.start())}
          onHandSetup={async () => {
            setHandSetup(true)
            if (camera.status !== 'live') await camera.start()
          }}
          helpOpen={helpOpen}
          onHelp={() => setHelpOpen((value) => !value)}
          modelNote={modelNote}
          lowLight={camera.lowLight && camera.status === 'live'}
          pageUrl={pageUrl}
          onPageUrl={setPageUrl}
          onOpenPage={(event) => {
            event.preventDefault()
            actionsRef.current.openPage(pageUrl)
          }}
          pageStatus={pageStatus}
          pageError={pageError}
        />
        {camera.status === 'live' && (
          <p className="mx-auto max-w-2xl px-6 pb-3 text-[17px] font-medium tracking-tight" aria-live="polite">{hand.gesture}</p>
        )}
        </div>
        <main className="mx-auto flex max-w-2xl flex-col gap-8 px-6 py-8 pb-32">
        {answer && (
          <AnswerBanner text={answer.banner} onDismiss={() => setAnswer(null)} />
        )}
          {workspace ? (
            <>
              <PinnedStep
                workspace={workspace}
                stepIndex={stepIndex}
                timers={timers.timers}
                onPrev={() => actionsRef.current.goToStep(stepIndex - 1)}
                onNext={() => actionsRef.current.goToStep(stepIndex + 1)}
                onStartTimer={() => actionsRef.current.startStepTimer()}
                onToggleTimer={timers.toggle}
                onCancelTimer={timers.cancel}
              />
              <IngredientList workspace={workspace} />
            </>
          ) : (
            <p className="pt-16 text-center text-[17px] text-black/45">
              {pageStatus === 'loading' ? 'Opening the recipe…' : pageStatus === 'error' ? '' : 'Paste a recipe link above.'}
            </p>
          )}
          {pageStatus === 'error' && (
            <PasteRecipe onUse={(next) => actionsRef.current.usePasted(next)} />
          )}
        </main>
        <WebcamPip
          videoRef={camera.videoRef}
          handLandmarksRef={hand.landmarksRef}
          poseRef={hand.poseRef}
          status={camera.status}
          error={camera.error}
          lowLight={camera.lowLight}
          onStart={() => camera.start()}
        />
        {handSetup && (
          <HandCalibration
            landmarksRef={hand.landmarksRef}
            onClose={() => setHandSetup(false)}
            onSave={(draft) => {
              const saved = saveHandMoves(draft)
              if (saved) setHandMoves(saved)
              setHandSetup(false)
            }}
          />
        )}
      </div>
  )
}
