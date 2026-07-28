import type { LeadRecord } from './types'
import { brand } from './config'

/** The lead summary Aradit reads, shared by every message we send her. */
function buildAraditSummary(lead: LeadRecord): string {
  return [
    'ליד חדש שולם — Multibrawn שבת חתן',
    `שם: ${lead.contactName} | טלפון: ${lead.phone}`,
    lead.email ? `אימייל: ${lead.email}` : null,
    lead.coupleNames ? `חתן וכלה: ${lead.coupleNames}` : null,
    `תאריך מבוקש: ${lead.weddingDate}${lead.altDate ? ` (חלופי: ${lead.altDate})` : ''}`,
    `אורחים: ${lead.guestsCount}${lead.roomsCount ? ` | חדרים: ${lead.roomsCount}` : ''}`,
    `אזור: ${lead.region}`,
    lead.kashrutLevel ? `כשרות: ${lead.kashrutLevel}` : null,
    lead.prayerNusach ? `נוסח: ${lead.prayerNusach}` : null,
    lead.venueBudget ? `תקציב מתחם: ${lead.venueBudget}` : null,
    lead.priorities ? `עדיפויות: ${lead.priorities}` : null,
    lead.answerDeadline ? `צריכים תשובה עד: ${lead.answerDeadline}` : null,
    lead.notes ? `הערות: ${lead.notes}` : null,
    `מזהה תשלום: ${lead.paymentId ?? '-'}`,
  ]
    .filter(Boolean)
    .join('\n')
}

const RESEND_ENDPOINT = 'https://api.resend.com/emails'

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.FROM_EMAIL)
}

interface SendArgs {
  to: string
  subject: string
  html: string
  replyTo?: string
}

async function sendEmail({ to, subject, html, replyTo }: SendArgs): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.FROM_EMAIL
  if (!apiKey || !from) throw new Error('RESEND_API_KEY / FROM_EMAIL are not configured')

  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, subject, html, reply_to: replyTo }),
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`Resend responded ${res.status}: ${detail.slice(0, 300)}`)
  }
}

function layout(bodyHtml: string): string {
  return `<!doctype html>
<html lang="he" dir="rtl">
<body style="margin:0;padding:24px;background:#f3ecfd;font-family:system-ui,'Segoe UI',Arial,sans-serif;color:#1a0b2e;">
  <div style="max-width:560px;margin:0 auto;background:#fff;border-radius:20px;padding:32px;">
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid #e7def7;margin:28px 0 16px;">
    <p style="font-size:12px;color:#66557e;margin:0;">Multibrawn · שבתות חתן · מתחמי אירוח · MultiGive</p>
  </div>
</body>
</html>`
}

export async function emailGuideToCustomer(lead: LeadRecord, guideUrl: string): Promise<void> {
  if (!lead.email) throw new Error('lead has no email address')

  await sendEmail({
    to: lead.email,
    subject: 'המדריך לשבת חתן — Multibrawn',
    replyTo: process.env.ARDIT_EMAIL,
    html: layout(`
      <h1 style="font-size:24px;margin:0 0 16px;">היי ${escapeHtml(lead.contactName)}, תודה! 🎉</h1>
      <p style="font-size:16px;line-height:1.7;color:#66557e;margin:0 0 24px;">
        הנה המדריך לשבת חתן שהבטחנו — מה באמת עולה, מה שוכחים להזמין ואיפה מפסידים כסף.
      </p>
      <p style="margin:0 0 24px;">
        <a href="${guideUrl}" style="display:inline-block;background:#ff0090;color:#fff;text-decoration:none;padding:14px 28px;border-radius:100px;font-weight:600;">
          לקריאת המדריך
        </a>
      </p>
      <p style="font-size:15px;line-height:1.7;color:#66557e;margin:0;">
        ערדית תחזור אליכם עם הצעות מותאמות בהקדם. אם יש שאלה בינתיים, אפשר להשיב למייל הזה.
      </p>
    `),
  })
}

export async function emailLeadToAradit(lead: LeadRecord): Promise<void> {
  const to = process.env.ARDIT_EMAIL
  if (!to) throw new Error('ARDIT_EMAIL is not configured')

  const summary = escapeHtml(buildAraditSummary(lead))
  const waLink = `https://wa.me/${lead.phone.replace(/\D/g, '').replace(/^0/, '972')}`

  await sendEmail({
    to,
    subject: `ליד חדש ששילם — ${lead.contactName}`,
    replyTo: lead.email || undefined,
    html: layout(`
      <h1 style="font-size:22px;margin:0 0 16px;">ליד חדש שולם</h1>
      <pre style="font-family:inherit;font-size:15px;line-height:1.8;color:#1a0b2e;white-space:pre-wrap;margin:0 0 24px;">${summary}</pre>
      <p style="margin:0;">
        <a href="${waLink}" style="display:inline-block;background:#25d366;color:#fff;text-decoration:none;padding:12px 24px;border-radius:100px;font-weight:600;">
          לפתוח וואטסאפ עם ${escapeHtml(lead.contactName)}
        </a>
      </p>
    `),
  })
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * The free lead-magnet guide for the questionnaire funnel. This is the public
 * interactive guide — not the paid operational guide, which lives behind the
 * token-gated `guide` function and is never linked from here.
 */
export function guideUrl(): string {
  return process.env.GUIDE_URL || `${brand.siteUrl}/guide`
}
