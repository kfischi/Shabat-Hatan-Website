import { brand, faqs } from '@/lib/config'

export default function JsonLd() {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Multibrawn',
    url: brand.siteUrl,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+${brand.whatsappNumber}`,
      contactType: 'customer service',
      availableLanguage: 'Hebrew',
    },
  }

  const webSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Multibrawn שבת חתן',
    url: brand.siteUrl,
    inLanguage: 'he',
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', 'h2', '#about', '#faq'],
    },
  }

  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Multibrawn — שבת חתן',
    url: brand.siteUrl,
    telephone: `+${brand.whatsappNumber}`,
    areaServed: 'IL',
    priceRange: '₪₪',
    description:
      'שירות מציאת מתחמים ווילות לשבת חתן בישראל עם לינה, כשרות ויחס אישי.',
  }

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ראשי', item: 'https://multibrawn.co.il' },
      { '@type': 'ListItem', position: 2, name: 'שבת חתן', item: brand.siteUrl },
    ],
  }

  const schemas = [organization, webSite, localBusiness, faqPage, breadcrumb]

  return (
    <>
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}
    </>
  )
}
