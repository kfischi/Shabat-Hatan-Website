const GROW_BASE_URL =
  process.env.GROW_ENV === 'production'
    ? 'https://secure.meshulam.co.il/api/light/server/1000/createPaymentProcess'
    : 'https://sandbox.meshulam.co.il/api/light/server/1000/createPaymentProcess'

const SERIOUSNESS_FEE_ILS = 50

interface CreatePaymentArgs {
  customData: string
  fullName: string
  phone: string
  email?: string
  successUrl: string
  cancelUrl: string
  notifyUrl: string
}

interface GrowCreateResponse {
  status: number
  err?: { message?: string }
  data?: {
    url: string
    processId: string
    processToken: string
  }
}

export async function createSeriousnessFeePayment(args: CreatePaymentArgs): Promise<string> {
  const userId = process.env.GROW_USER_ID
  const pageCode = process.env.GROW_PAGE_CODE
  if (!userId || !pageCode) {
    throw new Error('GROW_USER_ID / GROW_PAGE_CODE are not configured')
  }

  const body = new URLSearchParams({
    userId,
    pageCode,
    sum: String(SERIOUSNESS_FEE_ILS),
    description: 'דמי רצינות - Multibrawn שבת חתן',
    fullName: args.fullName,
    phone: args.phone,
    email: args.email ?? '',
    cField1: args.customData,
    successUrl: args.successUrl,
    cancelUrl: args.cancelUrl,
    notifyUrl: args.notifyUrl,
  })

  const res = await fetch(GROW_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })

  const json = (await res.json()) as GrowCreateResponse
  if (json.status !== 1 || !json.data?.url) {
    throw new Error(json.err?.message || 'GROW payment creation failed')
  }
  return json.data.url
}

export interface GrowWebhookPayload {
  processId?: string
  processToken?: string
  status?: string
  transactionId?: string
  sum?: string
  cField1?: string
}

export function parseGrowWebhook(formData: URLSearchParams): GrowWebhookPayload {
  return {
    processId: formData.get('processId') ?? undefined,
    processToken: formData.get('processToken') ?? undefined,
    status: formData.get('status') ?? undefined,
    transactionId: formData.get('transactionId') ?? undefined,
    sum: formData.get('sum') ?? undefined,
    cField1: formData.get('cField1') ?? undefined,
  }
}

export function isGrowPaymentSuccessful(payload: GrowWebhookPayload): boolean {
  return payload.status === '1' || payload.status === 'success'
}
