import { buildVariants, variantId } from './catalog'
import { ADULT_SIZES, KID_SIZES, ONE_SIZE, SOCK_SIZES } from './constants'
import { slugify } from './format'
import type {
  AuditEntry,
  Brand,
  BundleItem,
  Department,
  Gender,
  Order,
  OrderItem,
  Product,
  ProductAttributes,
  Settings,
} from './types'

const DAY = 86400000

/**
 * Start of today (UTC). Deriving seed timestamps from a day-aligned base keeps
 * them identical on the server and the client, so the product sort order used
 * during hydration matches the server-rendered HTML instead of shifting.
 */
const SEED_NOW = Math.floor(Date.now() / DAY) * DAY

interface SeedProductInput {
  id: string
  name: string
  slug?: string
  department: Department
  subcategory: string
  brand?: Brand
  gender: Gender
  price: number
  compareAt?: number
  colors: string[]
  sizes: string[]
  images: string[]
  description: string
  /** Total stock, spread across every colour × size variant. */
  stock: number
  /** Variants to force to zero so out-of-stock sizes are demonstrable. */
  empty?: string[]
  featured?: boolean
  attributes?: ProductAttributes
  daysAgo: number
  isBundle?: boolean
  bundleItems?: BundleItem[]
}

function seedProduct(input: SeedProductInput): Product {
  const isBundle = Boolean(input.isBundle)
  const variants = isBundle
    ? [
        {
          id: variantId('Multicolor', 'One size'),
          color: 'Multicolor',
          size: 'One size',
          stock: input.stock,
        },
      ]
    : buildVariants(input.colors, input.sizes, input.stock, input.empty)

  return {
    id: input.id,
    name: input.name,
    slug: input.slug ?? slugify(input.name),
    department: input.department,
    subcategory: input.subcategory,
    brand: input.brand ?? (input.department === 'skechers' ? 'Skechers' : 'Crocs'),
    gender: input.gender,
    price: input.price,
    compare_at_price: input.compareAt ?? null,
    colors: isBundle ? ['Multicolor'] : input.colors,
    sizes: isBundle ? ['One size'] : input.sizes,
    variants,
    images: input.images,
    description: input.description,
    featured: Boolean(input.featured),
    is_bundle: isBundle,
    bundle_items: input.bundleItems ?? [],
    stock: variants.reduce((sum, variant) => sum + variant.stock, 0),
    attributes: input.attributes ?? {},
    created_at: new Date(SEED_NOW - input.daysAgo * DAY).toISOString(),
  }
}

const IMG = '/images/products'

export const SEED_PRODUCTS: Product[] = [
  /* ------------------------------------------------------------------ CLOGS */
  seedProduct({
    id: 'prd_original_clog',
    name: 'Nabs Original Clog',
    slug: 'nabs-original-clog',
    department: 'clogs',
    subcategory: 'Classic clogs',
    brand: 'Crocs',
    gender: 'unisex',
    price: 18500,
    colors: ['Rose Pink', 'Cloud White', 'Sky Blue', 'Charcoal'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/original-clog.png`, '/images/hero-clog.png'],
    description:
      'Our best-selling clog and the reason Nabs_ng exists. Lightweight EVA foam, a pivoting heel strap and ventilation holes that keep your feet breathing on Lagos afternoons. True to size, roomy at the toe, and easy to rinse clean after a rainy walk from Yaba to the bus stop.',
    stock: 184,
    empty: ['Charcoal::45'],
    featured: true,
    attributes: { style: 'Classic', heel: 'Flat' },
    daysAgo: 42,
  }),
  seedProduct({
    id: 'prd_platform_clog',
    name: 'Nabs Platform Clog',
    slug: 'nabs-platform-clog',
    department: 'clogs',
    subcategory: 'Platform clogs',
    brand: 'Crocs',
    gender: 'women',
    price: 24000,
    colors: ['Rose Pink', 'Lilac', 'Butter Yellow'],
    sizes: ['36', '37', '38', '39', '40', '41', '42'],
    images: [`${IMG}/platform-clog.png`, `${IMG}/original-clog.png`],
    description:
      'Same clog comfort, now with a 4cm platform sole that adds height without the wobble. The chunky base is moulded from a single piece of foam, so there is nothing to glue or peel. A favourite for owambe outfits and brunch photos.',
    stock: 84,
    empty: ['Lilac::36'],
    featured: true,
    attributes: { style: 'Platform', heel: 'Platform 4cm' },
    daysAgo: 35,
  }),
  seedProduct({
    id: 'prd_everyday_clog',
    name: 'Everyday Clog',
    slug: 'nabs-everyday-clog',
    department: 'clogs',
    subcategory: 'Classic clogs',
    brand: 'Crocs',
    gender: 'unisex',
    price: 19500,
    colors: ['Cloud White', 'Rose Pink', 'Mint Green'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/everyday-clog.png`, '/images/hero-clog.png'],
    description:
      'The clog you reach for on a normal Tuesday. Cushioned footbed, grippy outsole and a clean finish that works with jeans, ankara or shorts. Comes with three removable charms so no two pairs look exactly alike.',
    stock: 132,
    featured: false,
    attributes: { style: 'Classic', heel: 'Flat' },
    daysAgo: 30,
  }),
  seedProduct({
    id: 'prd_lined_clog',
    name: 'Nabs Lined Clog',
    slug: 'nabs-lined-clog',
    department: 'clogs',
    subcategory: 'Lined clogs',
    brand: 'Crocs',
    gender: 'women',
    price: 22500,
    colors: ['Rose Pink', 'Cloud White', 'Peach'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/lined-clog.png`, `${IMG}/original-clog.png`],
    description:
      'A plush sherpa lining wraps the inside of our classic clog for harmattan mornings and cold office air-conditioning. The fuzzy insert is removable, so you can wash it or swap it out when the weather turns warm again.',
    stock: 99,
    empty: ['Peach::46'],
    featured: true,
    attributes: { style: 'Lined', heel: 'Flat' },
    daysAgo: 1,
  }),
  seedProduct({
    id: 'prd_pillow_slide',
    name: 'Pillow Slide',
    slug: 'nabs-pillow-slide',
    department: 'clogs',
    subcategory: 'Slides',
    brand: 'Crocs',
    gender: 'women',
    price: 12500,
    colors: ['Rose Pink', 'Peach', 'Cloud White'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
    images: [`${IMG}/pillow-slide.png`, `${IMG}/wave-slide.png`],
    description:
      'A puffy strap over a footbed that feels like stepping on a pillow. Made for hostel corridors, spa days and quick runs to the corner shop. If you are between sizes, size down for a snug fit.',
    stock: 150,
    featured: true,
    attributes: { style: 'Slides', heel: 'Low 3cm' },
    daysAgo: 28,
  }),
  seedProduct({
    id: 'prd_wave_slide',
    name: 'Wave Slide',
    slug: 'nabs-wave-slide',
    department: 'clogs',
    subcategory: 'Slides',
    brand: 'Crocs',
    gender: 'unisex',
    price: 14000,
    colors: ['Rose Pink', 'Sky Blue'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/wave-slide.png`, `${IMG}/pillow-slide.png`],
    description:
      'A moulded wave pattern keeps your foot from sliding forward, while the contoured footbed supports your arch. One-piece construction means it survives sand, beach water and the back of your car.',
    stock: 88,
    featured: false,
    attributes: { style: 'Slides', heel: 'Low 3cm' },
    daysAgo: 26,
  }),
  seedProduct({
    id: 'prd_sport_slide',
    name: 'Sport Slide',
    slug: 'nabs-sport-slide',
    department: 'clogs',
    subcategory: 'Slides',
    brand: 'Crocs',
    gender: 'men',
    price: 15500,
    colors: ['Charcoal', 'Rose Pink', 'Mint Green'],
    sizes: ['38', '39', '40', '41', '42', '43', '44', '45', '46'],
    images: [`${IMG}/sport-slide.png`, `${IMG}/wave-slide.png`],
    description:
      'Built for people who take the stairs two at a time. A wider strap holds the foot steady, and the deeper tread handles wet tiles. Gym bag essential — and the charcoal colourway goes with everything.',
    stock: 104,
    empty: ['Charcoal::46'],
    featured: false,
    attributes: { style: 'Slides', heel: 'Low 3cm' },
    daysAgo: 24,
  }),
  seedProduct({
    id: 'prd_double_strap_sandal',
    name: 'Double Strap Sandal',
    slug: 'nabs-double-strap-sandal',
    department: 'clogs',
    subcategory: 'Sandals',
    brand: 'Crocs',
    gender: 'women',
    price: 16500,
    colors: ['Rose Pink', 'Butter Yellow'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
    images: [`${IMG}/double-strap-sandal.png`, `${IMG}/sunkissed-sandal.png`],
    description:
      'Two crossed foam straps with a soft ankle loop, so your sandals stay put from morning lectures to evening plans. The footbed is contoured to stop the burning-sole feeling after a long walk.',
    stock: 90,
    featured: false,
    attributes: { style: 'Sandals', heel: 'Low 3cm' },
    daysAgo: 22,
  }),
  seedProduct({
    id: 'prd_sunkissed_sandal',
    name: 'Sunkissed Sandal',
    slug: 'nabs-sunkissed-sandal',
    department: 'clogs',
    subcategory: 'Sandals',
    brand: 'Crocs',
    gender: 'women',
    price: 17500,
    colors: ['Rose Pink', 'Peach', 'Lilac'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43'],
    images: [`${IMG}/sunkissed-sandal.png`, `${IMG}/double-strap-sandal.png`],
    description:
      'Scalloped edges, a bow detail and a lighter-than-air sole. Designed for weddings, beach weekends and any day that ends in pictures. Pairs beautifully with the Sweet Six charm pack.',
    stock: 88,
    featured: false,
    attributes: { style: 'Sandals', heel: 'Flat' },
    daysAgo: 20,
  }),
  seedProduct({
    id: 'prd_mini_clog',
    name: 'Mini Clog (Kids)',
    slug: 'nabs-mini-clog-kids',
    department: 'clogs',
    subcategory: 'Kids’ clogs',
    brand: 'Crocs',
    gender: 'kids',
    price: 11000,
    colors: ['Rose Pink', 'Sky Blue', 'Butter Yellow'],
    sizes: KID_SIZES,
    images: [`${IMG}/mini-clog.png`, `${IMG}/kiddies-garden-clog.png`],
    description:
      'A smaller, lighter version of our original clog with the same heel strap and grip. Easy for little hands to put on themselves, and easy for parents to rinse off. Sizes are EU kids sizing.',
    stock: 102,
    featured: true,
    attributes: { style: 'Kids', heel: 'Flat' },
    daysAgo: 18,
  }),
  seedProduct({
    id: 'prd_kiddies_garden_clog',
    name: 'Kiddies Garden Clog',
    slug: 'nabs-kiddies-garden-clog',
    department: 'clogs',
    subcategory: 'Kids’ clogs',
    brand: 'Crocs',
    gender: 'kids',
    price: 12000,
    colors: ['Rose Pink', 'Mint Green'],
    sizes: KID_SIZES,
    images: [`${IMG}/kiddies-garden-clog.png`, `${IMG}/mini-clog.png`],
    description:
      'Made for garden play, school runs and every puddle on the way home. A wide strap keeps the clog secure when they run, and the quick-dry foam means tomorrow’s pair is never soggy.',
    stock: 78,
    featured: false,
    attributes: { style: 'Kids', heel: 'Flat' },
    daysAgo: 16,
  }),
  seedProduct({
    id: 'prd_sweet_six_charms',
    name: 'Sweet Six Charm Pack',
    slug: 'nabs-sweet-six-charm-pack',
    department: 'clogs',
    subcategory: 'Jibbitz charms',
    brand: 'Crocs',
    gender: 'unisex',
    price: 4500,
    colors: ['Multicolor'],
    sizes: ONE_SIZE,
    images: [`${IMG}/sweet-six-charm-pack.png`, `${IMG}/single-charms.png`],
    description:
      'Six charms in one pack: heart, star, flower, smiley, rainbow and strawberry. Each one pops into any Nabs clog hole and stays put. The quickest way to turn a plain pair into something people ask about.',
    stock: 80,
    featured: true,
    attributes: { style: 'Charms', heel: 'Flat' },
    daysAgo: 14,
  }),
  seedProduct({
    id: 'prd_single_charms',
    name: 'Single Charm',
    slug: 'nabs-single-charms',
    department: 'clogs',
    subcategory: 'Jibbitz charms',
    brand: 'Crocs',
    gender: 'unisex',
    price: 1800,
    colors: ['Multicolor'],
    sizes: ONE_SIZE,
    images: [`${IMG}/single-charms.png`, `${IMG}/sweet-six-charm-pack.png`],
    description:
      'Pick your favourite from the singles tray: a butterfly, a golden crown or a pink bow. Waterproof soft PVC with a firm button back that fits all Nabs clogs. Buy one, or buy five and build a whole theme.',
    stock: 120,
    featured: false,
    attributes: { style: 'Charms', heel: 'Flat' },
    daysAgo: 12,
  }),

  /* ------------------------------------------------------------------- BAGS */
  seedProduct({
    id: 'prd_classic_tote',
    name: 'Classic Rubber Tote',
    department: 'bags',
    subcategory: 'Tote bags',
    brand: 'Crocs',
    gender: 'unisex',
    price: 26500,
    colors: ['Rose Pink', 'Cloud White', 'Charcoal'],
    sizes: ONE_SIZE,
    images: [`${IMG}/tote-bag.png`, `${IMG}/crossbody-bag.png`],
    description:
      'A roomy rubbery tote with cut-out holes that dry in minutes, so spilled zobo or beach sand is never a problem. Flat base stands on its own, rolled handles fit over the shoulder, and it wipes clean with water.',
    stock: 45,
    featured: true,
    attributes: { capacity: 'Large', strap: 'Top handle' },
    daysAgo: 27,
  }),
  seedProduct({
    id: 'prd_blush_tote',
    name: 'Blush Beach Tote',
    department: 'bags',
    subcategory: 'Tote bags',
    brand: 'Crocs',
    gender: 'women',
    price: 29000,
    colors: ['Peach', 'Bubblegum'],
    sizes: ONE_SIZE,
    images: [`${IMG}/tote-bag.png`, `${IMG}/mini-bag.png`],
    description:
      'Our widest tote for market runs, weekend trips and laundry-day errands. A zipped inner pocket keeps your phone and keys safe while the open main compartment swallows towels, snacks and a change of slippers.',
    stock: 30,
    featured: false,
    attributes: { capacity: 'Large', strap: 'Shoulder' },
    daysAgo: 2,
  }),
  seedProduct({
    id: 'prd_crossbody_bag',
    name: 'Everyday Crossbody',
    department: 'bags',
    subcategory: 'Crossbody bags',
    brand: 'Crocs',
    gender: 'women',
    price: 21000,
    colors: ['Rose Pink', 'Cloud White', 'Charcoal'],
    sizes: ONE_SIZE,
    images: [`${IMG}/crossbody-bag.png`, `${IMG}/mini-bag.png`],
    description:
      'Hands-free and rain-friendly. The rounded pouch holds a phone, purse and lip balm, while the adjustable strap sits across your chest or drops down to your hip. A clean choice for campus, concerts and market hops.',
    stock: 40,
    featured: true,
    attributes: { capacity: 'Small', strap: 'Adjustable' },
    daysAgo: 21,
  }),
  seedProduct({
    id: 'prd_mini_bag',
    name: 'Sweet Mini Bag',
    department: 'bags',
    subcategory: 'Mini bags',
    brand: 'Crocs',
    gender: 'women',
    price: 16500,
    colors: ['Bubblegum', 'Lilac', 'Butter Yellow'],
    sizes: ONE_SIZE,
    images: [`${IMG}/mini-bag.png`, `${IMG}/crossbody-bag.png`],
    description:
      'Tiny, shiny and made for photos. Fits the essentials and clips charms on the strap loops. Wear it crossbody for an owambe or shorten the strap for a shoulder bag at brunch.',
    stock: 44,
    featured: false,
    attributes: { capacity: 'Mini', strap: 'Crossbody' },
    daysAgo: 3,
  }),
  seedProduct({
    id: 'prd_rucksack',
    name: 'Crocs Rucksack',
    department: 'bags',
    subcategory: 'Backpacks',
    brand: 'Crocs',
    gender: 'unisex',
    price: 34000,
    colors: ['Cloud White', 'Charcoal', 'Rose Pink'],
    sizes: ['Small', 'Large'],
    images: [`${IMG}/backpack.png`, `${IMG}/crossbody-bag.png`],
    description:
      'Padded shoulder straps, a flat laptop sleeve and a water-resistant rubber shell for the walk to work. The roll top keeps rain out, and the wide straps sit comfortably even when the bag is full of textbooks.',
    stock: 50,
    featured: true,
    attributes: { capacity: 'Medium', strap: 'Backpack straps' },
    daysAgo: 19,
  }),
  seedProduct({
    id: 'prd_kids_backpack',
    name: 'Little Charm Backpack',
    department: 'bags',
    subcategory: 'Backpacks',
    brand: 'Crocs',
    gender: 'kids',
    price: 19500,
    colors: ['Rose Pink', 'Sky Blue'],
    sizes: ONE_SIZE,
    images: [`${IMG}/backpack.png`, `${IMG}/mini-bag.png`],
    description:
      'A light, roomy backpack for nursery and primary school. Inside there is space for books, a water bottle and a lunch pack, with reflective strips and a top grab handle for busy mornings.',
    stock: 26,
    featured: false,
    attributes: { capacity: 'Small', strap: 'Backpack straps' },
    daysAgo: 5,
  }),
  seedProduct({
    id: 'prd_sling_bag',
    name: 'Campus Sling Bag',
    department: 'bags',
    subcategory: 'Crossbody bags',
    brand: 'Crocs',
    gender: 'unisex',
    price: 18000,
    colors: ['Charcoal', 'Bubblegum'],
    sizes: ONE_SIZE,
    images: [`${IMG}/crossbody-bag.png`, `${IMG}/backpack.png`],
    description:
      'A single-strap sling built for the daily commute. Swing it under your arm to check your phone, and wear it on your back when the bus is full. Two zipped pockets and a key clip inside.',
    stock: 32,
    featured: false,
    attributes: { capacity: 'Small', strap: 'Adjustable' },
    daysAgo: 15,
  }),
  seedProduct({
    id: 'prd_pouch_duo',
    name: 'Pouch Duo Set',
    department: 'bags',
    subcategory: 'Mini bags',
    brand: 'Crocs',
    gender: 'women',
    price: 14500,
    colors: ['Rose Pink', 'Cloud White'],
    sizes: ONE_SIZE,
    images: [`${IMG}/mini-bag.png`, `${IMG}/tote-bag.png`],
    description:
      'Two soft pouch bags in one set: a large one for your everyday things and a small coin pouch that clips inside. Use them together in a tote or carry the small one on its own.',
    stock: 36,
    featured: false,
    attributes: { capacity: 'Mini', strap: 'Top handle' },
    daysAgo: 6,
  }),

  /* --------------------------------------------------------------- SKECHERS */
  seedProduct({
    id: 'prd_skechers_uno',
    name: 'Skechers Uno – Stand On Air',
    department: 'skechers',
    subcategory: 'Sneakers',
    brand: 'Skechers',
    gender: 'women',
    price: 52000,
    colors: ['Cloud White', 'Rose Pink'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/skechers-runner.png`, `${IMG}/skechers-walking.png`],
    description:
      'The chunky sneaker that never goes out of style, with a visible air-cushioned heel and perforated panels that keep the air flowing. Wear it with jeans, a dress or matching tracksuit bottoms.',
    stock: 110,
    empty: ['Cloud White::45'],
    featured: true,
    attributes: { width: 'Standard', sole: 'Air cushion' },
    daysAgo: 33,
  }),
  seedProduct({
    id: 'prd_skechers_gorun',
    name: 'Skechers Go Run Ride',
    department: 'skechers',
    subcategory: 'Sneakers',
    brand: 'Skechers',
    gender: 'men',
    price: 58000,
    colors: ['Charcoal', 'Sky Blue', 'Rose Pink'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/skechers-runner.png`, `${IMG}/skechers-slipon.png`],
    description:
      'A bouncy everyday runner for morning jogs, gym sessions and long strolls. The engineered mesh upper is breathable, and the air-cushioned sole softens each landing on concrete roads.',
    stock: 96,
    featured: true,
    attributes: { width: 'Standard', sole: 'Air cushion' },
    daysAgo: 4,
  }),
  seedProduct({
    id: 'prd_skechers_archfit',
    name: 'Skechers Arch Fit Walker',
    department: 'skechers',
    subcategory: 'Walking shoes',
    brand: 'Skechers',
    gender: 'women',
    price: 49500,
    colors: ['Rose Pink', 'Cloud White'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/skechers-walking.png`, `${IMG}/skechers-runner.png`],
    description:
      'Podiatrist-designed arch support in a wide, forgiving fit. The memory foam insole moulds to your foot over the first week, which makes a real difference if you stand or walk for work all day.',
    stock: 92,
    featured: true,
    attributes: { width: 'Wide', sole: 'Memory foam' },
    daysAgo: 3,
  }),
  seedProduct({
    id: 'prd_skechers_gowalk',
    name: 'Skechers Go Walk Slip-In',
    department: 'skechers',
    subcategory: 'Slip-ons',
    brand: 'Skechers',
    gender: 'men',
    price: 46000,
    colors: ['Charcoal', 'Mint Green'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/skechers-slipon.png`, `${IMG}/skechers-walking.png`],
    description:
      'Step in and go — the stiff heel keeps its shape so you never have to bend down to tie laces. The knit upper stretches where your foot needs room and the sole flexes with every stride.',
    stock: 80,
    featured: false,
    attributes: { width: 'Standard', sole: 'Memory foam' },
    daysAgo: 17,
  }),
  seedProduct({
    id: 'prd_skechers_cleo',
    name: 'Skechers Cleo Slip-On',
    department: 'skechers',
    subcategory: 'Slip-ons',
    brand: 'Skechers',
    gender: 'women',
    price: 38500,
    colors: ['Rose Pink', 'Charcoal'],
    sizes: ADULT_SIZES,
    images: [`${IMG}/skechers-slipon.png`, `${IMG}/skechers-walking.png`],
    description:
      'A sleek ballet-style slip-on that works at the office and on weekend errands. The stretchy knit hugs the foot without pinching, and the low sole keeps the silhouette tidy.',
    stock: 70,
    featured: false,
    attributes: { width: 'Standard', sole: 'Memory foam' },
    daysAgo: 23,
  }),
  seedProduct({
    id: 'prd_skechers_reggae',
    name: 'Skechers Reggae Sandal',
    department: 'skechers',
    subcategory: 'Sandals',
    brand: 'Skechers',
    gender: 'unisex',
    price: 34000,
    colors: ['Rose Pink', 'Charcoal'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
    images: [`${IMG}/skechers-sandal.png`, `${IMG}/skechers-kids.png`],
    description:
      'A trail-ready sport sandal with adjustable webbing straps and a grippy lug outsole. Cushioned underfoot and easy to hose down after a muddy weekend hike or a rainy walk home.',
    stock: 66,
    featured: false,
    attributes: { width: 'Standard', sole: 'Trail grip' },
    daysAgo: 25,
  }),
  seedProduct({
    id: 'prd_skechers_foamies',
    name: 'Skechers Foamies Sandal',
    department: 'skechers',
    subcategory: 'Sandals',
    brand: 'Skechers',
    gender: 'women',
    price: 27500,
    colors: ['Rose Pink', 'Lilac'],
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43'],
    images: [`${IMG}/skechers-sandal.png`, `${IMG}/skechers-slipon.png`],
    description:
      'One-piece EVA foam that is feather-light and quick-drying. Moulded footbed and arch contours make it the easy pick for the pool, the beach and boiling afternoons.',
    stock: 60,
    featured: false,
    attributes: { width: 'Standard', sole: 'EVA' },
    daysAgo: 4,
  }),
  seedProduct({
    id: 'prd_skechers_kids',
    name: 'Skechers Twinkle Toes',
    department: 'skechers',
    subcategory: 'Kids’ shoes',
    brand: 'Skechers',
    gender: 'kids',
    price: 36000,
    colors: ['Rose Pink', 'Sky Blue'],
    sizes: KID_SIZES,
    images: [`${IMG}/skechers-kids.png`, `${IMG}/skechers-runner.png`],
    description:
      'A kids’ sneaker with sparkly panels, a cushioned footbed and an easy hook-and-loop strap. Light enough for playground races and tough enough for scuffed toes and daily school runs.',
    stock: 64,
    featured: false,
    attributes: { width: 'Standard', sole: 'EVA' },
    daysAgo: 13,
  }),

  /* ------------------------------------------------------------------ SOCKS */
  seedProduct({
    id: 'prd_ankle_3pack',
    name: 'Ankle Socks 3-Pack',
    department: 'socks',
    subcategory: 'Ankle socks',
    brand: 'Crocs',
    gender: 'unisex',
    price: 4500,
    colors: ['Cloud White', 'Rose Pink'],
    sizes: SOCK_SIZES,
    images: [`${IMG}/sock-ankle.png`, `${IMG}/sock-multipack.png`],
    description:
      'Three soft cotton-blend ankle socks that sit just above the shoe line. A ribbed cuff keeps them from slipping, and the cushioned heel makes them comfy for long days in clogs.',
    stock: 120,
    featured: true,
    attributes: { cushioning: 'Light', length: 'Ankle' },
    daysAgo: 29,
  }),
  seedProduct({
    id: 'prd_crew_3pack',
    name: 'Crew Socks 3-Pack',
    department: 'socks',
    subcategory: 'Crew socks',
    brand: 'Crocs',
    gender: 'unisex',
    price: 5500,
    colors: ['Cloud White', 'Charcoal', 'Rose Pink'],
    sizes: SOCK_SIZES,
    images: [`${IMG}/sock-crew.png`, `${IMG}/sock-cushioned.png`],
    description:
      'Classic ribbed crew socks with a stay-put cuff and reinforced toes. The medium weight works with sneakers, clogs and boots, so one pack covers most of the week.',
    stock: 150,
    featured: false,
    attributes: { cushioning: 'Medium', length: 'Crew' },
    daysAgo: 31,
  }),
  seedProduct({
    id: 'prd_cushion_sport',
    name: 'Cushioned Sports Socks',
    department: 'socks',
    subcategory: 'Cushioned socks',
    brand: 'Crocs',
    gender: 'men',
    price: 4000,
    colors: ['Cloud White', 'Sky Blue'],
    sizes: ['M', 'L'],
    images: [`${IMG}/sock-cushioned.png`, `${IMG}/sock-crew.png`],
    description:
      'Thick terry cushioning under the sole absorbs impact on the court and in the gym. The mesh band on top keeps your feet cool, and arch compression holds the sock in place.',
    stock: 84,
    featured: false,
    attributes: { cushioning: 'Maximum', length: 'Crew' },
    daysAgo: 2,
  }),
  seedProduct({
    id: 'prd_noshow_liners',
    name: 'No-Show Liner Socks 3-Pack',
    department: 'socks',
    subcategory: 'Ankle socks',
    brand: 'Crocs',
    gender: 'women',
    price: 4500,
    colors: ['Cloud White', 'Rose Pink'],
    sizes: ['S', 'M'],
    images: [`${IMG}/sock-ankle.png`, `${IMG}/sock-cushioned.png`],
    description:
      'Low-cut liners that stay hidden inside slides and sneakers. A silicone strip at the heel stops them sliding down, so you are not fishing for them in the middle of the day.',
    stock: 66,
    featured: false,
    attributes: { cushioning: 'Light', length: 'No-show' },
    daysAgo: 11,
  }),
  seedProduct({
    id: 'prd_charm_socks',
    name: 'Jibbitz-Style Charm Socks',
    department: 'socks',
    subcategory: 'Charm socks',
    brand: 'Crocs',
    gender: 'women',
    price: 6500,
    colors: ['Rose Pink', 'Bubblegum'],
    sizes: SOCK_SIZES,
    images: [`${IMG}/sock-charm.png`, `${IMG}/sock-crew.png`],
    description:
      'Crew socks decorated with removable rubber charms — hearts, stars and flowers. Pair them with your clogs for a full custom look, or wear them peeking out of sneakers.',
    stock: 60,
    empty: ['Bubblegum::L'],
    featured: true,
    attributes: { cushioning: 'Light', length: 'Crew' },
    daysAgo: 1,
  }),
  seedProduct({
    id: 'prd_kids_5pack',
    name: 'Kids Socks 5-Pack',
    department: 'socks',
    subcategory: 'Multipacks',
    brand: 'Crocs',
    gender: 'kids',
    price: 7500,
    colors: ['Multicolor', 'Cloud White'],
    sizes: ['S', 'M'],
    images: [`${IMG}/sock-multipack.png`, `${IMG}/sock-ankle.png`],
    description:
      'Five colourful kids’ ankle socks in a week’s worth of designs. Soft combed cotton with a gentle cuff so they stay on through school runs, PE lessons and playground breaks.',
    stock: 74,
    featured: false,
    attributes: { cushioning: 'Medium', length: 'Ankle' },
    daysAgo: 5,
  }),
  seedProduct({
    id: 'prd_ribbed_crew',
    name: 'Ribbed Crew Socks',
    department: 'socks',
    subcategory: 'Crew socks',
    brand: 'Crocs',
    gender: 'women',
    price: 3500,
    colors: ['Butter Yellow', 'Rose Pink'],
    sizes: SOCK_SIZES,
    images: [`${IMG}/sock-crew.png`, `${IMG}/sock-charm.png`],
    description:
      'Everyday ribbed crews in soft pastel colours. The mid-weight knit is breathable enough for Lagos afternoons and warm enough for air-conditioned offices.',
    stock: 70,
    featured: false,
    attributes: { cushioning: 'Medium', length: 'Crew' },
    daysAgo: 6,
  }),
  seedProduct({
    id: 'prd_ankle_5pack',
    name: 'Ankle Socks 5-Pack',
    department: 'socks',
    subcategory: 'Multipacks',
    brand: 'Crocs',
    gender: 'unisex',
    price: 7000,
    colors: ['Cloud White', 'Multicolor'],
    sizes: ONE_SIZE,
    images: [`${IMG}/sock-ankle.png`, `${IMG}/sock-multipack.png`],
    description:
      'A five-pack of one-size ankle socks that stretch to fit most feet. Stock up the drawer once and stop thinking about socks for a while.',
    stock: 92,
    featured: false,
    attributes: { cushioning: 'Light', length: 'Ankle' },
    daysAgo: 5,
  }),

  /* ---------------------------------------------------------------- BUNDLES */
  seedProduct({
    id: 'prd_bundle_clogs_socks',
    name: 'Clogs + 3 Socks Bundle',
    department: 'clogs',
    subcategory: 'Bundles',
    brand: 'Crocs',
    gender: 'unisex',
    price: 20500,
    compareAt: 23000,
    colors: [],
    sizes: [],
    images: [`${IMG}/original-clog.png`, `${IMG}/sock-ankle.png`],
    description:
      'Everything for a comfy week: one pair of Nabs Original Clogs in your colour and a three-pack of our soft ankle socks. Pick your clog size at checkout and we will match the socks to it.',
    stock: 24,
    featured: true,
    isBundle: true,
    bundleItems: [
      { productId: 'prd_original_clog', qty: 1 },
      { productId: 'prd_ankle_3pack', qty: 1 },
    ],
    daysAgo: 7,
  }),
  seedProduct({
    id: 'prd_bundle_bag_clog',
    name: 'Bag + Clog Set',
    department: 'bags',
    subcategory: 'Bundles',
    brand: 'Crocs',
    gender: 'unisex',
    price: 41500,
    compareAt: 45000,
    colors: [],
    sizes: [],
    images: [`${IMG}/tote-bag.png`, `${IMG}/original-clog.png`],
    description:
      'Our Classic Rubber Tote paired with the Nabs Original Clog, matched to your size. One order, one delivery, one matching look from the market to the beach.',
    stock: 14,
    featured: true,
    isBundle: true,
    bundleItems: [
      { productId: 'prd_classic_tote', qty: 1 },
      { productId: 'prd_original_clog', qty: 1 },
    ],
    daysAgo: 8,
  }),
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
  const product = SEED_PRODUCTS.find((entry) => entry.id === productId)!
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
    department: product.department,
    subcategory: product.subcategory,
    brand: product.brand,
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
  const items = input.items.map((entry) => item(orderId, entry.productId, entry))
  const subtotal = items.reduce((sum, entry) => sum + entry.price * entry.qty, 0)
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
    makeOrder(
      {
        code: 'NAB-10237',
        name: 'Yetunde Salami',
        email: 'yetunde.salami@example.com',
        phone: '08023456781',
        address: '18 Admiralty Way, Lekki Phase 1',
        city: 'Lekki',
        state: 'Lagos',
        days: 2,
        status: 'paid',
        items: [
          { productId: 'prd_classic_tote', size: 'One size', color: 'Rose Pink', qty: 1 },
          { productId: 'prd_mini_bag', size: 'One size', color: 'Bubblegum', qty: 1 },
        ],
        confirmed_by: 'Nabs Admin',
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10238',
        name: 'Musa Ibrahim',
        email: 'musa.ibrahim@example.com',
        phone: '07034567812',
        address: '11 Ahmadu Bello Way, Kaduna South',
        city: 'Kaduna',
        state: 'Kaduna',
        days: 0,
        status: 'pending',
        items: [{ productId: 'prd_skechers_gorun', size: '43', color: 'Charcoal', qty: 1 }],
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10239',
        name: 'Ngozi Obi',
        email: 'ngozi.obi@example.com',
        phone: '08145678903',
        address: '6 Independence Layout, near Ogui roundabout',
        city: 'Enugu',
        state: 'Enugu',
        days: 1,
        status: 'paid',
        items: [
          { productId: 'prd_ankle_3pack', size: 'M', color: 'Cloud White', qty: 2 },
          { productId: 'prd_crew_3pack', size: 'L', color: 'Charcoal', qty: 1 },
        ],
        confirmed_by: 'Nabs Admin',
      },
      settings,
    ),
    makeOrder(
      {
        code: 'NAB-10240',
        name: 'Halima Bello',
        email: 'halima.bello@example.com',
        phone: '08056789023',
        address: '9 Cairo Street, Wuse Zone 5',
        city: 'Abuja',
        state: 'FCT - Abuja',
        days: 1,
        status: 'paid',
        items: [{ productId: 'prd_skechers_uno', size: '39', color: 'Cloud White', qty: 1 }],
        confirmed_by: 'Nabs Admin',
      },
      settings,
    ),
  ]
}
