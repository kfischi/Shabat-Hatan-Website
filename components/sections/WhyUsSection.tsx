'use client'
import { motion } from 'framer-motion'
import { whyUs } from '@/lib/config'
import styles from './Sections.module.css'

export default function WhyUsSection() {
  return (
    <section className={styles.whySection} aria-labelledby="why-title">
      <div className={styles.container}>
        <motion.h2
          id="why-title"
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {whyUs.title}
        </motion.h2>
        <div className={styles.whyList}>
          {whyUs.points.map((p, i) => (
            <motion.div
              key={i}
              className={styles.whyItem}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <span className={styles.whyIcon}>{p.icon}</span>
              <span className={styles.whyText}>{p.text}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
