export async function maybeAskModel(payload) {
  if (typeof window === 'undefined' || typeof window.handsOffAsk !== 'function') return null
  try {
    const result = await window.handsOffAsk(payload)
    if (typeof result !== 'string') return null
    const text = result.trim()
    return text || null
  } catch {
    return null
  }
}
