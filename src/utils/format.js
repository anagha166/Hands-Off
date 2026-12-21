export function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(safe / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatMs(ms) {
  return formatClock(Math.ceil(Math.max(0, ms) / 1000))
}

export function speechDuration(ms) {
  const total = Math.max(0, Math.round(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const parts = []
  if (hours) parts.push(`${hours} hour${hours === 1 ? '' : 's'}`)
  if (minutes) parts.push(`${minutes} minute${minutes === 1 ? '' : 's'}`)
  if (seconds || parts.length === 0) parts.push(`${seconds} second${seconds === 1 ? '' : 's'}`)
  return parts.join(' and ')
}

export function speakableAmount(amount) {
  return String(amount)
    .replace(/N·m/g, 'newton meters')
    .replace(/°C/g, ' degrees celsius')
    .replace(/kΩ/g, ' kilo-ohms')
    .replace(/AWG/g, ' A W G')
    .replace(/\b(\d+(?:\.\d+)?)\s*g\b/g, '$1 grams')
    .replace(/\b(\d+(?:\.\d+)?)\s*ml\b/g, '$1 milliliters')
}
