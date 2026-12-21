function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

const ICONS = {
  camera: 'M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zm8 9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  hand: 'M8 11V7.2a1.3 1.3 0 0 1 2.6 0V11M10.6 10.2V6.2a1.3 1.3 0 0 1 2.6 0V12M13.2 11.2V8a1.3 1.3 0 0 1 2.6 0v5.2c0 2.6-1.8 4.6-4.4 4.6h-.8c-2.8 0-4.6-2-4.6-4.6V9.4a1.3 1.3 0 0 1 2.6 0',
  help: 'M12 18h.01M9.5 9a2.5 2.5 0 1 1 3.2 2.4c-.8.3-1.2.9-1.2 1.6V14',
}

function IconButton({ label, onClick, active, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`group relative grid h-11 w-11 place-items-center rounded-full transition active:scale-95 ${active ? 'bg-[#1d1d1f] text-white' : 'bg-white text-[#1d1d1f] shadow-sm ring-1 ring-black/[0.06] hover:bg-black/[0.03]'}`}
    >
      {children}
      <span className="pointer-events-none absolute top-full left-1/2 z-30 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1d1d1f] px-2.5 py-1 text-[12px] font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {label}
      </span>
    </button>
  )
}

export default function StatusHud({
  cameraStatus,
  onCamera,
  onHandSetup,
  helpOpen,
  onHelp,
  modelNote,
  lowLight,
  pageUrl,
  onPageUrl,
  onOpenPage,
  pageStatus,
  pageError,
}) {
  const cameraLabel = cameraStatus === 'live' ? 'Turn camera off' : cameraStatus === 'requesting' ? 'Starting camera' : 'Turn camera on'
  return (
    <header>
      <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-3 px-6 py-3">
        <p className="text-[15px] font-semibold tracking-tight">Hands Off</p>
        <form className="flex min-w-[220px] flex-1 items-center gap-2" onSubmit={onOpenPage}>
          <label className="sr-only" htmlFor="recipe-url">Recipe link</label>
          <input
            id="recipe-url"
            value={pageUrl}
            onChange={(event) => onPageUrl(event.target.value)}
            placeholder="Paste a recipe link"
            inputMode="url"
            className="h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-[15px] text-[#1d1d1f] shadow-sm ring-1 ring-black/[0.06] placeholder:text-black/35"
          />
          <button
            type="submit"
            className="h-11 rounded-full bg-[#007aff] px-5 text-[15px] font-medium text-white transition active:scale-[0.98]"
          >
            {pageStatus === 'loading' ? 'Opening' : 'Open'}
          </button>
        </form>
        <div className="relative z-30 ml-auto flex items-center gap-2">
          <IconButton label={cameraLabel} onClick={onCamera} active={cameraStatus === 'live'}>
            <Icon d={ICONS.camera} />
          </IconButton>
          <IconButton label="Set hand movements" onClick={onHandSetup}>
            <Icon d={ICONS.hand} />
          </IconButton>
          <IconButton label={helpOpen ? 'Hide gesture guide' : 'Gesture guide'} onClick={onHelp} active={helpOpen}>
            <Icon d={ICONS.help} />
          </IconButton>
        </div>
      </div>
      {helpOpen && (
        <p className="mx-auto max-w-2xl px-6 pb-4 text-[15px] leading-relaxed text-black/70">
          An open palm does nothing. Point with one finger to scroll a long step. Make a fist and move it sideways to change steps. Fist up once starts the timer, and fist up again pauses it. A short swipe says “Swipe farther.”
        </p>
      )}
      {(modelNote || pageError || lowLight || cameraStatus === 'denied') && (
        <p className="mx-auto mb-3 max-w-2xl rounded-2xl bg-[#fff4e5] px-4 py-3 text-[15px] leading-snug text-[#1d1d1f]">
          {cameraStatus === 'denied' ? 'Camera permission is blocked. Allow it in the browser bar to use hand movements. ' : ''}
          {lowLight ? 'Low light. Face a lamp so tracking stays steady. ' : ''}
          {modelNote ? `${modelNote} ` : ''}
          {pageError || ''}
        </p>
      )}
    </header>
  )
}
