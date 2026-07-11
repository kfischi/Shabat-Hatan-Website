'use client'
import { useState, useRef } from 'react'
import styles from './Chat.module.css'

interface Props {
  onSend: (text: string) => void
  disabled?: boolean
  placeholder?: string
}

export default function ChatInput({ onSend, disabled, placeholder = 'כתבו הודעה…' }: Props) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = () => {
    const t = value.trim()
    if (!t || disabled) return
    onSend(t)
    setValue('')
    inputRef.current?.focus()
  }

  return (
    <div className={styles.inputRow}>
      <input
        ref={inputRef}
        className={styles.input}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="הקלד הודעה"
        dir="rtl"
      />
      <button
        className={styles.sendBtn}
        onClick={submit}
        disabled={disabled || !value.trim()}
        aria-label="שלח"
        type="button"
      >
        ↩
      </button>
    </div>
  )
}
