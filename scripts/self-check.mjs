import assert from 'node:assert/strict'
import { workspaces } from '../src/data/sampleWorkspaces.js'
import { createGestureTracker } from '../src/utils/gestures.js'
import { interpret, parseDurationMs } from '../src/utils/queryParser.js'
import { extractRecipeFromHtml, recipeFromReadable, stepText, workspaceFromPaste, workspaceFromRecipe } from '../src/utils/recipePage.js'

function check(name, condition) {
  assert.ok(condition, name)
  console.log(`ok ${name}`)
}

const kitchen = workspaces.kitchen
const shop = workspaces.workshop

const sugar = interpret('How much sugar?', kitchen, 0)
check('sugar amount', sugar.banner.includes('100 g'))
check('sugar speech', sugar.speech.toLowerCase().includes('grams'))

const mascarpone = interpret('how much mascarpone', kitchen, 0)
check('mascarpone', mascarpone.banner.includes('500 g'))

const torque = interpret("What's the torque spec?", shop, 0)
check('primary torque', torque.banner.includes('4.0'))

const m3 = interpret('what is the m3 torque', shop, 0)
check('m3 torque', m3.banner.includes('1.1'))

const resistor = interpret('what resistor do I need', shop, 0)
check('resistor', resistor.banner.includes('10 kΩ'))

check('five minutes', parseDurationMs('set a timer for 5 minutes') === 300000)
check('minute and seconds', parseDurationMs('1 minute 30 seconds') === 90000)

const timer = interpret('Set a timer for 5 minutes', kitchen, 0)
check('timer action', timer.type === 'timer' && timer.ms === 300000)

const stepTimer = interpret('start step timer', kitchen, 0)
check('step timer', stepTimer.type === 'timer' && stepTimer.ms === 600000)

const next = interpret('next step', kitchen, 0)
check('next step', next.type === 'navigate' && next.nextIndex === 1)

const end = interpret('next step', kitchen, kitchen.steps.length - 1)
check('last step stays', end.type === 'say')

const recipeHtml = `<script type="application/ld+json">{"@type":"Recipe","name":"Sample cake","recipeIngredient":["1 cup flour"],"recipeInstructions":[{"@type":"HowToStep","text":"Bake for 20 minutes."}]}</script>`
const parsed = workspaceFromRecipe(extractRecipeFromHtml(recipeHtml), 'https://example.com/cake')
check('recipe title', parsed.title === 'Sample cake')
check('recipe amount', parsed.items[0].amount === '1 cup' && parsed.items[0].label === 'flour')
check('recipe timer', parsed.steps[0].timerSec === 1200)

const readable = recipeFromReadable(`Title: Sunday stew
![Image 1: Stew](https://example.com/uploads/stew.jpg)
* ▢ 2 cups broth
* ▢ 1 onion
* Simmer the broth and onion for 30 minutes until the onion is soft.
**Notes:** Keep the lid on.
`, 'https://example.com/stew')
const fromReadable = workspaceFromRecipe(readable, 'https://example.com/stew')
check('readable title', fromReadable.title === 'Sunday stew')
check('readable ingredient', fromReadable.items[0].label === 'broth')
check('readable step timer', fromReadable.steps[0].timerSec === 1800)
check('readable photo', fromReadable.image.includes('stew.jpg'))

function blankHand() {
  return Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.6 }))
}

function openHand(dx = 0, dy = 0) {
  const hand = blankHand()
  const shift = (index, x, y) => {
    hand[index] = { x: x + dx, y: y + dy }
  }
  shift(0, 0.55, 0.75)
  shift(5, 0.48, 0.5)
  shift(8, 0.46, 0.24)
  shift(9, 0.55, 0.46)
  shift(12, 0.55, 0.18)
  shift(13, 0.62, 0.5)
  shift(16, 0.66, 0.26)
  shift(17, 0.7, 0.54)
  shift(20, 0.76, 0.32)
  shift(4, 0.32, 0.5)
  return hand
}

function fistHand() {
  const hand = blankHand()
  hand[0] = { x: 0.5, y: 0.8 }
  ;[5, 9, 13, 17].forEach((index, offset) => {
    hand[index] = { x: 0.42 + offset * 0.05, y: 0.5 }
  })
  ;[4, 8, 12, 16, 20].forEach((index, offset) => {
    hand[index] = { x: 0.48 + offset * 0.01, y: 0.7 }
  })
  return hand
}

const tracker = createGestureTracker()
const open = tracker.update(openHand(), 0)
check('open palm', open.pose === 'open')

const resting = createGestureTracker()
let restingEvents = 0
for (let i = 0; i < 6; i += 1) {
  restingEvents += resting.update(openHand(-0.05 * i, -0.05 * i), 800 + i * 30).events.length
}
check('open palm causes nothing', restingEvents === 0)

function shiftHand(hand, dx, dy) {
  return hand.map((point) => ({ x: point.x + dx, y: point.y + dy }))
}

function pointingHand(dx = 0, dy = 0) {
  const hand = shiftHand(fistHand(), dx, dy)
  const wrist = hand[0]
  hand[5] = { x: wrist.x, y: wrist.y - 0.18 }
  hand[8] = { x: wrist.x, y: wrist.y - 0.42 }
  return hand
}

const swiper = createGestureTracker()
let swipe = null
for (let i = 0; i < 6; i += 1) {
  const sample = swiper.update(shiftHand(fistHand(), -0.04 * i, 0), 1000 + i * 30)
  swipe = sample.events.find((event) => event.type === 'step') || swipe
}
check('a sideways fist goes to the next step', swipe && swipe.type === 'step' && swipe.direction === 'next')

const scroller = createGestureTracker()
let scrolled = 0
let pointedStep = false
for (let i = 0; i < 6; i += 1) {
  const sample = scroller.update(pointingHand(0, -0.04 * i), 3000 + i * 33)
  const move = sample.events.find((event) => event.type === 'scroll')
  if (move) scrolled += move.delta
  if (sample.events.some((event) => event.type === 'step')) pointedStep = true
}
check('pointing upward scrolls the page', scrolled > 80)
check('pointing does not change steps', !pointedStep)

const timerTracker = createGestureTracker()
let timerEvent = null
let timerStepped = false
for (let i = 0; i < 6; i += 1) {
  const sample = timerTracker.update(shiftHand(fistHand(), 0, -0.04 * i), 5000 + i * 30)
  timerEvent = sample.events.find((event) => event.type === 'timer') || timerEvent
  if (sample.events.some((event) => event.type === 'step')) timerStepped = true
}
check('a fist upward starts the timer', timerEvent?.type === 'timer')
check('a fist upward does not change steps', !timerStepped)

const shortSwipe = createGestureTracker()
let hinted = false
let shortStepped = false
for (let i = 0; i < 10; i += 1) {
  const sample = shortSwipe.update(shiftHand(fistHand(), -0.008 * i, 0), 8000 + i * 40)
  if (sample.events.some((event) => event.type === 'hint')) hinted = true
  if (sample.events.some((event) => event.type === 'step')) shortStepped = true
}
check('a short swipe asks for more', hinted && !shortStepped)

const repeated = stepText({ title: 'Whip the cream.', detail: 'Whip the cream. Then fold it in.' })
check('drops a repeated opening', repeated.kicker === '' && repeated.lead.startsWith('Whip the cream.'))
const named = stepText({ title: 'Chill', detail: 'Cover and refrigerate for 3 hours.' })
check('keeps a distinct step title', named.kicker === 'Chill' && named.lead.includes('refrigerate'))

const pasted = workspaceFromPaste({
  title: 'Bowl',
  ingredients: '1 cup cream',
  steps: 'Whip for 2 minutes.\nChill the bowl.',
})
check('pasted recipe', pasted.kicker === 'Pasted recipe' && pasted.steps.length === 2 && pasted.steps[0].timerSec === 120)

console.log('self-check passed')
