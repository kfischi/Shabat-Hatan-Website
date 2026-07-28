import type { LeadRecord } from './types'
import {
  isEmailConfigured,
  emailGuideToCustomer,
  emailLeadToAradit,
  guideUrl,
} from './email'

export type Channel = 'email' | 'none'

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
 * fails the same way every time, so retrying it just delays the outcome.
 */
function isRetryable(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err)
  if (/not configured|no email address/i.test(message)) return false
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

async function deliver(
  label: string,
  available: boolean,
  send: () => Promise<void>
): Promise<DeliveryResult> {
  if (!available) return { channel: 'none', detail: 'לא נשלח — אימייל לא מוגדר' }

  try {
    await withRetry(label, send)
    return { channel: 'email', detail: 'נשלח באימייל' }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[notify] ${label} failed`, err)
    return { channel: 'none', detail: `לא נשלח — ${message.slice(0, 120)}` }
  }
}

/**
 * Notifies both parties about a paid lead. WhatsApp is deliberately not
 * automated: Aradit sends it by hand from the wa.me link in her alert email.
 *
 * Never throws — the caller has already taken the customer's money, so a
 * delivery problem must be recorded rather than surfaced as a failed webhook.
 */
export async function notifyPaidLead(lead: LeadRecord): Promise<NotifyOutcome> {
  const url = guideUrl()

  const [customer, aradit] = await Promise.all([
    deliver(
      'guide-to-customer',
      isEmailConfigured() && Boolean(lead.email),
      () => emailGuideToCustomer(lead, url)
    ),
    deliver(
      'lead-to-aradit',
      isEmailConfigured() && Boolean(process.env.ARDIT_EMAIL),
      () => emailLeadToAradit(lead)
    ),
  ])

  return { customer, aradit }
}
