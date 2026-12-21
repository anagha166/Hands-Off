import { formatMs } from '../utils/format'

export default function TimerStack({ timers, onToggle, onCancel }) {
  if (!timers.length) return null
  return (
    <div id="timers" className="mx-auto flex w-full max-w-xl flex-col gap-3 px-6 pt-6">
      {timers.map((timer) => (
        <button
          key={timer.id}
          type="button"
          onClick={() => (timer.done ? onCancel(timer.id) : onToggle(timer.id))}
          className={`rounded-[22px] px-5 py-4 text-left shadow-sm ring-1 ring-black/5 ${timer.done ? 'timer-done bg-[#1d1d1f] text-white' : 'bg-white'}`}
        >
          <span className={`block text-[13px] ${timer.done ? 'text-white/60' : 'text-black/45'}`}>{timer.done ? 'Done' : timer.paused ? 'Paused' : timer.label}</span>
          <span className="mt-1 block text-[40px] font-semibold leading-none tabular-nums tracking-tight">{formatMs(timer.remaining)}</span>
        </button>
      ))}
    </div>
  )
}
