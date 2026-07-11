'use client'
import { useEffect, useRef } from 'react'
import type { ChatMessage } from '@/lib/types'
import styles from './Chat.module.css'

interface Props {
  messages: ChatMessage[]
  isTyping: boolean
}

export default function MessageList({ messages, isTyping }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <div className={styles.messageList} role="log" aria-live="polite" aria-label="שיחה">
      {messages.map((m) => (
        <div key={m.id} className={m.role === 'bot' ? styles.bubbleBot : styles.bubbleUser}>
          {m.text.split('\n').map((line, i) => (
            <span key={i}>{line}{i < m.text.split('\n').length - 1 && <br />}</span>
          ))}
        </div>
      ))}
      {isTyping && (
        <div className={styles.bubbleBot} aria-label="הבוט מקליד">
          <span className={styles.typingDot} />
          <span className={styles.typingDot} />
          <span className={styles.typingDot} />
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  )
}
