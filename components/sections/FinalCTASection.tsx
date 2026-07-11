'use client'
import { motion } from 'framer-motion'
import { brand } from '@/lib/config'
import styles from './Sections.module.css'

export default function FinalCTASection() {
  const waUrl = `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent('היי ערדית, אשמח לעזרה במציאת מתחם לשבת חתן 🌸')}`

  return (
    <section className={styles.finalCta} aria-label="CTA סופי">
      <div className={styles.container}>
        <motion.h2
          className={styles.finalTitle}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          מוכנים למצוא את המתחם המושלם?
        </motion.h2>
        <motion.p
          className={styles.finalSub}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          ספרו לנו מה אתם צריכים — ערדית תחזור עם אפשרויות מותאמות תוך 24 שעות.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className={styles.btnWa}>
            💬 דברו עם ערדית בוואטסאפ
          </a>
        </motion.div>
      </div>
    </section>
  )
}
