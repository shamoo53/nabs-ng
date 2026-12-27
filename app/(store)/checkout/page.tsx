import type { Metadata } from 'next'

import { CheckoutFlow } from '@/components/checkout/checkout-flow'

export const metadata: Metadata = {
  title: 'Checkout',
  description:
    'Enter your delivery details, pay by bank transfer and upload your receipt to place your Nabs_ng order.',
}

export default function CheckoutPage() {
  return <CheckoutFlow />
}
