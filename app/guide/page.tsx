import type { Metadata } from 'next'
import { brand } from '@/lib/config'
import GuideClient from './GuideClient'

export const metadata: Metadata = {
  title: 'המדריך המלא לשבת חתן',
  description:
    '25 שלבים מעשיים לשבת חתן מושלמת — תכנון, תפעול, אווירה, ובידור. 7 שלבים ראשונים חינם.',
  alternates: { canonical: `${brand.siteUrl}/guide` },
  openGraph: {
    title: 'המדריך המלא לשבת חתן | Multibrawn',
    description: '25 שלבים מעשיים לשבת חתן מושלמת.',
    url: `${brand.siteUrl}/guide`,
  },
}

export default function GuidePage() {
  return <GuideClient />
}
