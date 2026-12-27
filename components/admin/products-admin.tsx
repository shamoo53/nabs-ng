'use client'

import { Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { ProductForm } from '@/components/admin/product-form'
import { Modal } from '@/components/modal'
import { formatNaira } from '@/lib/format'
import { deleteProduct, useDB } from '@/lib/store'
import type { Product } from '@/lib/types'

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-4xl border-[3px] border-pink-100 bg-white p-5 shadow-[inset_0_2px_0_#fff,0_10px_0_-2px_#ffe0ee] md:p-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Catalog</h2>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Add new pairs, tweak prices and stock, or hide something that is gone for the season.
            Changes go live on the storefront immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="btn-pink inline-flex h-12 items-center gap-2 px-5 text-sm"
        >
          <Plus className="size-5" strokeWidth={3} aria-hidden="true" />
          Add product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-4xl border-[3px] border-dashed border-pink-200 bg-white px-6 py-14 text-center">
          <h3 className="font-display text-2xl font-semibold text-ink">Your catalog is empty</h3>
          <p className="max-w-sm text-sm text-ink-soft">
            Add your first product and it will show up in the shop straight away.
          </p>
          <button type="button" onClick={openAdd} className="btn-pink mt-2 h-11 px-6 text-sm">
            Add your first product
          </button>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {products.map((product) => {
            const stock = stockLabel(product.stock)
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
                    <p className="text-[11px] font-bold uppercase tracking-wider text-pink-600">
                      {product.category}
                    </p>
                    <h3 className="mt-0.5 font-display text-xl font-semibold leading-tight text-ink">
                      {product.name}
                    </h3>
                    <p className="mt-1 font-display text-xl font-bold text-ink">
                      {formatNaira(product.price)}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full border-2 px-2.5 py-0.5 text-[11px] font-bold ${stock.className}`}
                    >
                      {stock.text}
                    </span>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                  {product.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
                  <span className="rounded-full bg-cream px-2.5 py-1 font-semibold">
                    {product.colors.length} colour{product.colors.length === 1 ? '' : 's'}
                  </span>
                  <span className="rounded-full bg-cream px-2.5 py-1 font-semibold">
                    {product.sizes.length === 1 ? product.sizes[0] : `${product.sizes.length} sizes`}
                  </span>
                  <span className="rounded-full bg-cream px-2.5 py-1 font-semibold">
                    {product.images.length} image{product.images.length === 1 ? '' : 's'}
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
          <button
            type="button"
            onClick={() => setDeleting(null)}
            className="btn-candy h-12 px-6 text-sm"
          >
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
