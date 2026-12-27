const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_DIMENSION = 1200

/** Downscale an uploaded product photo before it is saved to the demo catalog. */
export async function prepareProductImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WEBP) can be uploaded.')
  }
  if (file.size === 0) {
    throw new Error('That image file is empty.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Each image must be 5 MB or smaller.')
  }

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.fillStyle = '#fff0f6'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    return canvas.toDataURL('image/jpeg', 0.82)
  } catch {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('We could not read that image. Try another file.'))
      reader.readAsDataURL(file)
    })
  }
}
