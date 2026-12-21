import { FilesetResolver } from '@mediapipe/tasks-vision'

export const VISION_VERSION = '0.10.35'

const WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`

export const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let filesetPromise = null

export function loadVisionFileset() {
  if (!filesetPromise) {
    filesetPromise = FilesetResolver.forVisionTasks(WASM_URL)
  }
  return filesetPromise
}

export async function createLandmarker(Factory, modelAssetPath, extraOptions) {
  const fileset = await loadVisionFileset()
  const build = (delegate) =>
    Factory.createFromOptions(fileset, {
      baseOptions: { modelAssetPath, delegate },
      runningMode: 'VIDEO',
      ...extraOptions,
    })
  try {
    return await build('GPU')
  } catch {
    return build('CPU')
  }
}
