import { MAX_RECEIPT_BYTES } from './constants'

export interface PreparedReceipt {
  url: string
  name: string
  size: number
  kind: 'image' | 'pdf'
}

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
const PDF_TYPES = ['application/pdf']

/** PDFs cannot be compressed in the browser, and demo storage is small. */
const MAX_PDF_BYTES = 1.5 * 1024 * 1024
const MAX_IMAGE_DIMENSION = 1400

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('We could not read that file. Please try again.'))
    reader.readAsDataURL(file)
  })
}

async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not process this image. Try a JPG or PNG.')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close?.()
  return canvas.toDataURL('image/jpeg', 0.82)
}

export async function prepareReceipt(file: File): Promise<PreparedReceipt> {
  const type = file.type.toLowerCase()
  const isImage = IMAGE_TYPES.includes(type)
  const isPdf = PDF_TYPES.includes(type)

  if (!isImage && !isPdf) {
    throw new Error('Upload a receipt image (JPG, PNG, WEBP or GIF) or a PDF.')
  }
  if (file.size === 0) {
    throw new Error('That file is empty. Choose the receipt your bank sent you.')
  }
  if (file.size > MAX_RECEIPT_BYTES) {
    throw new Error('That file is larger than 5 MB. Please upload a smaller receipt.')
  }

  if (isPdf) {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error(
        'PDFs over 1.5 MB cannot be saved in this demo preview. Upload a screenshot or a smaller PDF.',
      )
    }
    const url = await readAsDataUrl(file)
    return { url, name: file.name || 'receipt.pdf', size: file.size, kind: 'pdf' }
  }

  try {
    const url = await compressImage(file)
    return { url, name: file.name || 'receipt.jpg', size: file.size, kind: 'image' }
  } catch {
    const url = await readAsDataUrl(file)
    return { url, name: file.name || 'receipt.jpg', size: file.size, kind: 'image' }
  }
}

export function isPdfReceipt(receipt: { url: string; name?: string }) {
  return receipt.url.startsWith('data:application/pdf') || /\.pdf$/i.test(receipt.name ?? '')
}
