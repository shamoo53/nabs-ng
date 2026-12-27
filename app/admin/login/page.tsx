import type { Metadata } from 'next'

import { AdminLogin } from '@/components/admin/admin-login'

export const metadata: Metadata = {
  title: 'Admin login',
}

export default function AdminLoginPage() {
  return <AdminLogin />
}
