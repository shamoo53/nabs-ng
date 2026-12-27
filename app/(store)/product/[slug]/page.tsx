import type { Metadata } from 'next'

import { ProductDetail } from '@/components/product/product-detail'
import { SEED_PRODUCTS } from '@/lib/seed'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = SEED_PRODUCTS.find((item) => item.slug === slug)
  if (!product) return { title: 'Product' }
  const description = product.description.slice(0, 155)
  return {
    title: product.name,
    description,
    openGraph: {
      title: `${product.name} · Nabs_ng`,
      description,
      images: [{ url: product.images[0], alt: product.name }],
    },
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <ProductDetail slug={slug} />
}
