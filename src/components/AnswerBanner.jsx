export default function AnswerBanner({ text, onDismiss }) {
  return (
    <div id="answer-banner" role="status" aria-live="polite">
      <div className="flex items-start gap-4 rounded-[28px] bg-white px-6 py-5 shadow-sm ring-1 ring-black/[0.04]">
        <p className="flex-1 text-[17px] leading-snug">{text}</p>
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex h-11 items-center rounded-full px-4 text-[15px] font-medium text-[#007aff]"
        >
          Close
        </button>
      </div>
    </div>
  )
}
