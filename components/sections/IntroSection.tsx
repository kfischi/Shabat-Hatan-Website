'use client'
import { motion } from 'framer-motion'
import { intro } from '@/lib/config'
import styles from './Sections.module.css'

export default function IntroSection() {
  return (
    <section className={styles.intro} id="about" aria-labelledby="intro-title">
      <div className={styles.container}>
        <motion.h2
          id="intro-title"
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {intro.title}
        </motion.h2>
        <motion.div
          className={styles.introBody}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {intro.body.map((p, i) => <p key={i}>{p}</p>)}
        </motion.div>
      </div>
    </section>
  )
}
