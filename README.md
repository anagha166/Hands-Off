# Hands Off

Cooking gets messy. Navigate your recipes touch-free.

Hands Off started while making tiramisu and scrolling through the recipe on a Mac. Wet hands, a trackpad, and a long page of steps do not mix. The app keeps the current step, the timer, and the ingredients on screen so you can move through a recipe without touching the computer.

The default hand motions are a starting point. Point to scroll, make a fist and move it sideways to change steps, and move a fist up to start or pause the timer. If those motions do not fit your kitchen, record your own. The hand icon walks through scroll, next step, previous step, and the timer, and Hands Off remembers what you saved.

![Hands Off prototype showing the first tiramisu step](docs/hands-off-prototype.png)

## Run

```bash
npm install
npm run dev
```

Open the printed local URL in Chrome or Edge. Hand tracking starts when you choose **Camera on**.

Paste a recipe link and choose **Open**. Hands Off reads the ingredients, steps, and photo from that page. The field starts with the easy tiramisu recipe.

```bash
npm run check
npm run build
```

## Try it without a camera

- Arrow left / right change steps. Arrow up / down scroll.
- The fork goes to the previous step. The spoon goes to the next step.

## Camera and hand movements

1. Choose **Camera on** and allow the camera.
2. An open palm does nothing. Point with one finger to scroll a long step. Make a fist and move it sideways to change steps, or up to start the timer.
3. Choose **Set hand movements** and record your own scroll, next, previous, and timer motions. Each recording saves the hand shape and the direction you moved.

| Gesture | Default result |
| --- | --- |
| Open palm | Does nothing |
| Point with one finger and move up | Scrolls the page down |
| Fist moving right | Next step |
| Fist moving left | Previous step |
| Fist moving up | Starts the timer, then pauses it |

Those defaults stay in place until you save new motions. Sideways swipes are debounced so one motion does not change the step twice. If the room is too dark, the preview asks for more light. If camera permission is blocked, the preview explains how to allow it.

The current step stays on a card, with the timer in large type. A fist upward starts it, and the next fist upward pauses it. At zero it beeps. If a link cannot be read, paste the ingredients and steps.

## Layout

- `src/hooks/useHandTracking.js` — MediaPipe HandLandmarker, hand scroll, and step changes
- `src/utils/handMoves.js` — default motions and the ones you record
- `src/data/sampleWorkspaces.js` — sample recipe text used by the checks

Vision models download at runtime from the MediaPipe CDN and Google storage. The first camera start needs a network connection.

## Next steps

A browser extension, so Hands Off can open on top of the recipe page you already have open and move through it without a separate tab.
