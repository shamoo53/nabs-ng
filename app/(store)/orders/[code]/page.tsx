import type { Metadata } from 'next'

import { OrderDetail } from '@/components/orders/order-detail'

export const metadata: Metadata = {
  title: 'Order tracking',
  robots: { index: false, follow: false },
}

export default async function OrderPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params
  return <OrderDetail code={decodeURIComponent(code).toUpperCase()} />
}
