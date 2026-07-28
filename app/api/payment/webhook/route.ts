import { NextRequest, NextResponse } from 'next/server'
import { parseGrowWebhook, isGrowPaymentSuccessful } from '@/lib/grow'
import { getLeadByRow, updateLeadPaymentStatus } from '@/lib/googleSheets'
import { sendGuideToCustomer, sendLeadToAradit } from '@/lib/whatsapp'

export async function POST(req: NextRequest) {
  try {
    const text = await req.text()
    const params = new URLSearchParams(text)
    const payload = parseGrowWebhook(params)

    let row = -1
    try {
      const decoded = JSON.parse(Buffer.from(payload.cField1 ?? '', 'base64').toString('utf-8'))
      row = Number(decoded.row)
    } catch {
      return NextResponse.json({ ok: false, error: 'invalid cField1' }, { status: 400 })
    }

    if (!row || row < 1) {
      return NextResponse.json({ ok: false, error: 'missing row reference' }, { status: 400 })
    }

    if (!isGrowPaymentSuccessful(payload)) {
      await updateLeadPaymentStatus(row, 'failed', payload.transactionId)
      return NextResponse.json({ ok: true })
    }

    await updateLeadPaymentStatus(row, 'paid', payload.transactionId)

    const lead = await getLeadByRow(row)
    if (lead) {
      const paidLead = { ...lead, paymentStatus: 'paid' as const, paymentId: payload.transactionId }
      const results = await Promise.allSettled([sendGuideToCustomer(paidLead), sendLeadToAradit(paidLead)])
      results.forEach((r) => {
        if (r.status === 'rejected') console.error('[payment-webhook] whatsapp send failed', r.reason)
      })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[payment-webhook]', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
