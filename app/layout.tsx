import type { Metadata } from 'next'
import { Frank_Ruhl_Libre, Heebo, Dancing_Script } from 'next/font/google'
import './globals.css'
import { brand } from '@/lib/config'

const frankRuhl = Frank_Ruhl_Libre({
  subsets: ['hebrew', 'latin'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-frank',
  display: 'swap',
})

const heebo = Heebo({
  subsets: ['hebrew', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-heebo',
  display: 'swap',
})

const dancing = Dancing_Script({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-dancing',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: {
    default: 'שבת חתן — מתחמים ווילות | Multibrawn',
    template: '%s | Multibrawn שבת חתן',
  },
  description:
    'Multibrawn מוצאת לכם את המתחם המושלם לשבת חתן — עם לינה, כשרות ובדיוק לפי הצרכים שלכם. ספרו לנו מה אתם צריכים וערדית תחזור עם 2-3 אפשרויות תוך 24 שעות.',
  keywords: [
    'שבת חתן',
    'מתחם שבת חתן',
    'וילה שבת חתן',
    'שבת חתן עם לינה',
    'שבת חתן כשרה',
    'שבת חתן צפון',
    'שבת חתן מרכז',
    'שבת חתן דרום',
    'Multibrawn',
  ],
  authors: [{ name: 'Multibrawn', url: brand.siteUrl }],
  creator: 'Multibrawn',
  publisher: 'Multibrawn',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    url: brand.siteUrl,
    siteName: 'Multibrawn שבת חתן',
    title: 'שבת חתן — מתחמים ווילות | Multibrawn',
    description:
      'מוצאים לכם מתחם מושלם לשבת חתן עם לינה וכשרות. ערדית חוזרת עם 2-3 אפשרויות תוך 24 שעות.',
    images: [{ url: brand.ogImage, width: 1200, height: 630, alt: 'שבת חתן Multibrawn' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'שבת חתן — מתחמים ווילות | Multibrawn',
    description: 'מוצאים לכם מתחם מושלם לשבת חתן עם לינה וכשרות.',
    images: [brand.ogImage],
  },
  alternates: { canonical: brand.siteUrl },
  other: {
    'geo.region': 'IL',
    'geo.placename': 'Israel',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${frankRuhl.variable} ${heebo.variable} ${dancing.variable}`}>
      <body className="mb-ambient">
        <a href="#main" className="skip-link">דלג לתוכן</a>
        {children}
      </body>
    </html>
  )
}
