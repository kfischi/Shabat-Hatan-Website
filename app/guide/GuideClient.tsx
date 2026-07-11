'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GUIDE_STEPS, GUIDE_PHASES } from '@/lib/guide-data'
import { brand } from '@/lib/config'
import styles from './Guide.module.css'

const STORAGE_KEY = 'mb-shabbat-progress'
const FREE_COUNT = 7

function loadProgress(): Set<number> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw) as number[]) : new Set()
  } catch {
    return new Set()
  }
}

function saveProgress(done: Set<number>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...done]))
}

export default function GuideClient() {
  const [done, setDone] = useState<Set<number>>(new Set())
  const [showGate, setShowGate] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setDone(loadProgress())
    setMounted(true)
  }, [])

  const toggle = (n: number, isFree: boolean) => {
    if (!isFree) { setShowGate(true); return }
    const next = new Set(done)
    next.has(n) ? next.delete(n) : next.add(n)
    setDone(next)
    saveProgress(next)
  }

  const freeSteps = GUIDE_STEPS.filter((s) => s.isFree)
  const freeDone = freeSteps.filter((s) => done.has(s.number)).length
  const progress = Math.round((freeDone / FREE_COUNT) * 100)

  const waUrl = `https://wa.me/${brand.whatsappNumber}?text=${encodeURIComponent('היי ערדית, רוצה לקבל את המדריך המלא לשבת חתן 🌸')}`

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <a href="/" className={styles.backLink}>← חזרה לאתר</a>
        <h1 className={styles.title}>המדריך המלא לשבת חתן</h1>
        <p className={styles.subtitle}>
          25 שלבים מעשיים שיהפכו את שבת החתן שלכם לחוויה בלתי נשכחת
        </p>

        {/* Progress bar */}
        {mounted && (
          <div className={styles.progressWrap}>
            <div className={styles.progressLabel}>
              {freeDone}/{FREE_COUNT} שלבים חינם הושלמו
            </div>
            <div className={styles.progressBar}>
              <motion.div
                className={styles.progressFill}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Steps by phase */}
      <div className={styles.content}>
        {GUIDE_PHASES.map((phase) => {
          const phaseSteps = GUIDE_STEPS.filter((s) => s.phase === phase.number)
          return (
            <div key={phase.number} className={styles.phase}>
              <div className={styles.phaseHeader}>
                <span className={styles.phaseNum}>{phase.number}</span>
                <h2 className={styles.phaseTitle}>{phase.title}</h2>
              </div>

              <div className={styles.stepList}>
                {phaseSteps.map((step, i) => {
                  const isDone = done.has(step.number)
                  const isLocked = !step.isFree

                  return (
                    <motion.div
                      key={step.number}
                      className={`${styles.stepCard} ${isDone ? styles.stepDone : ''} ${isLocked ? styles.stepLocked : ''}`}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <button
                        className={styles.stepCheck}
                        onClick={() => toggle(step.number, step.isFree)}
                        aria-label={isDone ? `סמן שלב ${step.number} כלא הושלם` : `סמן שלב ${step.number} כהושלם`}
                        type="button"
                      >
                        {isLocked ? '🔒' : isDone ? '✓' : step.number}
                      </button>
                      <div className={styles.stepContent}>
                        <h3 className={styles.stepTitle}>{step.title}</h3>
                        {isLocked ? (
                          <p className={styles.stepLockText}>
                            השלם את 7 השלבים החינמיים וקבל גישה למדריך המלא דרך וואטסאפ
                          </p>
                        ) : (
                          <p className={styles.stepHook}>{step.hook}</p>
                        )}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Premium Gate Modal */}
      <AnimatePresence>
        {showGate && (
          <motion.div
            className={styles.gateOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGate(false)}
          >
            <motion.div
              className={styles.gateBox}
              initial={{ scale: 0.92, y: 32 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className={styles.gateClose} onClick={() => setShowGate(false)} type="button">✕</button>
              <div className={styles.gateIcon}>🌸</div>
              <h2 className={styles.gateTitle}>רוצים את המדריך המלא?</h2>
              <p className={styles.gateText}>
                18 השלבים הנוספים כוללים ניהול משברים, תקציב חכם, יחס אישי לאורחים ועוד — כל מה שצריך לשבת חתן מושלמת.
              </p>
              <p className={styles.gateText}>
                שלחו לנו הודעה בוואטסאפ וערדית תשלח את המדריך המלא.
              </p>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className={styles.gateBtn}>
                💬 קבלו את המדריך המלא
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
