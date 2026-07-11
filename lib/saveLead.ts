import type { BotState } from './types'

export async function saveLead(answers: BotState['answers']): Promise<void> {
  try {
    await fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers, source: 'chatbot', ts: Date.now() }),
    })
  } catch {
    // שמירת ליד היא best-effort — לא חוסמים את המשתמש
  }
}
