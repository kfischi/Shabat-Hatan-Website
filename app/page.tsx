import JsonLd from '@/components/JsonLd'
import SiteNav from '@/components/SiteNav'
import WhatsAppFloat from '@/components/WhatsAppFloat'
import HeroSection from '@/components/sections/HeroSection'
import IntroSection from '@/components/sections/IntroSection'
import HowItWorksSection from '@/components/sections/HowItWorksSection'
import KashrutSection from '@/components/sections/KashrutSection'
import WhyUsSection from '@/components/sections/WhyUsSection'
import FAQSection from '@/components/sections/FAQSection'
import FinalCTASection from '@/components/sections/FinalCTASection'
import ChatBot from '@/components/chat/ChatBot'

export default function Home() {
  return (
    <>
      <JsonLd />
      <SiteNav />
      <main id="main">
        <HeroSection />
        <IntroSection />
        <HowItWorksSection />
        <KashrutSection />
        <WhyUsSection />
        <FAQSection />
        <FinalCTASection />
      </main>
      <WhatsAppFloat />
      <ChatBot />
    </>
  )
}
