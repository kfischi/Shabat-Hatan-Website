import { NextRequest, NextResponse } from 'next/server'
import { appendLead } from '@/lib/googleSheets'
import { createSeriousnessFeePayment } from '@/lib/grow'
import type { LeadRecord, QuestionnaireData } from '@/lib/types'

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as QuestionnaireData

    if (!body.contactName || !body.phone || !body.weddingDate || !body.agreedToTerms) {
      return NextResponse.json({ ok: false, error: 'חסרים פרטי חובה' }, { status: 400 })
    }

    const lead: LeadRecord = {
      ...body,
      createdAt: new Date().toISOString(),
      paymentStatus: 'pending',
    }

    const rowNumber = await appendLead(lead)

    const origin = req.nextUrl.origin
    const customData = Buffer.from(
      JSON.stringify({ row: rowNumber, phone: lead.phone, name: lead.contactName, email: lead.email })
    ).toString('base64')

    const paymentUrl = await createSeriousnessFeePayment({
      customData,
      fullName: lead.contactName,
      phone: lead.phone,
      email: lead.email,
      successUrl: `${origin}/thank-you`,
      cancelUrl: `${origin}/?payment=cancelled`,
      notifyUrl: `${origin}/api/payment/webhook`,
    })

    return NextResponse.json({ ok: true, paymentUrl })
  } catch (err) {
    console.error('[lead]', err)
    const message = err instanceof Error ? err.message : 'שגיאה בשרת'
    return NextResponse.json({ ok: false, error: message }, { status: 500 })
  }
}
