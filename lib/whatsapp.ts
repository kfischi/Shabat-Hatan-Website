import twilio from 'twilio'
import type { LeadRecord } from './types'
import { brand } from './config'

export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_WHATSAPP_FROM
  )
}

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  if (!sid || !token) {
    throw new Error('TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN are not configured')
  }
  return twilio(sid, token)
}

/** Normalises an Israeli or already-international number to a whatsapp: address. */
export function toWhatsAppAddress(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  const intl = digits.startsWith('0') ? `972${digits.slice(1)}` : digits
  return `whatsapp:+${intl}`
}

export function araditNumber(): string {
  return process.env.ARADIT_WHATSAPP_NUMBER || brand.whatsappNumber
}

export async function sendGuideToCustomer(lead: LeadRecord, guideUrl: string): Promise<void> {
  const from = process.env.TWILIO_WHATSAPP_FROM
  if (!from) throw new Error('TWILIO_WHATSAPP_FROM is not configured')

  const client = getClient()
  await client.messages.create({
    from: `whatsapp:${from}`,
    to: toWhatsAppAddress(lead.phone),
    body: `היי ${lead.contactName}, תודה שמילאתם את הפרטים! 🎉\n\nהנה המדריך לשבת חתן שהבטחנו — מה באמת עולה, מה שוכחים להזמין ואיפה מפסידים כסף:\n${guideUrl}\n\nערדית תחזור אליכם עם הצעות מותאמות בהקדם.`,
  })
}

export async function sendLeadToAradit(lead: LeadRecord): Promise<void> {
  const from = process.env.TWILIO_WHATSAPP_FROM
  if (!from) throw new Error('TWILIO_WHATSAPP_FROM is not configured')

  const client = getClient()
  await client.messages.create({
    from: `whatsapp:${from}`,
    to: toWhatsAppAddress(araditNumber()),
    body: buildAraditSummary(lead),
  })
}

/** Shared by every channel so Aradit sees an identical summary regardless of transport. */
export function buildAraditSummary(lead: LeadRecord): string {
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
