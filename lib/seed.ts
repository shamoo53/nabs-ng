import { ADULT_SIZES, KID_SIZES, ONE_SIZE } from './constants'
import type { AuditEntry, Order, OrderItem, Product, Settings } from './types'

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prd_original_clog',
    name: 'Nabs Original Clog',
    slug: 'nabs-original-clog',
    category: 'Classic Clogs',
    price: 18500,
    colors: ['Rose Pink', 'Cloud White', 'Sky Blue', 'Charcoal'],
    sizes: ADULT_SIZES,
    images: ['/images/products/original-clog.png'],
    description:
      'Our best-selling clog and the reason Nabs_ng exists. Lightweight EVA foam, a pivoting heel strap and ventilation holes that keep your feet breathing on Lagos afternoons. True to size, roomy at the toe, and easy to rinse clean after a rainy walk from Yaba to the bus stop.',
    stock: 42,
    featured: true,
  },
  {
    id: 'prd_platform_clog',
    name: 'Nabs Platform Clog',
    slug: 'nabs-platform-clog',
    category: 'Classic Clogs',
    price: 24000,
    colors: ['Rose Pink', 'Lilac', 'Butter Yellow'],
    sizes: ['36', '37', '38', '39', '40', '41', '42'],
    images: ['/images/products/platform-clog.png'],
    description:
      'Same clog comfort, now with a 4cm platform sole that adds height without the wobble. The chunky base is moulded from a single piece of foam, so there is nothing to glue or peel. A favourite for owambe outfits and brunch photos.',
    stock: 26,
    featured: true,
  },
  {
    id: 'prd_everyday_clog',
    name: 'Everyday Clog',
    slug: 'nabs-everyday-clog',
    category: 'Classic Clogs',
    price: 19500,
    colors: ['Cloud White', 'Rose Pink', 'Mint Green'],
    sizes: ADULT_SIZES,
    images: ['/images/products/everyday-clog.png'],
    description:
      'The clog you reach for on a normal Tuesday. Cushioned footbed, grippy outsole and a clean finish that works with jeans, ankara or shorts. Comes with three removable charms so no two pairs look exactly alike.',
    stock: 34,
    featured: false,
  },
  {
    id: 'prd_pillow_slide',
    name: 'Pillow Slide',
    slug: 'nabs-pillow-slide',
    category: 'Slides',
    price: 12500,
    colors: ['Rose Pink', 'Peach', 'Cloud White'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
    images: ['/images/products/pillow-slide.png'],
    description:
      'A puffy strap over a footbed that feels like stepping on a pillow. Made for hostel corridors, spa days and quick runs to the corner shop. If you are between sizes, size down for a snug fit.',
    stock: 51,
    featured: true,
  },
  {
    id: 'prd_wave_slide',
    name: 'Wave Slide',
    slug: 'nabs-wave-slide',
    category: 'Slides',
    price: 14000,
    colors: ['Rose Pink', 'Sky Blue'],
    sizes: ADULT_SIZES,
    images: ['/images/products/wave-slide.png'],
    description:
      'A moulded wave pattern keeps your foot from sliding forward, while the contoured footbed supports your arch. One-piece construction means it survives sand, beach water and the back of your car.',
    stock: 38,
    featured: false,
  },
  {
    id: 'prd_sport_slide',
    name: 'Sport Slide',
    slug: 'nabs-sport-slide',
    category: 'Slides',
    price: 15500,
    colors: ['Charcoal', 'Rose Pink', 'Mint Green'],
    sizes: ['38', '39', '40', '41', '42', '43', '44', '45', '46'],
    images: ['/images/products/sport-slide.png'],
    description:
      'Built for people who take the stairs two at a time. A wider strap holds the foot steady, and the deeper tread handles wet tiles. Gym bag essential — and the charcoal colourway goes with everything.',
    stock: 9,
    featured: false,
  },
  {
    id: 'prd_double_strap_sandal',
    name: 'Double Strap Sandal',
    slug: 'nabs-double-strap-sandal',
    category: 'Sandals',
    price: 16500,
    colors: ['Rose Pink', 'Butter Yellow'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
    images: ['/images/products/double-strap-sandal.png'],
    description:
      'Two crossed foam straps with a soft ankle loop, so your sandals stay put from morning lectures to evening plans. The footbed is contoured to stop the burning-sole feeling after a long walk.',
    stock: 22,
    featured: false,
  },
  {
    id: 'prd_sunkissed_sandal',
    name: 'Sunkissed Sandal',
    slug: 'nabs-sunkissed-sandal',
    category: 'Sandals',
    price: 17500,
    colors: ['Rose Pink', 'Peach', 'Lilac'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43'],
    images: ['/images/products/sunkissed-sandal.png'],
    description:
      'Scalloped edges, a bow detail and a lighter-than-air sole. Designed for weddings, beach weekends and any day that ends in pictures. Pairs beautifully with the Sweet Six charm pack.',
    stock: 17,
    featured: false,
  },
  {
    id: 'prd_mini_clog',
    name: 'Mini Clog (Kids)',
    slug: 'nabs-mini-clog-kids',
    category: 'Kids',
    price: 11000,
    colors: ['Rose Pink', 'Sky Blue', 'Butter Yellow'],
    sizes: KID_SIZES,
    images: ['/images/products/mini-clog.png'],
    description:
      'A smaller, lighter version of our original clog with the same heel strap and grip. Easy for little hands to put on themselves, and easy for parents to rinse off. Sizes are EU kids sizing.',
    stock: 29,
    featured: true,
  },
  {
    id: 'prd_kiddies_garden_clog',
    name: 'Kiddies Garden Clog',
    slug: 'nabs-kiddies-garden-clog',
    category: 'Kids',
    price: 12000,
    colors: ['Rose Pink', 'Mint Green'],
    sizes: ['26', '28', '30', '32', '34'],
    images: ['/images/products/kiddies-garden-clog.png'],
    description:
      'Made for garden play, school runs and every puddle on the way home. A wide strap keeps the clog secure when they run, and the quick-dry foam means tomorrow\'s pair is never soggy.',
    stock: 24,
    featured: false,
  },
  {
    id: 'prd_sweet_six_charms',
    name: 'Sweet Six Charm Pack',
    slug: 'nabs-sweet-six-charm-pack',
    category: 'Jibbitz',
    price: 4500,
    colors: ['Multicolor'],
    sizes: ONE_SIZE,
    images: ['/images/products/sweet-six-charm-pack.png'],
    description:
      'Six charms in one pack: heart, star, flower, smiley, rainbow and strawberry. Each one pops into any Nabs clog hole and stays put. The quickest way to turn a plain pair into something people ask about.',
    stock: 80,
    featured: true,
  },
  {
    id: 'prd_single_charms',
    name: 'Single Charm',
    slug: 'nabs-single-charm',
    category: 'Jibbitz',
    price: 1800,
    colors: ['Multicolor'],
    sizes: ONE_SIZE,
    images: ['/images/products/single-charms.png'],
    description:
      'Pick your favourite from the singles tray: a butterfly, a golden crown or a pink bow. Waterproof soft PVC with a firm button back that fits all Nabs clogs. Buy one, or buy five and build a whole theme.',
    stock: 120,
    featured: false,
  },
]

export const DEFAULT_SETTINGS: Settings = {
  bank_name: 'PalmPay',
  account_number: '8123456789',
  account_name: 'Nabs_ng',
  whatsapp: '2348012345678',
  delivery_fee: 3500,
}

function minutesAgo(iso: string, mins: number) {
  return new Date(new Date(iso).getTime() + mins * 60000).toISOString()
}

function daysAgo(days: number, hour = 10, minute = 15) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

/** A readable placeholder transfer receipt used for the seeded demo orders. */
export function buildDemoReceipt(opts: {
  code: string
  amount: number
  date: string
  sender: string
  bank: string
}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="960" viewBox="0 0 720 960">
  <rect width="720" height="960" fill="#fff7fb"/>
  <rect x="40" y="40" width="640" height="880" rx="36" fill="#ffffff" stroke="#ffc9e1" stroke-width="6"/>
  <rect x="40" y="40" width="640" height="160" rx="36" fill="#ff4f9a"/>
  <text x="88" y="120" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffffff">${opts.bank}</text>
  <text x="88" y="164" font-family="Arial, sans-serif" font-size="22" fill="#ffe0ee">Transfer Receipt</text>
  <text x="88" y="270" font-family="Arial, sans-serif" font-size="22" fill="#8a6a7a">Amount</text>
  <text x="88" y="318" font-family="Arial, sans-serif" font-size="46" font-weight="700" fill="#2a1220">NGN ${opts.amount.toLocaleString('en-NG')}</text>
  <line x1="88" y1="360" x2="632" y2="360" stroke="#ffe0ee" stroke-width="4"/>
  <text x="88" y="420" font-family="Arial, sans-serif" font-size="22" fill="#8a6a7a">Sender</text>
  <text x="88" y="458" font-family="Arial, sans-serif" font-size="28" font-weight="600" fill="#2a1220">${opts.sender}</text>
  <text x="88" y="530" font-family="Arial, sans-serif" font-size="22" fill="#8a6a7a">Narration</text>
  <text x="88" y="568" font-family="Arial, sans-serif" font-size="28" font-weight="600" fill="#2a1220">${opts.code}</text>
  <text x="88" y="640" font-family="Arial, sans-serif" font-size="22" fill="#8a6a7a">Date</text>
  <text x="88" y="678" font-family="Arial, sans-serif" font-size="28" font-weight="600" fill="#2a1220">${new Date(opts.date).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</text>
  <rect x="88" y="740" width="240" height="64" rx="32" fill="#dcfce7"/>
  <text x="208" y="782" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#14743a">Successful</text>
  <text x="88" y="868" font-family="Arial, sans-serif" font-size="20" fill="#8a6a7a">Demo receipt image · Nabs_ng preview data</text>
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function item(
  orderId: string,
  productId: string,
  extra: { size: string; color: string; qty: number },
): OrderItem {
  const product = SEED_PRODUCTS.find((p) => p.id === productId)!
  return {
    id: `oi_${orderId}_${productId}_${extra.size}_${extra.color}`.replace(/\s+/g, '_'),
    order_id: orderId,
    product_id: product.id,
    name: product.name,
    slug: product.slug,
    image: product.images[0],
    price: product.price,
    size: extra.size,
    color: extra.color,
    qty: extra.qty,
  }
}

interface SeedOrderInput {
  code: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  days: number
  status: Order['status']
  items: { productId: string; size: string; color: string; qty: number }[]
  note?: string
  rejection_reason?: string
  confirmed_by?: string | null
  confirmed_at?: string | null
}

function makeOrder(input: SeedOrderInput, settings: Settings): Order {
  const planned = daysAgo(input.days, 9 + (input.code.charCodeAt(input.code.length - 1) % 9), 20)
  const latest = Date.now() - 25 * 60000
  // Seed orders are always in the past, even when first loaded early in the morning.
  const createdAt = new Date(planned).getTime() > latest ? new Date(latest).toISOString() : planned
  const orderId = `ord_${input.code.toLowerCase().replace('-', '_')}`
  const items = input.items.map((i) => item(orderId, i.productId, i))
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const total = subtotal + settings.delivery_fee
  const audit: AuditEntry[] = [
    { id: `${orderId}_a1`, at: createdAt, actor: input.name, action: 'placed' },
    {
      id: `${orderId}_a2`,
      at: minutesAgo(createdAt, 8),
      actor: input.name,
      action: 'receipt_uploaded',
      note: `Receipt uploaded (${input.code}.jpg)`,
    },
  ]
  if (input.status === 'paid') {
    audit.push({
      id: `${orderId}_a3`,
      at: input.confirmed_at ?? minutesAgo(createdAt, 45),
      actor: input.confirmed_by ?? 'Nabs Admin',
      action: 'approved',
      note: 'Money confirmed in the Nabs_ng bank account.',
    })
  }
  if (input.status === 'rejected') {
    audit.push({
      id: `${orderId}_a3`,
      at: minutesAgo(createdAt, 50),
      actor: input.confirmed_by ?? 'Nabs Admin',
      action: 'rejected',
      note: input.rejection_reason,
    })
  }
  return {
    id: orderId,
    order_code: input.code,
    customer_name: input.name,
    phone: input.phone,
    email: input.email,
    address: input.address,
    city: input.city,
    state: input.state,
    note: input.note ?? '',
    subtotal,
    delivery_fee: settings.delivery_fee,
    total,
    status: input.status,
    receipt_url: buildDemoReceipt({
      code: input.code,
      amount: input.status === 'rejected' ? total - 2000 : total,
      date: minutesAgo(createdAt, 6),
      sender: input.name,
      bank: 'PalmPay',
    }),
    receipt_name: `${input.code.toLowerCase()}-transfer-receipt.svg`,
    rejection_reason: input.rejection_reason ?? null,
    confirmed_by: input.confirmed_by ?? null,
    confirmed_at: input.confirmed_at ?? null,
    created_at: createdAt,
    user_id: null,
    items,
    audit,
  }
}

export function buildSeedOrders(settings: Settings = DEFAULT_SETTINGS): Order[] {
  return [
    makeOrder(
      {
        code: 'NAB-10231',
        name: 'Adaeze Okafor',
        email: 'ada.okafor@example.com',
        phone: '08031234567',
        address: '14B Adeola Odeku Street, Victoria Island',
        city: 'Lagos',
        state: 'Lagos',
        days: 6,
        status: 'paid',
        items: [
          { productId: 'prd_original_clog', size: '39', color: 'Rose Pink', qty: 1 },
          { productId: 'prd_sweet_six_charms', size: 'One size', color: 'Multicolor', qty: 1 },
        ],
        confirmed_by: 'Nabs Admin',
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10232',
        name: 'Tunde Bakare',
        email: 'tunde.bakare@example.com',
        phone: '08092345678',
        address: '27 Ogunlana Drive, Surulere',
        city: 'Lagos',
        state: 'Lagos',
        days: 4,
        status: 'paid',
        items: [{ productId: 'prd_platform_clog', size: '41', color: 'Lilac', qty: 1 }],
        confirmed_by: 'Nabs Admin',
        note: 'Please call when the dispatch rider is close to the gate.',
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10233',
        name: 'Chiamaka Eze',
        email: 'chiamaka.eze@example.com',
        phone: '08123456789',
        address: 'Plot 9 Wuse II, off Aminu Kano Crescent',
        city: 'Abuja',
        state: 'FCT - Abuja',
        days: 3,
        status: 'rejected',
        items: [{ productId: 'prd_sport_slide', size: '40', color: 'Rose Pink', qty: 1 }],
        rejection_reason:
          'The receipt shows NGN 13,500 but this order total is NGN 19,000. Please upload the receipt for the full transfer with NAB-10233 as narration.',
        confirmed_by: 'Nabs Admin',
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10234',
        name: 'Fatima Yusuf',
        email: 'fatima.yusuf@example.com',
        phone: '07056789012',
        address: '5 Niger Street, Nassarawa GRA',
        city: 'Kano',
        state: 'Kano',
        days: 1,
        status: 'pending',
        items: [
          { productId: 'prd_mini_clog', size: '30', color: 'Sky Blue', qty: 1 },
          { productId: 'prd_everyday_clog', size: '38', color: 'Cloud White', qty: 1 },
        ],
        note: 'It is a birthday gift — please do not include the price on the receipt inside.',
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10235',
        name: 'Emeka Nwosu',
        email: 'emeka.nwosu@example.com',
        phone: '08134567890',
        address: '12 Aba Road, opposite Garrison',
        city: 'Port Harcourt',
        state: 'Rivers',
        days: 0,
        status: 'pending',
        items: [
          { productId: 'prd_pillow_slide', size: '42', color: 'Peach', qty: 1 },
          { productId: 'prd_single_charms', size: 'One size', color: 'Multicolor', qty: 3 },
        ],
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10236',
        name: 'Blessing Adeyemi',
        email: 'blessing.adeyemi@example.com',
        phone: '09024681357',
        address: '3 Bodija Estate, opposite UI second gate',
        city: 'Ibadan',
        state: 'Oyo',
        days: 0,
        status: 'paid',
        items: [{ productId: 'prd_wave_slide', size: '38', color: 'Sky Blue', qty: 1 }],
        confirmed_by: 'Nabs Admin',
      },
      settings,
    ),
  ]
}
