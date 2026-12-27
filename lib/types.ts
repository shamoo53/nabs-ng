export type Department = 'clogs' | 'bags' | 'skechers' | 'socks'

export type Brand = 'Crocs' | 'Skechers'

export type Gender = 'women' | 'men' | 'unisex' | 'kids'

export interface ProductVariant {
  id: string
  color: string
  size: string
  stock: number
}

export interface BundleItem {
  productId: string
  qty: number
}

/** Department-specific filter facets, e.g. clogs.style, bags.capacity. */
export type ProductAttributes = Record<string, string>

export interface Product {
  id: string
  name: string
  slug: string
  department: Department
  subcategory: string
  brand: Brand
  gender: Gender
  price: number
  compare_at_price: number | null
  colors: string[]
  sizes: string[]
  variants: ProductVariant[]
  images: string[]
  description: string
  featured: boolean
  is_bundle: boolean
  bundle_items: BundleItem[]
  /** Sum of every variant's stock, kept in sync whenever stock changes. */
  stock: number
  attributes: ProductAttributes
  created_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  name: string
  slug: string
  image: string
  price: number
  size: string
  color: string
  qty: number
  department: Department
  subcategory?: string
  brand?: Brand
}

export type OrderStatus = 'pending' | 'paid' | 'rejected'

export type AuditAction =
  | 'placed'
  | 'receipt_uploaded'
  | 'receipt_reuploaded'
  | 'approved'
  | 'rejected'

export interface AuditEntry {
  id: string
  at: string
  actor: string
  action: AuditAction
  note?: string
}

export interface Order {
  id: string
  order_code: string
  customer_name: string
  phone: string
  email: string
  address: string
  city: string
  state: string
  note: string
  subtotal: number
  delivery_fee: number
  total: number
  status: OrderStatus
  receipt_url: string
  receipt_name: string
  rejection_reason: string | null
  confirmed_by: string | null
  confirmed_at: string | null
  created_at: string
  user_id: string | null
  items: OrderItem[]
  audit: AuditEntry[]
}

export interface Settings {
  bank_name: string
  account_number: string
  account_name: string
  whatsapp: string
  delivery_fee: number
}

export interface Customer {
  id: string
  name: string
  email: string
  /** Demo-mode fallback only. Real deployments use Supabase Auth. */
  password: string
  created_at: string
}

export interface Session {
  role: 'admin' | 'customer'
  name: string
  email: string
  customerId?: string
}

export interface CartItem {
  key: string
  productId: string
  slug: string
  name: string
  image: string
  price: number
  size: string
  color: string
  qty: number
}

export interface DB {
  products: Product[]
  orders: Order[]
  settings: Settings
  customers: Customer[]
  session: Session | null
}
