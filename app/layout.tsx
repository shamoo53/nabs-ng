import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fredoka, Inter } from 'next/font/google'

import { Providers } from '@/components/providers'
import './globals.css'

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-fredoka',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Nabs_ng — Clogs, bags, Skechers & socks delivered across Nigeria',
    template: '%s · Nabs_ng',
  },
  description:
    'Shop Nabs_ng clogs, bags, Skechers sneakers, socks and Jibbitz-style charms, plus discounted bundles. Pay by bank transfer, upload your receipt, and we confirm your order before dispatch. Nationwide delivery across Nigeria.',
  applicationName: 'Nabs_ng',
  generator: 'v0.app',
  keywords: [
    'Nabs_ng',
    'clogs Nigeria',
    'bags Nigeria',
    'Skechers Nigeria',
    'socks Nigeria',
    'shoe charms',
    'Jibbitz Nigeria',
    'comfy clogs',
  ],
  openGraph: {
    title: 'Nabs_ng — Clogs, bags, Skechers & socks',
    description:
      'Four departments, one pink shop: clogs, bags, Skechers and socks in colours that look like you. Pay by transfer, upload your receipt, we confirm before dispatch.',
    siteName: 'Nabs_ng',
    locale: 'en_NG',
    type: 'website',
    images: [
      {
        url: '/images/hero-clog.png',
        width: 1152,
        height: 864,
        alt: 'Pink Nabs_ng clog decorated with a heart, flower and star charm',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nabs_ng — Clogs, bags, Skechers & socks',
    description: 'Clogs, bags, Skechers and socks in white and pink. Delivered across Nigeria.',
    images: ['/images/hero-clog.png'],
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: '#d61f72',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fredoka.variable} ${inter.variable} bg-background`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <Providers>{children}</Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
