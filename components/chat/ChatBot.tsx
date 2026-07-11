'use client'
import { useReducer, useEffect, useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  botReducer,
  initialBotState,
  QUICK_REPLIES,
  nextStep,
  botMessageForStep,
  buildWhatsAppUrl,
  getAnswerKey,
} from '@/lib/botEngine'
import { saveLead } from '@/lib/saveLead'
import { brand } from '@/lib/config'
import MessageList from './MessageList'
import QuickReplies from './QuickReplies'
import ChatInput from './ChatInput'
import styles from './Chat.module.css'

const TYPING_DELAY = 800

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [state, dispatch] = useReducer(botReducer, initialBotState)
  const [inputDisabled, setInputDisabled] = useState(false)

  // Auto-open after 15s (once per session)
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (sessionStorage.getItem('mb-chat-opened')) return
    const t = setTimeout(() => {
      setOpen(true)
      sessionStorage.setItem('mb-chat-opened', '1')
    }, 15000)
    return () => clearTimeout(t)
  }, [])

  // Listen for remote open event
  useEffect(() => {
    const handler = () => setOpen(true)
    window.addEventListener('chatbot:open', handler)
    return () => window.removeEventListener('chatbot:open', handler)
  }, [])

  const sendBotMessage = useCallback((text: string, delay = TYPING_DELAY) => {
    dispatch({ type: 'SET_TYPING', value: true })
    setTimeout(() => {
      dispatch({ type: 'BOT_MESSAGE', text })
    }, delay)
  }, [])

  const handleUserInput = useCallback(
    (label: string) => {
      if (state.step === 'done') return

      // Save user message
      dispatch({ type: 'USER_MESSAGE', text: label })

      // Save answer
      const key = getAnswerKey(state.step)
      if (key) dispatch({ type: 'SAVE_ANSWER', key, value: label })

      const next = nextStep(state.step)
      dispatch({ type: 'NEXT_STEP', step: next })

      if (next === 'done') {
        // Trigger lead save + show WA button
        const updatedAnswers = { ...state.answers, ...(key ? { [key]: label } : {}) }
        saveLead(updatedAnswers)
        dispatch({ type: 'SET_TYPING', value: true })
        setTimeout(() => {
          dispatch({
            type: 'BOT_MESSAGE',
            text: `תודה ${updatedAnswers.name ?? ''}! ערדית תחזור אליכם עם 2-3 מתחמים מותאמים בדיוק לצרכים שלכם 🌸\nלחצו על הכפתור למטה כדי לפתוח שיחה בוואטסאפ:`,
          })
        }, TYPING_DELAY)
      } else {
        const msg = botMessageForStep(next)
        sendBotMessage(msg.text)
      }
    },
    [state.step, state.answers, sendBotMessage]
  )

  const currentReplies = state.step !== 'done' ? QUICK_REPLIES[state.step] ?? [] : []
  const waUrl = buildWhatsAppUrl(state.answers, brand.whatsappNumber)

  return (
    <>
      {/* Launcher */}
      <button
        className={styles.launcher}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'סגור צ\'אט' : 'פתח צ\'אט — מצא מתחם לשבת חתן'}
        type="button"
      >
        {open ? '✕' : '💬'}
        {!open && <span className={styles.badge} aria-hidden="true" />}
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.panel}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.22 }}
          >
            {/* Header */}
            <div className={styles.header}>
              <div>
                <div className={styles.headerTitle}>Multibrawn שבת חתן 🌸</div>
                <div className={styles.headerSub}>ערדית חוזרת תוך 24 שעות</div>
              </div>
              <button className={styles.closeBtn} onClick={() => setOpen(false)} aria-label="סגור">✕</button>
            </div>

            {/* Messages */}
            <MessageList messages={state.messages} isTyping={state.isTyping} />

            {/* Done state — WA button */}
            {state.step === 'done' && !state.isTyping && (
              <div className={styles.doneBox}>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.waBtn}
                >
                  💬 המשיכו לוואטסאפ עם ערדית
                </a>
              </div>
            )}

            {/* Quick replies */}
            {state.step !== 'done' && !state.isTyping && (
              <QuickReplies
                replies={currentReplies}
                onSelect={handleUserInput}
                disabled={inputDisabled}
              />
            )}

            {/* Free text for name / phone */}
            {(state.step === 'collect_name' || state.step === 'collect_phone') && !state.isTyping && (
              <ChatInput
                onSend={handleUserInput}
                disabled={inputDisabled}
                placeholder={state.step === 'collect_name' ? 'שמכם…' : 'מספר טלפון / וואטסאפ…'}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
