'use client'
import { motion } from 'framer-motion'
import { kashrut } from '@/lib/config'
import styles from './Sections.module.css'

export default function KashrutSection() {
  return (
    <section className={styles.kashrut} id="details" aria-labelledby="ka-title">
      <div className={styles.container}>
        <motion.h2
          id="ka-title"
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {kashrut.title}
        </motion.h2>
        <div className={styles.kaGrid}>
          {kashrut.items.map((item, i) => (
            <motion.div
              key={i}
              className={styles.kaCard}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <div className={styles.kaIcon}>{item.icon}</div>
              <h3 className={styles.kaTitle}>{item.title}</h3>
              <p className={styles.kaBody}>{item.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
