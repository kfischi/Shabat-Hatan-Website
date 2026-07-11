'use client'
import { motion } from 'framer-motion'
import { howItWorks } from '@/lib/config'
import styles from './Sections.module.css'

export default function HowItWorksSection() {
  return (
    <section className={styles.howSection} id="how" aria-labelledby="how-title">
      <div className={styles.container}>
        <motion.h2
          id="how-title"
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {howItWorks.title}
        </motion.h2>
        <div className={styles.stepsGrid}>
          {howItWorks.steps.map((s, i) => (
            <motion.div
              key={i}
              className={styles.stepCard}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
            >
              <div className={styles.stepNumber}>{s.number}</div>
              <h3 className={styles.stepTitle}>{s.title}</h3>
              <p className={styles.stepBody}>{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
