'use client'
import { motion } from 'framer-motion'
import { hero, brand } from '@/lib/config'
import styles from './Sections.module.css'

export default function HeroSection() {
  const openBot = () => window.dispatchEvent(new Event('chatbot:open'))

  return (
    <section className={styles.hero} id="hero" aria-label="Hero">
      <div className={styles.heroOverlay} aria-hidden="true" />
      <div className={styles.container}>
        <motion.div
          className={styles.heroContent}
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <p className={styles.eyebrow}>{hero.eyebrow}</p>
          <h1 className={styles.heroTitle}>
            {hero.title}
            <br />
            <span className={styles.accent}>{hero.titleAccent}</span>
          </h1>
          <p className={styles.heroSub}>{hero.subtitle}</p>
          <div className={styles.heroCtas}>
            <button className={styles.btnPrimary} onClick={openBot} type="button">
              {hero.ctaBot}
            </button>
            <a href="/guide" className={styles.btnSecondary}>
              {hero.ctaGuide}
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
