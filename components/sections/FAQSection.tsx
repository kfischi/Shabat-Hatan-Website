'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { faqs } from '@/lib/config'
import styles from './Sections.module.css'

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section className={styles.faqSection} id="faq" aria-labelledby="faq-title">
      <div className={styles.container}>
        <motion.h2
          id="faq-title"
          className={styles.sectionTitle}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          שאלות נפוצות
        </motion.h2>
        <div className={styles.faqList} role="list">
          {faqs.map((f, i) => (
            <motion.div
              key={i}
              className={styles.faqItem}
              role="listitem"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
            >
              <button
                className={styles.faqQ}
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                type="button"
              >
                {f.q}
                <span aria-hidden="true">{open === i ? '▲' : '▼'}</span>
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    className={styles.faqA}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {f.a}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
