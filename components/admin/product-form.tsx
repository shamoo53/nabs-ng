'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Link2, Loader2, Star, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Modal } from '@/components/modal'
import {
  ADULT_SIZES,
  CATEGORIES,
  COLOR_CHOICES,
  KID_SIZES,
  colorHex,
} from '@/lib/constants'
import { prepareProductImage } from '@/lib/image'
import { productSchema, type ProductFormValues } from '@/lib/schemas'
import { saveProduct } from '@/lib/store'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

const SIZE_ORDER = [...ADULT_SIZES, ...KID_SIZES, 'One size']
const MAX_IMAGES = 5

function defaultsFor(product: Product | null): ProductFormValues {
  if (product) {
    return {
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description,
      sizes: product.sizes,
      colors: product.colors,
      images: product.images,
      featured: product.featured,
    }
  }
  return {
    name: '',
    category: 'Classic Clogs',
    price: '',
    stock: '',
    description: '',
    sizes: ['38', '39', '40', '41', '42'],
    colors: ['Rose Pink'],
    images: [],
    featured: false,
  }
}

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-destructive">
      {message}
    </p>
  )
}

export function ProductForm({
  open,
  onOpenChange,
  product,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
}) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: defaultsFor(product),
  })

  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [urlInput, setUrlInput] = useState('')

  const sizes = watch('sizes')
  const colors = watch('colors')
  const images = watch('images')
  const description = watch('description')

  useEffect(() => {
    if (open) {
      reset(defaultsFor(product))
      setUrlInput('')
      setUploading(false)
    }
  }, [open, product, reset])

  const applyImages = (next: string[]) => {
    setValue('images', next.slice(0, MAX_IMAGES), { shouldValidate: true, shouldDirty: true })
  }

  const toggleSize = (size: string) => {
    const next = sizes.includes(size) ? sizes.filter((value) => value !== size) : [...sizes, size]
    next.sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b))
    setValue('sizes', next, { shouldValidate: true, shouldDirty: true })
  }

  const toggleColor = (color: string) => {
    const next = colors.includes(color) ? colors.filter((value) => value !== color) : [...colors, color]
    setValue('colors', next, { shouldValidate: true, shouldDirty: true })
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    const room = MAX_IMAGES - images.length
    if (room <= 0) {
      toast.error(`You can add up to ${MAX_IMAGES} images per product.`)
      return
    }
    const chosen = Array.from(files).slice(0, room)
    if (files.length > room) {
      toast('Some files were skipped', { description: `Only ${MAX_IMAGES} images fit on a product.` })
    }
    setUploading(true)
    try {
      const prepared: string[] = []
      for (const file of chosen) {
        prepared.push(await prepareProductImage(file))
      }
      applyImages([...images, ...prepared])
    } catch (error) {
      toast.error('Image upload failed', {
        description: error instanceof Error ? error.message : 'Try a smaller image.',
      })
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const addImageUrl = () => {
    const value = urlInput.trim()
    if (!/^(https?:\/\/|\/)/i.test(value)) {
      toast.error('Enter a valid image URL', {
        description: 'Use a full https:// link or a path like /images/products/original-clog.png',
      })
      return
    }
    if (images.length >= MAX_IMAGES) {
      toast.error(`You can add up to ${MAX_IMAGES} images per product.`)
      return
    }
    applyImages([...images, value])
    setUrlInput('')
  }

  const onSubmit = (values: ProductFormValues) => {
    const saved = saveProduct({
      id: product?.id,
      name: values.name,
      slug: product?.slug ?? values.name,
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      description: values.description,
      sizes: values.sizes,
      colors: values.colors,
      images: values.images,
      featured: values.featured,
    })
    toast.success(product ? `${saved.name} updated` : `${saved.name} added to the shop`, {
      description: product
        ? 'The storefront shows the new details straight away.'
        : 'Customers can now find it in the shop.',
    })
    onOpenChange(false)
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={product ? `Edit ${product.name}` : 'Add a product'}
      description={
        product
          ? 'Update the details customers see on the storefront.'
          : 'New products go live in the shop as soon as you save them.'
      }
      size="lg"
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label htmlFor="product-name" className="mb-1.5 block text-sm font-bold text-ink">
            Product name
          </label>
          <input
            id="product-name"
            type="text"
            placeholder="e.g. Nabs Cloud Clog"
            className="field-input h-12 w-full px-4 text-sm"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'product-name-error' : undefined}
            {...register('name')}
          />
          <ErrorText id="product-name-error" message={errors.name?.message} />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="product-category" className="mb-1.5 block text-sm font-bold text-ink">
              Category
            </label>
            <select
              id="product-category"
              className="field-input h-12 w-full px-3 text-sm"
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'product-category-error' : undefined}
              {...register('category')}
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <ErrorText id="product-category-error" message={errors.category?.message} />
          </div>
          <div>
            <label htmlFor="product-price" className="mb-1.5 block text-sm font-bold text-ink">
              Price (₦)
            </label>
            <input
              id="product-price"
              type="number"
              inputMode="numeric"
              min={500}
              step={100}
              placeholder="18500"
              className="field-input h-12 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? 'product-price-error' : undefined}
              {...register('price')}
            />
            <ErrorText id="product-price-error" message={errors.price?.message} />
          </div>
          <div>
            <label htmlFor="product-stock" className="mb-1.5 block text-sm font-bold text-ink">
              Stock
            </label>
            <input
              id="product-stock"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              placeholder="24"
              className="field-input h-12 w-full px-4 text-sm"
              aria-invalid={Boolean(errors.stock)}
              aria-describedby={errors.stock ? 'product-stock-error' : undefined}
              {...register('stock')}
            />
            <ErrorText id="product-stock-error" message={errors.stock?.message} />
          </div>
        </div>

        <div>
          <label htmlFor="product-description" className="mb-1.5 block text-sm font-bold text-ink">
            Description
          </label>
          <textarea
            id="product-description"
            rows={4}
            placeholder="Tell customers how it fits, what it is made of and when to wear it."
            className="field-input w-full px-4 py-3 text-sm"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'product-description-error' : 'product-description-hint'}
            {...register('description')}
          />
          {errors.description ? (
            <ErrorText id="product-description-error" message={errors.description.message} />
          ) : (
            <p id="product-description-hint" className="mt-1.5 text-xs text-ink-soft">
              {description?.trim().length ?? 0}/700 characters. At least 20 characters.
            </p>
          )}
        </div>

        <fieldset>
          <legend className="text-sm font-bold text-ink">
            Sizes <span className="font-semibold text-ink-soft">· pick everything you stock</span>
          </legend>
          <p className="mt-2 text-xs font-semibold text-ink-soft">Adult EU</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ADULT_SIZES.map((size) => {
              const active = sizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  aria-pressed={active}
                  className={cn(
                    'h-9 min-w-11 rounded-full border-2 px-3 text-sm font-bold transition',
                    active
                      ? 'border-pink-500 bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                      : 'border-pink-200 bg-white text-ink hover:bg-pink-50',
                  )}
                >
                  {size}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-xs font-semibold text-ink-soft">Kids EU</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {KID_SIZES.map((size) => {
              const active = sizes.includes(size)
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  aria-pressed={active}
                  className={cn(
                    'h-9 min-w-11 rounded-full border-2 px-3 text-sm font-bold transition',
                    active
                      ? 'border-pink-500 bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                      : 'border-pink-200 bg-white text-ink hover:bg-pink-50',
                  )}
                >
                  {size}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => toggleSize('One size')}
              aria-pressed={sizes.includes('One size')}
              className={cn(
                'h-9 rounded-full border-2 px-3 text-sm font-bold transition',
                sizes.includes('One size')
                  ? 'border-pink-500 bg-pink-500 text-white shadow-[0_3px_0_#b81e61]'
                  : 'border-pink-200 bg-white text-ink hover:bg-pink-50',
              )}
            >
              One size (charms)
            </button>
          </div>
          <ErrorText id="product-sizes-error" message={errors.sizes?.message} />
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-ink">
            Colours <span className="font-semibold text-ink-soft">· customers switch between these</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLOR_CHOICES.map((color) => {
              const active = colors.includes(color)
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleColor(color)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex h-10 items-center gap-2 rounded-full border-2 pl-2 pr-3.5 text-sm font-bold transition',
                    active
                      ? 'border-pink-500 bg-pink-50 text-ink shadow-[0_3px_0_#ffc9e1]'
                      : 'border-pink-200 bg-white text-ink-soft hover:bg-pink-50 hover:text-ink',
                  )}
                >
                  <span
                    className="size-6 rounded-full border-2 border-white shadow-[0_0_0_1.5px_#ffd3e5]"
                    style={{
                      backgroundColor: colorHex(color),
                      backgroundImage:
                        color === 'Multicolor'
                          ? 'conic-gradient(#ff4f9a, #ffd166, #6ec6ff, #c7a6ff, #8fe3c0, #ff4f9a)'
                          : undefined,
                    }}
                    aria-hidden="true"
                  />
                  {color}
                </button>
              )
            })}
          </div>
          <ErrorText id="product-colors-error" message={errors.colors?.message} />
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-ink">Product images</legend>
          <p className="mt-1 text-xs text-ink-soft">
            Up to {MAX_IMAGES} images. The first image is the main one on shop cards. Uploads are
            resized to 1200px so the shop stays fast.
          </p>

          {images.length > 0 ? (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <li
                  key={`${index}-${image.slice(0, 48)}`}
                  className="relative overflow-hidden rounded-2xl border-2 border-pink-100 bg-cream"
                >
                  <img
                    src={image}
                    alt={`Product image ${index + 1}`}
                    className="aspect-square w-full object-cover"
                  />
                  {index === 0 ? (
                    <span className="absolute left-2 top-2 rounded-full bg-pink-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Main
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        applyImages([image, ...images.filter((_, itemIndex) => itemIndex !== index)])
                      }
                      className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border-2 border-pink-200 bg-white px-2.5 py-1 text-[10px] font-bold text-ink transition hover:bg-pink-50"
                    >
                      <Star className="size-3" aria-hidden="true" />
                      Make main
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => applyImages(images.filter((_, itemIndex) => itemIndex !== index))}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-2 top-2 grid size-8 place-items-center rounded-full border-2 border-white bg-ink/85 text-white transition hover:bg-ink"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading || images.length >= MAX_IMAGES}
              className="btn-candy inline-flex h-11 shrink-0 items-center justify-center gap-2 px-5 text-sm"
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="size-4" aria-hidden="true" />
              )}
              {uploading ? 'Processing images…' : 'Upload images'}
            </button>
            <div className="flex min-w-0 flex-1 gap-2">
              <label htmlFor="product-image-url" className="sr-only">
                Image URL
              </label>
              <input
                id="product-image-url"
                type="url"
                value={urlInput}
                onChange={(event) => setUrlInput(event.target.value)}
                placeholder="…or paste an image URL"
                className="field-input h-11 min-w-0 flex-1 px-4 text-sm"
              />
              <button
                type="button"
                onClick={addImageUrl}
                disabled={images.length >= MAX_IMAGES}
                className="btn-candy inline-flex h-11 shrink-0 items-center gap-1.5 px-4 text-sm"
              >
                <Link2 className="size-4" aria-hidden="true" />
                Add
              </button>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-label="Upload product images"
            onChange={(event) => void handleFiles(event.target.files)}
          />
          <ErrorText id="product-images-error" message={errors.images?.message} />
        </fieldset>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border-2 border-pink-100 bg-cream p-4">
          <span>
            <span className="block text-sm font-bold text-ink">Feature on the homepage</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft">
              Featured products appear in Best sellers and sort first in the shop.
            </span>
          </span>
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-pink-500"
            {...register('featured')}
          />
        </label>

        <div className="flex flex-col-reverse gap-3 border-t-2 border-dashed border-pink-200 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="btn-candy h-12 px-6 text-sm"
          >
            Cancel
          </button>
          <button type="submit" className="btn-pink inline-flex h-12 items-center justify-center px-7 text-sm">
            {product ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
