import type { Category, OrderStatus } from './types'

export const CATEGORIES: Category[] = ['Classic Clogs', 'Slides', 'Sandals', 'Kids', 'Jibbitz']

export const CATEGORY_BLURBS: Record<Category, string> = {
  'Classic Clogs': 'The original hole-y crowd-pleasers. Strap back for garden runs, strap forward for everything else.',
  Slides: 'Slide in, glow out. Cushioned footbeds for market runs, campus walks and lazy Sundays.',
  Sandals: 'Double straps, soft soles and just enough pink to finish the look.',
  Kids: 'Tiny clogs built for nursery runs, puddles and serious playground business.',
  Jibbitz: 'Pop a charm in every hole. Mix, match and make your pair say you.',
}

export const COLLECTION_IMAGES: Record<Category, string> = {
  'Classic Clogs': '/images/products/original-clog.png',
  Slides: '/images/products/pillow-slide.png',
  Sandals: '/images/products/double-strap-sandal.png',
  Kids: '/images/products/mini-clog.png',
  Jibbitz: '/images/products/sweet-six-charm-pack.png',
}

export const ADULT_SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46']
export const KID_SIZES = ['24', '26', '28', '30', '32', '34']
export const COMBO_SIZES = ADULT_SIZES.concat(KID_SIZES)
export const ONE_SIZE = ['One size']

interface ColorSpec {
  hex: string
  /** Hue-shift applied to the pink base artwork so each swatch reads as its own colourway. */
  filter: string
}

/**
 * Rotations are measured from the pink artwork (hue ≈ 334°) so each swatch
 * lands on its real colourway instead of the nearest primary.
 */
export const COLOR_LIBRARY: Record<string, ColorSpec> = {
  'Rose Pink': { hex: '#ff4f9a', filter: 'none' },
  'Bubblegum': { hex: '#ff9ec7', filter: 'saturate(0.85) brightness(1.12)' },
  'Cloud White': { hex: '#f7f1f3', filter: 'grayscale(1) brightness(1.55) contrast(0.88)' },
  'Butter Yellow': { hex: '#ffd166', filter: 'hue-rotate(52deg) saturate(0.95) brightness(1.12)' },
  'Sky Blue': { hex: '#6ec6ff', filter: 'hue-rotate(215deg) saturate(0.85) brightness(1.08)' },
  'Mint Green': { hex: '#8fe3c0', filter: 'hue-rotate(172deg) saturate(0.62) brightness(1.08)' },
  'Lilac': { hex: '#c7a6ff', filter: 'hue-rotate(270deg) saturate(0.62) brightness(1.12)' },
  'Peach': { hex: '#ffb59e', filter: 'hue-rotate(26deg) saturate(0.75) brightness(1.08)' },
  'Charcoal': { hex: '#3a3236', filter: 'grayscale(1) brightness(0.5) contrast(1.1)' },
  'Multicolor': { hex: '#ff9ec7', filter: 'none' },
}

export const COLOR_CHOICES = Object.keys(COLOR_LIBRARY)

export function colorHex(name: string) {
  return COLOR_LIBRARY[name]?.hex ?? '#ff9ec7'
}

export function colorFilter(name: string) {
  return COLOR_LIBRARY[name]?.filter ?? 'none'
}

export const NIGERIAN_STATES = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT - Abuja',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
]

export const STATUS_META: Record<
  OrderStatus,
  { label: string; customerLabel: string; description: string }
> = {
  pending: { label: 'Pending', customerLabel: 'Awaiting confirmation', description: 'Receipt is with our team for review.' },
  paid: { label: 'Paid', customerLabel: 'Payment confirmed', description: 'Payment confirmed. Your order is being packed.' },
  rejected: { label: 'Rejected', customerLabel: 'Receipt rejected', description: 'We could not confirm this payment.' },
}

export const DEMO_ADMIN = {
  email: 'admin@nabs.ng',
  password: 'admin123',
  name: 'Nabs Admin',
}

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024
