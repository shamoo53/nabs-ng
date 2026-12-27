'use client'

import { Download, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { ProductForm } from '@/components/admin/product-form'
import { Modal } from '@/components/modal'
import { productStock } from '@/lib/catalog'
import { csvStamp, downloadCsv } from '@/lib/csv'
import { DEPARTMENTS, DEPARTMENT_META, GENDER_LABELS, colorHex } from '@/lib/constants'
import { formatNaira } from '@/lib/format'
import { deleteProduct, useDB } from '@/lib/store'
import type { Department, Product } from '@/lib/types'
import { cn } from '@/lib/utils'

function stockLabel(stock: number) {
  if (stock === 0) return { text: 'Out of stock', className: 'border-[#f3b0a8] bg-bad-bg text-bad' }
  if (stock <= 10) return { text: `${stock} left`, className: 'border-[#f2d187] bg-warn-bg text-warn' }
  return { text: `${stock} in stock`, className: 'border-[#9fe0b5] bg-ok-bg text-ok' }
}

export function ProductsAdmin() {
  const { products } = useDB()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [department, setDepartment] = useState<'all' | Department>('all')

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length }
    for (const product of products) {
      map[product.department] = (map[product.department] ?? 0) + 1
    }
    return map
  }, [products])

  const visible = useMemo(
    () =>
      department === 'all'
        ? products
        : products.filter((product) => product.department === department),
    [products, department],
  )

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setFormOpen(true)
  }

  const confirmDelete = () => {
    if (!deleting) return
    deleteProduct(deleting.id)
    toast.success(`${deleting.name} deleted`, {
      description: 'It no longer appears in the shop. Existing orders keep their record.',
    })
    setDeleting(null)
  }

  const exportCsv = () => {
    const rows: (string | number | null)[][] = [
      [
        'id',
        'name',
        'slug',
        'department',
        'subcategory',
        'brand',
        'gender',
        'price_ngn',
        'compare_at_price_ngn',
        'total_stock',
        'variants_in_stock',
        'variants_total',
        'featured',
        'is_bundle',
        'bundle_contents',
        'colours',
        'sizes',
        'images',
        'description',
      ],
      ...visible.map((product) => [
        product.id,
        product.name,
        product.slug,
        DEPARTMENT_META[product.department].label,
        product.subcategory,
        product.brand,
        GENDER_LABELS[product.gender],
        product.price,
        product.compare_at_price ?? '',
        productStock(product),
        product.variants.filter((variant) => variant.stock > 0).length,
        product.variants.length,
        product.featured ? 'yes' : 'no',
        product.is_bundle ? 'yes' : 'no',
        (product.bundle_items ?? [])
          .map((item) => {
            const component = products.find((entry) => entry.id === item.productId)
            return `${item.qty} x ${component?.name ?? item.productId}`
          })
          .join(' + '),
        product.colors.join(' / '),
        product.sizes.join(' / '),
        product.images.join(' | '),
        product.description,
      ]),
    ]
    downloadCsv(`nabs-products-${csvStamp()}.csv`, rows)
    toast.success(`Exported ${visible.length} products to CSV`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Catalog</h2>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Add new products across clogs, bags, Skechers and socks, tweak prices and variant stock,
            or build a bundle. Changes go live on the storefront immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={visible.length === 0}
            className="btn-candy inline-flex h-12 items-center gap-2 px-5 text-sm"
          >
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="btn-pink inline-flex h-12 items-center gap-2 px-5 text-sm"
          >
            <Plus className="size-5" strokeWidth={3} aria-hidden="true" />
            Add product
          </button>
        </div>
      </div>

      <div
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1"
        role="group"
        aria-label="Filter catalog by department"
      >
        {(['all', ...DEPARTMENTS] as const).map((key) => {
          const active = department === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setDepartment(key)}
              aria-pressed={active}
              className={cn(
                'inline-flex h-10 shrink-0 items-center gap-2 rounded-full border-2 px-4 text-sm font-bold transition',
                active
                  ? 'border-pink-500 bg-pink-500 text-white shadow-[0_4px_0_#b81e61]'
                  : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
              )}
            >
              {key === 'all' ? 'All departments' : DEPARTMENT_META[key].label}
              <span
                className={cn(
                  'grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold',
                  active ? 'bg-white/25 text-white' : 'bg-pink-50 text-pink-700',
                )}
              >
                {counts[key] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-4xl border-[3px] border-dashed border-pink-200 bg-white px-6 py-14 text-center">
          <h3 className="font-display text-2xl font-semibold text-ink">
            {products.length === 0 ? 'Your catalog is empty' : 'Nothing in this department yet'}
          </h3>
          <p className="max-w-sm text-sm text-ink-soft">
            {products.length === 0
              ? 'Add your first product and it will show up in the shop straight away.'
              : 'Add a product here or switch to All departments to see the rest of the catalog.'}
          </p>
          <button type="button" onClick={openAdd} className="btn-pink mt-2 h-11 px-6 text-sm">
            Add a product
          </button>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {visible.map((product) => {
            const stock = stockLabel(productStock(product))
            const meta = DEPARTMENT_META[product.department]
            return (
              <li
                key={product.id}
                className="flex flex-col rounded-4xl border-[3px] border-pink-100 bg-white p-4 shadow-[inset_0_2px_0_#fff,0_8px_0_-2px_#ffe0ee]"
              >
                <div className="flex gap-4">
                  <div className="relative shrink-0">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="size-28 rounded-3xl border-2 border-pink-100 bg-pink-50 object-cover"
                    />
                    {product.featured ? (
                      <span
                        className="absolute -left-2 -top-2 grid size-8 place-items-center rounded-full border-2 border-white bg-pink-500 text-white shadow-[0_3px_0_#b81e61]"
                        title="Featured on the homepage"
                      >
                        <Star className="size-4 fill-current" aria-hidden="true" />
                        <span className="sr-only">Featured</span>
                      </span>
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider',
                          meta.badge,
                        )}
                      >
                        {meta.label}
                      </span>
                      <span className="text-[11px] font-bold text-ink-soft">Brand: {product.brand}</span>
                    </div>
                    <h3 className="mt-1 font-display text-xl font-semibold leading-tight text-ink">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                      {product.subcategory} · {GENDER_LABELS[product.gender]}
                    </p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2">
                      <p className="font-display text-xl font-bold text-ink">
                        {formatNaira(product.price)}
                      </p>
                      {product.compare_at_price && product.compare_at_price > product.price ? (
                        <p className="text-xs font-semibold text-ink-soft line-through">
                          {formatNaira(product.compare_at_price)}
                        </p>
                      ) : null}
                    </div>
                    <span
                      className={`mt-1.5 inline-flex rounded-full border-2 px-2.5 py-0.5 text-[11px] font-bold ${stock.className}`}
                    >
                      {stock.text}
                    </span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {product.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                  {product.is_bundle ? (
                    <span className="rounded-full bg-pink-500 px-2.5 py-1 font-bold text-white">
                      Bundle · {product.bundle_items.length} products
                    </span>
                  ) : (
                    <span className="rounded-full bg-cream px-2.5 py-1 font-semibold">
                      {product.variants.length} variant{product.variants.length === 1 ? '' : 's'}
                    </span>
                  )}
                  <span className="rounded-full bg-cream px-2.5 py-1 font-semibold">
                    {product.images.length} image{product.images.length === 1 ? '' : 's'}
                  </span>
                  <span className="flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 font-semibold">
                    {product.colors.slice(0, 4).map((color) => (
                      <span
                        key={color}
                        className="size-3 rounded-full border border-white shadow-[0_0_0_1px_#ffd3e5]"
                        style={{ backgroundColor: colorHex(color) }}
                        title={color}
                      />
                    ))}
                    {product.colors.length > 4 ? `+${product.colors.length - 4}` : ''}
                  </span>
                </div>

                <div className="mt-4 flex gap-2 border-t-2 border-dashed border-pink-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="btn-candy inline-flex h-11 flex-1 items-center justify-center gap-2 text-sm"
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(product)}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-pink-200 bg-white px-4 text-sm font-bold text-ink-soft transition hover:border-destructive/40 hover:bg-bad-bg hover:text-destructive active:translate-y-0.5"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <ProductForm open={formOpen} onOpenChange={setFormOpen} product={editing} />

      <Modal
        open={Boolean(deleting)}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title={deleting ? `Delete ${deleting.name}?` : 'Delete product?'}
        description="This removes the product from the shop straight away. Orders that already include it keep their record."
        size="sm"
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleting(null)} className="btn-candy h-12 px-6 text-sm">
            Keep product
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-bold text-white shadow-[0_5px_0_rgba(42,18,32,0.35)] transition hover:bg-ink/90 active:translate-y-1 active:shadow-none"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Delete product
          </button>
        </div>
      </Modal>
    </div>
  )
}
