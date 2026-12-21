import { speechDuration, speakableAmount } from './format.js'

const WAKE_PATTERN = /(?:hey\s+pilot|hey\s+hands\s*off|ok\s+pilot)\s*,?\s*/gi

export function extractCommand(transcript) {
  const text = String(transcript || '').trim()
  let match = null
  let last = null
  const pattern = new RegExp(WAKE_PATTERN)
  while ((match = pattern.exec(text))) last = match
  if (!last) return { woke: false, command: text }
  return {
    woke: true,
    command: text.slice(last.index + last[0].length).trim(),
  }
}

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseDurationMs(text) {
  const source = normalize(text)
  const pattern = /(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?|seconds?|secs?)/g
  let total = 0
  let found = false
  let match
  while ((match = pattern.exec(source))) {
    found = true
    const value = Number(match[1])
    const unit = match[2]
    if (unit.startsWith('h')) total += value * 3600000
    else if (unit.startsWith('m')) total += value * 60000
    else total += value * 1000
  }
  if (!found) {
    if (/\bhalf an hour\b/.test(source)) return 30 * 60000
    if (/\ban hour\b/.test(source)) return 3600000
    if (/\ba minute\b/.test(source)) return 60000
  }
  if (!found || !Number.isFinite(total) || total <= 0) return null
  return Math.min(total, 24 * 3600000)
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function lookupItem(query, items) {
  let best = null
  for (const item of items) {
    for (const alias of item.aliases) {
      const needle = alias.toLowerCase()
      const pattern = new RegExp(`\\b${escapeRegExp(needle)}\\b`)
      if (!pattern.test(query)) continue
      const score = needle.length + (item.primary ? 0.5 : 0)
      if (!best || score > best.score) best = { item, score }
    }
  }
  return best?.item ?? null
}

function say(banner, speech, extra = {}) {
  return { type: 'say', banner, speech, ...extra }
}

export function interpret(utterance, workspace, stepIndex) {
  const query = normalize(extractCommand(utterance).command || utterance)
  const steps = workspace?.steps ?? []
  const items = workspace?.items ?? []
  const index = Math.min(Math.max(stepIndex, 0), Math.max(steps.length - 1, 0))
  const step = steps[index]

  if (!query) {
    return say('Listening…', 'I am listening.')
  }

  if (/\b(cancel|clear|dismiss) all timers\b/.test(query)) {
    return { type: 'timer-control', control: 'cancel-all' }
  }

  if (/\b(cancel|stop|dismiss)\b/.test(query) && /\btimer\b/.test(query)) {
    return { type: 'timer-control', control: 'cancel' }
  }

  if (/\bpause\b/.test(query) && /\btimer\b/.test(query)) {
    return { type: 'timer-control', control: 'pause' }
  }

  if (/\b(resume|continue)\b/.test(query) && /\btimer\b/.test(query)) {
    return { type: 'timer-control', control: 'resume' }
  }

  if (/\b(start|run)\b/.test(query) && /\bstep timer\b/.test(query)) {
    if (!step?.timerSec) {
      return say('This step has no timer.', 'This step has no timer. Set one by saying, set a timer for 5 minutes.')
    }
    const ms = step.timerSec * 1000
    return {
      type: 'timer',
      ms,
      label: step.timerLabel || step.title,
      banner: `${step.timerLabel || step.title} · ${speechDuration(ms)}`,
      speech: `Step timer started for ${speechDuration(ms)}. ${step.timerLabel || step.title}.`,
    }
  }

  const duration = parseDurationMs(query)
  if (duration && /\btimer\b/.test(query)) {
    return {
      type: 'timer',
      ms: duration,
      label: 'Timer',
      banner: `Timer · ${speechDuration(duration)}`,
      speech: `Timer set for ${speechDuration(duration)}.`,
    }
  }

  if (/\bscroll (down|up)\b/.test(query)) {
    const direction = query.includes('down') ? 'down' : 'up'
    return { type: 'scroll', direction }
  }

  const numbered = query.match(/\b(?:go to |open )?step (\d+)\b/)
  if (numbered) {
    const nextIndex = Math.min(steps.length, Math.max(1, Number(numbered[1]))) - 1
    const target = steps[nextIndex]
    if (!target) return say('That step is not in this guide.', 'That step is not in this guide.')
    return {
      type: 'navigate',
      nextIndex,
      banner: `Step ${nextIndex + 1}: ${target.title}`,
      speech: `Step ${nextIndex + 1}. ${target.title}. ${target.detail}`,
    }
  }

  if (/\b(next step|go next|next)\b/.test(query)) {
    if (index >= steps.length - 1) {
      return say('Already on the last step.', 'You are already on the last step.')
    }
    const target = steps[index + 1]
    return {
      type: 'navigate',
      nextIndex: index + 1,
      banner: `Step ${index + 2}: ${target.title}`,
      speech: `Step ${index + 2}. ${target.title}. ${target.detail}`,
    }
  }

  if (/\b(final step|last step)\b/.test(query)) {
    const nextIndex = steps.length - 1
    const target = steps[nextIndex]
    if (!target) return say('No steps are loaded.', 'No steps are loaded.')
    return {
      type: 'navigate',
      nextIndex,
      banner: `Step ${nextIndex + 1}: ${target.title}`,
      speech: `Last step. ${target.title}. ${target.detail}`,
    }
  }

  if (/\b(previous step|prev step|go back|previous|back)\b/.test(query)) {
    if (index <= 0) return say('Already on the first step.', 'You are already on the first step.')
    const target = steps[index - 1]
    return {
      type: 'navigate',
      nextIndex: index - 1,
      banner: `Step ${index}: ${target.title}`,
      speech: `Step ${index}. ${target.title}. ${target.detail}`,
    }
  }

  if (/\b(repeat|read)( the)?( current)? step\b/.test(query) || query === 'repeat' || query === 'read step') {
    if (!step) return say('No step is loaded.', 'No step is loaded.')
    return say(`Step ${index + 1}: ${step.title}`, `Step ${index + 1}. ${step.title}. ${step.detail}`)
  }

  if (/\b(list|read)( the)? (ingredients|specs|specifications|parts)\b/.test(query)) {
    const speech = items.map((item) => `${item.label}, ${speakableAmount(item.amount)}`).join('. ')
    return say(`Reading ${workspace.listLabel.toLowerCase()}.`, speech)
  }

  if (/\b(play|pause|resume)( the)? (video|tutorial)\b/.test(query) || query === 'play' || query === 'pause') {
    return { type: 'play-control', control: 'toggle' }
  }

  const item = lookupItem(query, items)
  if (item) {
    const banner = `${item.label}: ${item.amount}`
    const speech = `${item.label} is ${speakableAmount(item.amount)}. ${item.detail}`
    return say(banner, speech, { itemId: item.id })
  }

  return {
    type: 'unknown',
    query,
    banner: 'Try a step, a timer, or a spec from this sheet.',
    speech: `I can answer from the ${workspace.name.toLowerCase()} sheet. Try asking how much sugar, what the torque spec is, or set a timer for 5 minutes.`,
  }
}
