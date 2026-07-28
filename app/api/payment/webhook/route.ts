import { NextRequest, NextResponse } from 'next/server'
import { parseGrowWebhook, isGrowPaymentSuccessful } from '@/lib/grow'
import { getLeadByRow, updateLeadPaymentStatus, updateLeadDelivery } from '@/lib/googleSheets'
import { notifyPaidLead } from '@/lib/notify'

export async function POST(req: NextRequest) {
  try {
    const text = await req.text()
    const payload = parseGrowWebhook(new URLSearchParams(text))

    let row = -1
    try {
      const decoded = JSON.parse(Buffer.from(payload.cField1 ?? '', 'base64').toString('utf-8'))
      row = Number(decoded.row)
    } catch {
      console.error('[payment-webhook] could not decode cField1', payload.cField1)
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
    if (!lead) {
      console.error('[payment-webhook] paid lead row not readable', row)
      return NextResponse.json({ ok: true })
    }

    const paidLead = { ...lead, paymentStatus: 'paid' as const, paymentId: payload.transactionId }
    const outcome = await notifyPaidLead(paidLead)

    // Recording the outcome must never fail the webhook — GROW would retry a
    // non-2xx and we would notify the customer twice.
    try {
      await updateLeadDelivery(row, outcome.customer.detail, outcome.aradit.detail)
    } catch (err) {
      console.error('[payment-webhook] could not record delivery status', err)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[payment-webhook]', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
