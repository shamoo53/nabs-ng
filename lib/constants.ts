import type { Brand, Department, Gender, OrderStatus } from './types'

export const DEPARTMENTS: Department[] = ['clogs', 'bags', 'skechers', 'socks']

export const BRANDS: Brand[] = ['Crocs', 'Skechers']

export const GENDERS: Gender[] = ['women', 'men', 'unisex', 'kids']

export const GENDER_LABELS: Record<Gender, string> = {
  women: 'Women',
  men: 'Men',
  unisex: 'Unisex',
  kids: 'Kids',
}

export interface DepartmentMeta {
  label: string
  /** Headline noun for the hero carousel. */
  heroWord: string
  tagline: string
  blurb: string
  brand: Brand
  tileImage: string
  heroImage: string
  pattern: string
  badge: string
  /** Tailwind background + border for department headers. */
  banner: string
}

export const DEPARTMENT_META: Record<Department, DepartmentMeta> = {
  clogs: {
    label: 'Clogs',
    heroWord: 'Clogs',
    tagline: 'Hole-y, bouncy, iconic.',
    blurb:
      'Classic clogs, platforms, lined pairs, kids’ clogs, slides and sandals — with Jibbitz charms to make every hole yours.',
    brand: 'Crocs',
    tileImage: '/images/products/original-clog.png',
    heroImage: '/images/hero-clog.png',
    pattern: 'pattern-holes',
    badge: 'bg-pink-100 text-pink-700',
    banner: 'bg-pink-50 pattern-holes',
  },
  bags: {
    label: 'Bags',
    heroWord: 'Bags',
    tagline: 'Carry a little colour.',
    blurb:
      'Rubbery totes, crossbody bags, backpacks and mini bags in the same wipe-clean, fun finish as our clogs.',
    brand: 'Crocs',
    tileImage: '/images/products/tote-bag.png',
    heroImage: '/images/products/tote-bag.png',
    pattern: 'pattern-pouch',
    badge: 'bg-pink-50 text-pink-700',
    banner: 'bg-pink-50 pattern-pouch',
  },
  skechers: {
    label: 'Skechers',
    heroWord: 'Kicks',
    tagline: 'Kicks built to move.',
    blurb:
      'Sneakers, slip-ons, walking shoes, sandals and kids’ shoes with cushioned soles for long Naija days.',
    brand: 'Skechers',
    tileImage: '/images/products/skechers-runner.png',
    heroImage: '/images/products/skechers-runner.png',
    pattern: 'pattern-speed',
    badge: 'bg-pink-600 text-white',
    banner: 'bg-white pattern-speed',
  },
  socks: {
    label: 'Socks',
    heroWord: 'Socks',
    tagline: 'Soft from toe to cuff.',
    blurb:
      'Ankle, crew and cushioned socks, handy multipacks and Jibbitz-style charm socks that finish the fit.',
    brand: 'Crocs',
    tileImage: '/images/products/sock-crew.png',
    heroImage: '/images/products/sock-crew.png',
    pattern: 'pattern-stripes',
    badge: 'bg-white text-ink ring-2 ring-pink-200',
    banner: 'bg-pink-50 pattern-stripes',
  },
}

export const SUBCATEGORIES: Record<Department, string[]> = {
  clogs: [
    'Classic clogs',
    'Platform clogs',
    'Lined clogs',
    'Kids’ clogs',
    'Slides',
    'Sandals',
    'Jibbitz charms',
    'Bundles',
  ],
  bags: ['Tote bags', 'Crossbody bags', 'Backpacks', 'Mini bags', 'Bundles'],
  skechers: ['Sneakers', 'Slip-ons', 'Walking shoes', 'Sandals', 'Kids’ shoes'],
  socks: ['Ankle socks', 'Crew socks', 'Cushioned socks', 'Multipacks', 'Charm socks'],
}

export function isDepartment(value: string): value is Department {
  return (DEPARTMENTS as string[]).includes(value)
}

export const ADULT_SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46']
export const KID_SIZES = ['24', '26', '28', '30', '32', '34']
export const SOCK_SIZES = ['S', 'M', 'L']
export const ONE_SIZE = ['One size']
export const BAG_SIZES = ['One size', 'Small', 'Large']

export const SIZE_SETS: Record<Department, { label: string; sizes: string[] }[]> = {
  clogs: [
    { label: 'Adult EU 36–46', sizes: ADULT_SIZES },
    { label: 'Kids EU 24–34', sizes: KID_SIZES },
    { label: 'One size (charms & Jibbitz)', sizes: ONE_SIZE },
  ],
  bags: [{ label: 'One size, Small & Large', sizes: BAG_SIZES }],
  skechers: [
    { label: 'Adult EU 36–46', sizes: ADULT_SIZES },
    { label: 'Kids EU 24–34', sizes: KID_SIZES },
  ],
  socks: [
    { label: 'S / M / L', sizes: SOCK_SIZES },
    { label: 'One size', sizes: ONE_SIZE },
  ],
}

export interface FilterDef {
  key: string
  label: string
  options: string[]
}

export const DEPARTMENT_FILTERS: Record<Department, FilterDef[]> = {
  clogs: [
    {
      key: 'style',
      label: 'Style',
      options: ['Classic', 'Platform', 'Lined', 'Kids', 'Slides', 'Sandals', 'Charms'],
    },
    { key: 'heel', label: 'Heel height', options: ['Flat', 'Low 3cm', 'Platform 4cm', 'Platform 6cm'] },
  ],
  bags: [
    { key: 'capacity', label: 'Capacity', options: ['Mini', 'Small', 'Medium', 'Large'] },
    {
      key: 'strap',
      label: 'Strap type',
      options: ['Top handle', 'Shoulder', 'Crossbody', 'Adjustable', 'Backpack straps'],
    },
  ],
  skechers: [
    { key: 'width', label: 'Width', options: ['Standard', 'Wide'] },
    { key: 'sole', label: 'Sole type', options: ['Memory foam', 'Air cushion', 'Trail grip', 'EVA'] },
  ],
  socks: [
    { key: 'cushioning', label: 'Cushioning', options: ['Light', 'Medium', 'Maximum'] },
    { key: 'length', label: 'Length', options: ['No-show', 'Ankle', 'Crew'] },
  ],
}

export const FOOTWEAR_SIZE_GUIDE = [
  { eu: '36', uk: '3', us: '4', cm: '22.5' },
  { eu: '37', uk: '4', us: '5', cm: '23.5' },
  { eu: '38', uk: '5', us: '6', cm: '24' },
  { eu: '39', uk: '6', us: '6.5', cm: '24.5' },
  { eu: '40', uk: '6.5', us: '7', cm: '25' },
  { eu: '41', uk: '7.5', us: '8', cm: '26' },
  { eu: '42', uk: '8', us: '8.5', cm: '26.5' },
  { eu: '43', uk: '9', us: '9.5', cm: '27.5' },
  { eu: '44', uk: '9.5', us: '10', cm: '28' },
  { eu: '45', uk: '10.5', us: '11', cm: '29' },
  { eu: '46', uk: '11', us: '11.5', cm: '29.5' },
]

export const KIDS_SIZE_GUIDE = [
  { eu: '24', uk: '7', us: '8', cm: '14.5' },
  { eu: '26', uk: '8.5', us: '9.5', cm: '15.5' },
  { eu: '28', uk: '10', us: '10.5', cm: '16.5' },
  { eu: '30', uk: '11', us: '11.5', cm: '17.5' },
  { eu: '32', uk: '12.5', us: '13', cm: '18.5' },
  { eu: '34', uk: '1.5', us: '2', cm: '19.5' },
]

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
  Bubblegum: { hex: '#ff9ec7', filter: 'saturate(0.85) brightness(1.12)' },
  'Cloud White': { hex: '#f7f1f3', filter: 'grayscale(1) brightness(1.55) contrast(0.88)' },
  'Butter Yellow': { hex: '#ffd166', filter: 'hue-rotate(52deg) saturate(0.95) brightness(1.12)' },
  'Sky Blue': { hex: '#6ec6ff', filter: 'hue-rotate(215deg) saturate(0.85) brightness(1.08)' },
  'Mint Green': { hex: '#8fe3c0', filter: 'hue-rotate(172deg) saturate(0.62) brightness(1.08)' },
  Lilac: { hex: '#c7a6ff', filter: 'hue-rotate(270deg) saturate(0.62) brightness(1.12)' },
  Peach: { hex: '#ffb59e', filter: 'hue-rotate(26deg) saturate(0.75) brightness(1.08)' },
  Charcoal: { hex: '#3a3236', filter: 'grayscale(1) brightness(0.5) contrast(1.1)' },
  Multicolor: { hex: '#ff9ec7', filter: 'none' },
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

export const LOW_STOCK_THRESHOLD = 3
