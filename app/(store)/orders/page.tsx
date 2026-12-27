import type { Metadata } from 'next'

import { OrdersLookup } from '@/components/orders/orders-lookup'

export const metadata: Metadata = {
  title: 'My orders',
  description:
    'Track your Nabs_ng order with your order code, or sign in to see every order linked to your email.',
}

export default function OrdersPage() {
  return <OrdersLookup />
}
