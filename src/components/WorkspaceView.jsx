import { formatClock, formatMs } from '../utils/format'
import { stepText } from '../utils/recipePage'

function ForkLeft() {
  return (
    <svg viewBox="0 0 104 56" className="h-12 w-24" fill="currentColor" aria-hidden="true">
      <rect x="26" y="4" width="30" height="8" rx="4" />
      <rect x="8" y="24" width="48" height="8" rx="4" />
      <rect x="26" y="44" width="30" height="8" rx="4" />
      <rect x="48" y="8" width="10" height="40" rx="4" />
      <rect x="56" y="22" width="42" height="12" rx="6" />
    </svg>
  )
}

function SpoonRight() {
  return (
    <svg viewBox="0 0 104 56" className="h-12 w-24" fill="currentColor" aria-hidden="true">
      <rect x="4" y="23" width="40" height="10" rx="5" />
      <ellipse cx="70" cy="28" rx="28" ry="22" />
    </svg>
  )
}

function StepArrow({ label, onClick, disabled, children, primary }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`group relative grid h-20 w-32 place-items-center rounded-[28px] bg-[#f5f5f7] transition active:scale-[0.98] disabled:opacity-35 ${primary ? 'text-[#007aff]' : 'text-[#1d1d1f]'}`}
    >
      {children}
      <span className="pointer-events-none absolute top-full left-1/2 z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1d1d1f] px-2.5 py-1 text-[12px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
    </button>
  )
}

export function PinnedStep({
  workspace,
  stepIndex,
  timers,
  onPrev,
  onNext,
  onStartTimer,
  onToggleTimer,
  onCancelTimer,
}) {
  const step = workspace.steps[stepIndex]
  const copy = stepText(step)
  const atStart = stepIndex === 0
  const atEnd = stepIndex === workspace.steps.length - 1
  const running = timers.filter((timer) => !timer.done)
  const shown = running.length ? running : timers.slice(0, 1)

  return (
    <article className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/[0.04] sm:p-8">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <p key={stepIndex} className="step-flash text-[13px] font-medium tracking-wide">
            Step {stepIndex + 1} of {workspace.steps.length}
          </p>
          <p className="mt-1 text-[15px] text-black/55">{workspace.title}</p>
        </div>
        {workspace.image && (
          <img
            src={workspace.image}
            alt=""
            className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover"
          />
        )}
      </div>

      {copy.kicker && (
        <p className="mt-6 text-[15px] font-medium text-black/55">{copy.kicker}</p>
      )}
      <h1 className={`text-[28px] font-semibold leading-snug tracking-tight ${copy.kicker ? 'mt-2' : 'mt-6'}`}>
        {copy.lead}
      </h1>

      {shown.length > 0 ? (
        <div className="mt-6 flex flex-col gap-3">
          {shown.map((timer) => (
            <button
              key={timer.id}
              type="button"
              onClick={() => (timer.done ? onCancelTimer(timer.id) : onToggleTimer(timer.id))}
              className={`flex w-full items-end justify-between gap-4 rounded-2xl px-5 py-4 text-left transition active:scale-[0.99] ${timer.done ? 'timer-done bg-[#1d1d1f] text-white' : 'bg-[#007aff]/10'}`}
            >
              <span>
                <span className={`block text-[13px] font-medium ${timer.done ? 'text-white/70' : 'text-[#007aff]'}`}>
                  {timer.done ? 'Done' : timer.paused ? 'Fist up to resume' : 'Fist up to pause'}
                </span>
                <span className="mt-2 block text-[44px] font-semibold leading-none tabular-nums tracking-tight">{formatMs(timer.remaining)}</span>
              </span>
              <span className={`mb-1 text-[15px] font-medium ${timer.done ? 'text-white' : 'text-[#007aff]'}`}>
                {timer.done ? 'Clear' : timer.paused ? 'Resume' : 'Pause'}
              </span>
            </button>
          ))}
        </div>
      ) : step?.timerSec ? (
        <button
          type="button"
          onClick={onStartTimer}
          className="mt-6 flex w-full items-end justify-between gap-4 rounded-2xl bg-[#007aff]/10 px-5 py-4 text-left transition active:scale-[0.99]"
        >
          <span>
            <span className="block text-[13px] font-medium text-[#007aff]">Fist up to start</span>
            <span className="mt-2 block text-[40px] font-semibold leading-none tabular-nums tracking-tight">{formatClock(step.timerSec)}</span>
          </span>
          <span className="mb-1 text-[15px] font-medium text-[#007aff]">Start</span>
        </button>
      ) : null}

      <div className="mt-6 flex items-center justify-between">
        <StepArrow label="Previous step" onClick={onPrev} disabled={atStart}>
          <ForkLeft />
        </StepArrow>
        <StepArrow label="Next step" onClick={onNext} disabled={atEnd} primary>
          <SpoonRight />
        </StepArrow>
      </div>
    </article>
  )
}

export function IngredientList({ workspace }) {
  return (
    <section className="rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-black/[0.04] sm:p-8">
      <h2 className="text-[13px] font-medium tracking-wide text-black/45">{workspace.listLabel}</h2>
      <ul className="mt-2">
        {workspace.items.map((item) => (
          <li key={item.id} className="flex items-baseline justify-between gap-6 border-b border-black/[0.06] py-4 last:border-b-0">
            <span className="text-[17px] leading-snug">{item.label}</span>
            <span className="shrink-0 text-[15px] tabular-nums text-black/45">{item.amount}</span>
          </li>
        ))}
      </ul>
      {workspace.sourceUrl && (
        <a
          href={workspace.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex h-11 items-center text-[15px] font-medium text-[#007aff] underline decoration-[#007aff]/30 underline-offset-4"
        >
          Original page
        </a>
      )}
    </section>
  )
}
