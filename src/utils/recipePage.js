const DEFAULT_URL = 'https://tastesbetterfromscratch.com/easy-tiramisu/'

export { DEFAULT_URL }

function stripTags(value) {
  return String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function asList(value) {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function typeNames(node) {
  const type = node?.['@type']
  return (Array.isArray(type) ? type : [type]).map((entry) => String(entry || '').toLowerCase())
}

function findRecipe(node) {
  if (!node) return null
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findRecipe(item)
      if (found) return found
    }
    return null
  }
  if (typeof node !== 'object') return null
  if (typeNames(node).includes('recipe')) return node
  if (node['@graph']) return findRecipe(node['@graph'])
  return null
}

export function extractRecipeFromHtml(html) {
  const source = String(html || '')
  const scripts = source.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)
  for (const match of scripts) {
    try {
      const recipe = findRecipe(JSON.parse(match[1]))
      if (recipe) return recipe
    } catch {
      // The next script block may still be valid JSON-LD.
    }
  }
  return null
}

function absoluteUrl(value, pageUrl) {
  if (!value) return ''
  try {
    return new URL(value, pageUrl).href
  } catch {
    return ''
  }
}

function imageFrom(recipe, pageUrl) {
  const image = asList(recipe.image)[0]
  const raw = typeof image === 'string' ? image : image?.url || image?.contentUrl
  return absoluteUrl(raw, pageUrl)
}

function splitIngredient(raw) {
  const text = stripTags(raw)
  const match = text.match(/^((?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(?:\s*-\s*(?:\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?))?(?:\s+[A-Za-z]+)?)\s+(.+)$/)
  if (!match) return { label: text, amount: text }
  return {
    amount: match[1].trim(),
    label: match[2].replace(/^[,.\s]+/, '').trim() || text,
  }
}

function tidySentence(text) {
  return stripTags(text).replace(/([.!?])(?=[A-Za-z])/g, '$1 ')
}

function firstLine(text) {
  const clean = tidySentence(text)
  const sentence = clean.split(/(?<=[.!?])\s/)[0] || clean
  return sentence.length > 90 ? `${sentence.slice(0, 87).trim()}…` : sentence
}

function flattenSteps(instructions, into = []) {
  for (const item of asList(instructions)) {
    if (!item) continue
    if (typeof item === 'string') {
      const detail = tidySentence(item)
      if (detail) into.push({ title: firstLine(detail), detail })
      continue
    }
    if (item.itemListElement) {
      flattenSteps(item.itemListElement, into)
      continue
    }
    const detail = tidySentence(item.text || item.name || '')
    if (!detail) continue
    const named = stripTags(item.name || '')
    into.push({
      title: named && named !== detail ? firstLine(named) : firstLine(detail),
      detail,
    })
  }
  return into
}

function timerFrom(detail) {
  const hours = detail.match(/(\d+)(?:\s*-\s*\d+)?\s*hours?/i)
  if (hours) return { timerSec: Number(hours[1]) * 3600, timerLabel: 'Step timer' }
  const minutes = detail.match(/(\d+)(?:\s*-\s*\d+)?\s*minutes?/i)
  if (minutes && Number(minutes[1]) > 0) return { timerSec: Number(minutes[1]) * 60, timerLabel: 'Step timer' }
  return {}
}

function formatDuration(value) {
  const match = String(value || '').match(/P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?/i)
  if (!match) return ''
  const parts = []
  if (match[1]) parts.push(`${match[1]} day${match[1] === '1' ? '' : 's'}`)
  if (match[2]) parts.push(`${match[2]} hr`)
  if (match[3]) parts.push(`${match[3]} min`)
  return parts.join(' ')
}

function hostOf(pageUrl) {
  try {
    return new URL(pageUrl).hostname.replace(/^www\./, '')
  } catch {
    return 'the web'
  }
}

export function stepText(step) {
  const title = String(step?.title || '').trim()
  const detail = String(step?.detail || '').trim()
  const core = title.replace(/…$/, '').trim()
  if (detail && core && detail.toLowerCase().startsWith(core.toLowerCase())) {
    return { kicker: '', lead: detail }
  }
  if (title && detail && title.toLowerCase() !== detail.toLowerCase()) {
    return { kicker: title, lead: detail }
  }
  return { kicker: '', lead: detail || title }
}

export function workspaceFromPaste({ title, ingredients, steps }) {
  const ingredientLines = String(ingredients || '').split('\n').map((line) => line.trim()).filter(Boolean)
  const rawSteps = String(steps || '').trim()
  const blocks = rawSteps.split(/\n\s*\n/).map((block) => block.replace(/\s+/g, ' ').trim()).filter(Boolean)
  const stepLines = blocks.length > 1 ? blocks : rawSteps.split('\n').map((line) => line.trim()).filter(Boolean)
  if (!stepLines.length) throw new Error('Add at least one step.')
  const workspace = workspaceFromRecipe({
    name: String(title || '').trim() || 'Pasted recipe',
    recipeIngredient: ingredientLines,
    recipeInstructions: stepLines,
  }, 'https://example.com/pasted-recipe')
  return {
    ...workspace,
    id: `paste-${Date.now()}`,
    kicker: 'Pasted recipe',
    sourceUrl: '',
  }
}

export function workspaceFromRecipe(recipe, pageUrl) {
  const items = asList(recipe.recipeIngredient).map((line, index) => {
    const split = splitIngredient(line)
    return {
      id: `ing-${index}`,
      label: split.label,
      amount: split.amount,
      detail: stripTags(line),
    }
  })
  const steps = flattenSteps(recipe.recipeInstructions).map((step, index) => ({
    id: `step-${index}`,
    title: step.title || `Step ${index + 1}`,
    detail: step.detail,
    ...timerFrom(step.detail),
  }))
  if (!steps.length) {
    steps.push({
      id: 'step-0',
      title: 'Open the original page',
      detail: 'This page did not include step-by-step instructions.',
    })
  }
  const yieldText = stripTags(asList(recipe.recipeYield)[0])
  const timeText = formatDuration(recipe.totalTime || recipe.prepTime)
  const meta = [yieldText && `Serves ${yieldText.replace(/^serves\s+/i, '')}`, timeText].filter(Boolean).join(' · ')
  const summary = stripTags(recipe.description)
  return {
    id: 'page',
    name: 'Recipe',
    kicker: hostOf(pageUrl),
    title: stripTags(recipe.name) || 'Recipe',
    summary: summary && !summary.startsWith('Loaded from')
      ? summary
      : 'An open palm does nothing. Point to scroll, and make a fist to change steps.',
    safety: meta || `From ${hostOf(pageUrl)}.`,
    listLabel: 'Ingredients',
    diagramTitle: 'Recipe photo',
    diagramCaption: 'The photo from the recipe page.',
    image: imageFrom(recipe, pageUrl),
    sourceUrl: pageUrl,
    items: items.length ? items : [{ id: 'ing-0', label: 'See the original page', amount: '—', detail: '' }],
    steps,
    tutorial: {
      title: 'Step guide',
      frames: steps.slice(0, 6).map((step) => ({
        title: step.title,
        caption: step.detail,
      })),
    },
  }
}

function cleanMarkdown(value) {
  return String(value || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, ' $1 ')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .replace(/,\s*,/g, ', ')
    .replace(/\s+,/g, ',')
    .trim()
}

export function recipeFromReadable(markdown, pageUrl) {
  const source = String(markdown || '')
  const title = (source.match(/^Title:\s*(.+)$/m)?.[1] || 'Recipe')
    .split(/\s+[-|]\s+/)[0]
    .replace(/\s+recipe$/i, '')
    .trim()
  const images = [...source.matchAll(/!\[[^\]]*\]\((https?:[^)\s]+)\)/g)].map((match) => match[1])
  const image = images.find((url) => /\/uploads\/|wp-content|recipe/i.test(url)) || images[0] || ''
  const lines = source.split('\n').map((line) => line.trim()).filter(Boolean)
  const ingredients = []
  const steps = []
  let afterCard = false
  for (const line of lines) {
    if (line.includes('▢')) {
      afterCard = true
      const item = cleanMarkdown(line.replace(/^[\s*\-▢]+/, ''))
      if (item) ingredients.push(item)
      continue
    }
    if (!afterCard) continue
    if (/^(#{1,6}\s|\*\*|Calories:|Nutrition )/i.test(line)) break
    const bullet = line.replace(/^[\*\-]\s+/, '')
    const step = cleanMarkdown(bullet)
    if (step.length > 30) steps.push(step)
  }
  if (!ingredients.length && !steps.length) return null
  return {
    '@type': 'Recipe',
    name: title || 'Recipe',
    description: `Loaded from ${hostOf(pageUrl)}.`,
    image,
    recipeIngredient: ingredients,
    recipeInstructions: steps,
  }
}

export function assertPublicHttpUrl(value) {
  let parsed
  try {
    parsed = new URL(String(value || '').trim())
  } catch {
    throw new Error('Enter a full recipe link, including https://')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('The link has to start with http:// or https://')
  }
  const host = parsed.hostname.toLowerCase()
  const blocked = host === 'localhost'
    || host.endsWith('.local')
    || host === '0.0.0.0'
    || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)
  if (blocked) throw new Error('That link points at a private address.')
  return parsed.href
}
