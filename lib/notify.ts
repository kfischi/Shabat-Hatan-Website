import type { LeadRecord } from './types'
import {
  isWhatsAppConfigured,
  sendGuideToCustomer,
  sendLeadToAradit,
} from './whatsapp'
import {
  isEmailConfigured,
  emailGuideToCustomer,
  emailLeadToAradit,
  guideUrl,
} from './email'

export type Channel = 'whatsapp' | 'email' | 'none'

export interface DeliveryResult {
  channel: Channel
  /** Human-readable outcome, written straight into the CRM sheet. */
  detail: string
}

export interface NotifyOutcome {
  customer: DeliveryResult
  aradit: DeliveryResult
}

const MAX_ATTEMPTS = 3
const BASE_DELAY_MS = 400

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Retries transient failures only. A misconfiguration or a rejected recipient
 * fails the same way every time, so retrying it just delays the fallback.
 */
function isRetryable(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err)
  if (/not configured|no email address/i.test(message)) return false
  // Resend/Twilio client errors (4xx) are permanent; 429 and 5xx are worth a retry.
  if (/responded 4(?!29)\d\d/.test(message)) return false
  return true
}

async function withRetry(label: string, fn: () => Promise<void>): Promise<void> {
  let lastError: unknown
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await fn()
      return
    } catch (err) {
      lastError = err
      if (!isRetryable(err) || attempt === MAX_ATTEMPTS) break
      const delay = BASE_DELAY_MS * 2 ** (attempt - 1)
      console.warn(`[notify] ${label} attempt ${attempt} failed, retrying in ${delay}ms`, err)
      await sleep(delay)
    }
  }
  throw lastError
}

/**
 * Walks the channel list in priority order and stops at the first success.
 * Every channel that errors is logged and then skipped, so a single broken
 * integration can never block the others.
 */
async function deliver(
  label: string,
  candidates: Array<{ channel: Channel; available: boolean; send: () => Promise<void> }>
): Promise<DeliveryResult> {
  const skipped: string[] = []

  for (const candidate of candidates) {
    if (!candidate.available) {
      skipped.push(`${candidate.channel}: לא מוגדר`)
      continue
    }
    try {
      await withRetry(`${label}/${candidate.channel}`, candidate.send)
      return { channel: candidate.channel, detail: `נשלח ב-${hebrewChannel(candidate.channel)}` }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      console.error(`[notify] ${label} via ${candidate.channel} failed`, err)
      skipped.push(`${candidate.channel}: ${message.slice(0, 120)}`)
    }
  }

  return { channel: 'none', detail: `לא נשלח — ${skipped.join(' | ') || 'אין ערוץ זמין'}` }
}

function hebrewChannel(channel: Channel): string {
  if (channel === 'whatsapp') return 'וואטסאפ'
  if (channel === 'email') return 'אימייל'
  return 'ללא'
}

/**
 * Fans the paid-lead notifications out across every configured channel.
 * Never throws: the caller has already taken the customer's money, so a
 * delivery problem must be recorded rather than surfaced as a failed webhook.
 */
export async function notifyPaidLead(lead: LeadRecord): Promise<NotifyOutcome> {
  const url = guideUrl()

  const [customer, aradit] = await Promise.all([
    deliver('guide-to-customer', [
      {
        channel: 'whatsapp',
        available: isWhatsAppConfigured(),
        send: () => sendGuideToCustomer(lead, url),
      },
      {
        channel: 'email',
        available: isEmailConfigured() && Boolean(lead.email),
        send: () => emailGuideToCustomer(lead, url),
      },
    ]),
    deliver('lead-to-aradit', [
      {
        channel: 'whatsapp',
        available: isWhatsAppConfigured(),
        send: () => sendLeadToAradit(lead),
      },
      {
        channel: 'email',
        available: isEmailConfigured() && Boolean(process.env.ARADIT_EMAIL),
        send: () => emailLeadToAradit(lead),
      },
    ]),
  ])

  return { customer, aradit }
}
