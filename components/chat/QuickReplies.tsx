'use client'
import type { QuickReply } from '@/lib/types'
import styles from './Chat.module.css'

interface Props {
  replies: QuickReply[]
  onSelect: (label: string) => void
  disabled?: boolean
}

export default function QuickReplies({ replies, onSelect, disabled }: Props) {
  if (!replies.length) return null
  return (
    <div className={styles.quickReplies} role="group" aria-label="תשובות מהירות">
      {replies.map((r) => (
        <button
          key={r.label}
          className={styles.quickReply}
          onClick={() => onSelect(r.label)}
          disabled={disabled}
          type="button"
        >
          {r.label}
        </button>
      ))}
    </div>
  )
}
