let audioContext = null

function context() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioContext) audioContext = new Ctx()
  if (audioContext.state === 'suspended') audioContext.resume()
  return audioContext
}

export function unlockAudio() {
  context()
}

function tone(start, frequency, duration, gainValue = 0.08) {
  const ctx = context()
  if (!ctx) return
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  oscillator.connect(gain)
  gain.connect(ctx.destination)
  const t = ctx.currentTime + start
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(gainValue, t + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  oscillator.start(t)
  oscillator.stop(t + duration + 0.02)
}

export function playTick() {
  tone(0, 740, 0.07, 0.04)
}

export function playAlarm() {
  tone(0, 660, 0.16, 0.12)
  tone(0.24, 660, 0.16, 0.12)
  tone(0.48, 880, 0.28, 0.14)
}
