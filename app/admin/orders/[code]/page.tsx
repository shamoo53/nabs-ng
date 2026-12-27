import type { Metadata } from 'next'

import { AdminOrderReview } from '@/components/admin/order-review'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>
}): Promise<Metadata> {
  const { code } = await params
  return { title: `Order ${decodeURIComponent(code).toUpperCase()}` }
}

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params
  return <AdminOrderReview code={decodeURIComponent(code).toUpperCase()} />
}
