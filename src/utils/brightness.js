export function sampleBrightness(video, canvas) {
  if (!video || video.readyState < 2 || !video.videoWidth) return null
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  const width = 40
  const height = 30
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  context.drawImage(video, 0, 0, width, height)
  const { data } = context.getImageData(0, 0, width, height)
  let sum = 0
  const pixels = data.length / 4
  for (let i = 0; i < data.length; i += 4) {
    sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
  }
  return sum / pixels
}
