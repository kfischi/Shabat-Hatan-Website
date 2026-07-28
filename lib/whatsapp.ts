import twilio from 'twilio'
import type { LeadRecord } from './types'

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  if (!sid || !token) {
    throw new Error('TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN are not configured')
  }
  return twilio(sid, token)
}

function toWhatsAppAddress(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  const intl = digits.startsWith('0') ? `972${digits.slice(1)}` : digits
  return `whatsapp:+${intl}`
}

export async function sendGuideToCustomer(lead: LeadRecord): Promise<void> {
  const from = process.env.TWILIO_WHATSAPP_FROM
  const guideUrl = process.env.GUIDE_PDF_URL
  if (!from) throw new Error('TWILIO_WHATSAPP_FROM is not configured')
  if (!guideUrl) throw new Error('GUIDE_PDF_URL is not configured')

  const client = getClient()
  await client.messages.create({
    from: `whatsapp:${from}`,
    to: toWhatsAppAddress(lead.phone),
    body: `היי ${lead.contactName}, תודה שמילאתם את הפרטים! 🎉\n\nמצורף המדריך לשבת חתן שהבטחנו — הכל על מה שבאמת עולה, מה שוכחים להזמין ואיך לא מפסידים כסף.\n\nערדית תחזור אליכם תוך 5 ימי עסקים עם הצעות מותאמות.`,
    mediaUrl: [guideUrl],
  })
}

export async function sendLeadToAradit(lead: LeadRecord): Promise<void> {
  const from = process.env.TWILIO_WHATSAPP_FROM
  const araditNumber = process.env.ARADIT_WHATSAPP_NUMBER || '972523983394'
  if (!from) throw new Error('TWILIO_WHATSAPP_FROM is not configured')

  const client = getClient()
  const lines = [
    `ליד חדש שולם — Multibrawn שבת חתן`,
    `שם: ${lead.contactName} | טלפון: ${lead.phone}`,
    lead.email ? `אימייל: ${lead.email}` : null,
    lead.coupleNames ? `חתן וכלה: ${lead.coupleNames}` : null,
    `תאריך מבוקש: ${lead.weddingDate}${lead.altDate ? ` (חלופי: ${lead.altDate})` : ''}`,
    `אורחים: ${lead.guestsCount}${lead.roomsCount ? ` | חדרים: ${lead.roomsCount}` : ''}`,
    `אזור: ${lead.region}`,
    lead.kashrutLevel ? `כשרות: ${lead.kashrutLevel}` : null,
    lead.venueBudget ? `תקציב מתחם: ${lead.venueBudget}` : null,
    lead.priorities ? `עדיפויות: ${lead.priorities}` : null,
    lead.notes ? `הערות: ${lead.notes}` : null,
    `מזהה תשלום: ${lead.paymentId ?? '-'}`,
  ].filter(Boolean)

  await client.messages.create({
    from: `whatsapp:${from}`,
    to: toWhatsAppAddress(araditNumber),
    body: lines.join('\n'),
  })
}
