import { google } from 'googleapis'
import type { LeadRecord } from './types'

const SHEET_NAME = 'לידים'

const HEADERS = [
  'תאריך פנייה',
  'סטטוס תשלום',
  'שם איש קשר',
  'טלפון',
  'אימייל',
  'שם חתן וכלה',
  'תאריך שבת מבוקש',
  'תאריך חלופי',
  'מספר אורחים',
  'מספר חדרים',
  'אזור',
  'רמת כשרות',
  'נוסח תפילה',
  'בית כנסת בתוך המתחם',
  'חדר אוכל פרטי',
  'דרישות נוספות',
  'מתנות לחדרים',
  'מיתוג ומזכרות',
  'תקציב מתנות',
  'קייטרינג - סוג הגשה',
  'שירות',
  'מוזיקה ותפילה',
  'משגיח כשרות',
  'אירועים נלווים',
  'תקציב מתחם',
  'עדיפויות',
  'מועד יעד למענה',
  'הערות',
  'מזהה תשלום',
  'מדריך נשלח ללקוח',
  'התראה לערדית',
]

/** 1-based column indices, kept next to HEADERS so they cannot drift apart. */
const COL = {
  paymentStatus: HEADERS.indexOf('סטטוס תשלום') + 1,
  paymentId: HEADERS.indexOf('מזהה תשלום') + 1,
  guideDelivery: HEADERS.indexOf('מדריך נשלח ללקוח') + 1,
  araditDelivery: HEADERS.indexOf('התראה לערדית') + 1,
} as const

/** Converts a 1-based column index to its A1 letter(s). */
function colLetter(index: number): string {
  let n = index
  let letters = ''
  while (n > 0) {
    const rem = (n - 1) % 26
    letters = String.fromCharCode(65 + rem) + letters
    n = Math.floor((n - 1) / 26)
  }
  return letters
}

const LAST_COL = colLetter(HEADERS.length)

function getAuth() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  if (!email || !key) {
    throw new Error('Google service account credentials are not configured')
  }
  return new google.auth.JWT({
    email,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
}

async function getSheetsClient() {
  const auth = getAuth()
  return google.sheets({ version: 'v4', auth })
}

async function ensureSheetFormatted(sheetId: string) {
  const sheets = await getSheetsClient()

  const meta = await sheets.spreadsheets.get({ spreadsheetId: sheetId })
  let sheet = meta.data.sheets?.find((s) => s.properties?.title === SHEET_NAME)

  if (!sheet) {
    const addRes = await sheets.spreadsheets.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: SHEET_NAME } } }],
      },
    })
    sheet = addRes.data.replies?.[0]?.addSheet as typeof sheet
  }

  const sheetGridId = sheet?.properties?.sheetId
  if (sheetGridId == null) return

  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!A1`,
    valueInputOption: 'RAW',
    requestBody: { values: [HEADERS] },
  })

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: sheetId,
    requestBody: {
      requests: [
        {
          repeatCell: {
            range: { sheetId: sheetGridId, startRowIndex: 0, endRowIndex: 1 },
            cell: {
              userEnteredFormat: {
                backgroundColor: { red: 0.42, green: 0.24, blue: 0.86 },
                textFormat: {
                  bold: true,
                  foregroundColor: { red: 1, green: 1, blue: 1 },
                },
                horizontalAlignment: 'RIGHT',
                verticalAlignment: 'MIDDLE',
              },
            },
            fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment)',
          },
        },
        {
          updateSheetProperties: {
            properties: {
              sheetId: sheetGridId,
              gridProperties: { frozenRowCount: 1 },
              rightToLeft: true,
            },
            fields: 'gridProperties.frozenRowCount,rightToLeft',
          },
        },
        {
          updateDimensionProperties: {
            range: { sheetId: sheetGridId, dimension: 'COLUMNS', startIndex: 0, endIndex: HEADERS.length },
            properties: { pixelSize: 150 },
            fields: 'pixelSize',
          },
        },
        {
          addConditionalFormatRule: {
            index: 0,
            rule: {
              ranges: [{ sheetId: sheetGridId, startColumnIndex: COL.paymentStatus - 1, endColumnIndex: COL.paymentStatus }],
              booleanRule: {
                condition: { type: 'TEXT_EQ', values: [{ userEnteredValue: 'שולם' }] },
                format: {
                  backgroundColor: { red: 0.78, green: 0.94, blue: 0.82 },
                  textFormat: { foregroundColor: { red: 0.05, green: 0.4, blue: 0.15 }, bold: true },
                },
              },
            },
          },
        },
        {
          addConditionalFormatRule: {
            index: 0,
            rule: {
              ranges: [{ sheetId: sheetGridId, startColumnIndex: COL.paymentStatus - 1, endColumnIndex: COL.paymentStatus }],
              booleanRule: {
                condition: { type: 'TEXT_EQ', values: [{ userEnteredValue: 'ממתין לתשלום' }] },
                format: {
                  backgroundColor: { red: 1, green: 0.95, blue: 0.78 },
                  textFormat: { foregroundColor: { red: 0.55, green: 0.4, blue: 0.02 }, bold: true },
                },
              },
            },
          },
        },
        {
          addConditionalFormatRule: {
            index: 0,
            rule: {
              ranges: [{ sheetId: sheetGridId, startColumnIndex: COL.paymentStatus - 1, endColumnIndex: COL.paymentStatus }],
              booleanRule: {
                condition: { type: 'TEXT_EQ', values: [{ userEnteredValue: 'נכשל' }] },
                format: {
                  backgroundColor: { red: 0.98, green: 0.82, blue: 0.82 },
                  textFormat: { foregroundColor: { red: 0.6, green: 0.08, blue: 0.08 }, bold: true },
                },
              },
            },
          },
        },
        // Any delivery cell that starts with "לא נשלח" needs Aradit's attention.
        {
          addConditionalFormatRule: {
            index: 0,
            rule: {
              ranges: [
                {
                  sheetId: sheetGridId,
                  startColumnIndex: COL.guideDelivery - 1,
                  endColumnIndex: COL.araditDelivery,
                },
              ],
              booleanRule: {
                condition: { type: 'TEXT_STARTS_WITH', values: [{ userEnteredValue: 'לא נשלח' }] },
                format: {
                  backgroundColor: { red: 0.98, green: 0.82, blue: 0.82 },
                  textFormat: { foregroundColor: { red: 0.6, green: 0.08, blue: 0.08 }, bold: true },
                },
              },
            },
          },
        },
        {
          addConditionalFormatRule: {
            index: 0,
            rule: {
              ranges: [
                {
                  sheetId: sheetGridId,
                  startColumnIndex: COL.guideDelivery - 1,
                  endColumnIndex: COL.araditDelivery,
                },
              ],
              booleanRule: {
                condition: { type: 'TEXT_STARTS_WITH', values: [{ userEnteredValue: 'נשלח' }] },
                format: {
                  backgroundColor: { red: 0.78, green: 0.94, blue: 0.82 },
                  textFormat: { foregroundColor: { red: 0.05, green: 0.4, blue: 0.15 } },
                },
              },
            },
          },
        },
      ],
    },
  })
}

function statusLabel(status: LeadRecord['paymentStatus']): string {
  if (status === 'paid') return 'שולם'
  if (status === 'failed') return 'נכשל'
  return 'ממתין לתשלום'
}

function rowFromLead(lead: LeadRecord): (string | number | boolean)[] {
  return [
    lead.createdAt,
    statusLabel(lead.paymentStatus),
    lead.contactName,
    lead.phone,
    lead.email ?? '',
    lead.coupleNames ?? '',
    lead.weddingDate,
    lead.altDate ?? '',
    lead.guestsCount,
    lead.roomsCount ?? '',
    lead.region,
    lead.kashrutLevel ?? '',
    lead.prayerNusach ?? '',
    lead.synagogueOnSite ?? '',
    lead.privateDiningRoom ?? '',
    lead.extraRequirements ?? '',
    lead.giftsForRooms ? 'כן' : 'לא',
    lead.giftsBranding ? 'כן' : 'לא',
    lead.giftsBudget ?? '',
    lead.cateringStyle ?? '',
    lead.cateringService ?? '',
    lead.musicPrayer ?? '',
    lead.kashrutSupervisor ?? '',
    lead.sideEvents ?? '',
    lead.venueBudget ?? '',
    lead.priorities ?? '',
    lead.answerDeadline ?? '',
    lead.notes ?? '',
    lead.paymentId ?? '',
    '',
    '',
  ]
}

export async function appendLead(lead: LeadRecord): Promise<number> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) throw new Error('GOOGLE_SHEET_ID is not configured')

  await ensureSheetFormatted(sheetId)

  const sheets = await getSheetsClient()
  const res = await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!A1`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [rowFromLead(lead)] },
  })

  const updatedRange = res.data.updates?.updatedRange ?? ''
  const match = updatedRange.match(/(\d+)(?::|$)/)
  return match ? Number(match[1]) : -1
}

export async function getLeadByRow(rowNumber: number): Promise<LeadRecord | null> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) throw new Error('GOOGLE_SHEET_ID is not configured')
  if (rowNumber < 1) return null

  const sheets = await getSheetsClient()
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!A${rowNumber}:${LAST_COL}${rowNumber}`,
  })
  const row = res.data.values?.[0]
  if (!row) return null

  const [
    createdAt,
    statusText,
    contactName,
    phone,
    email,
    coupleNames,
    weddingDate,
    altDate,
    guestsCount,
    roomsCount,
    region,
    kashrutLevel,
    prayerNusach,
    synagogueOnSite,
    privateDiningRoom,
    extraRequirements,
    giftsForRooms,
    giftsBranding,
    giftsBudget,
    cateringStyle,
    cateringService,
    musicPrayer,
    kashrutSupervisor,
    sideEvents,
    venueBudget,
    priorities,
    answerDeadline,
    notes,
    paymentId,
  ] = row

  return {
    createdAt: createdAt ?? '',
    paymentStatus: statusText === 'שולם' ? 'paid' : statusText === 'נכשל' ? 'failed' : 'pending',
    contactName: contactName ?? '',
    phone: phone ?? '',
    email: email ?? '',
    coupleNames: coupleNames ?? '',
    weddingDate: weddingDate ?? '',
    altDate: altDate ?? '',
    guestsCount: guestsCount ?? '',
    roomsCount: roomsCount ?? '',
    region: region ?? '',
    kashrutLevel: kashrutLevel ?? '',
    prayerNusach: prayerNusach ?? '',
    synagogueOnSite: synagogueOnSite ?? '',
    privateDiningRoom: privateDiningRoom ?? '',
    extraRequirements: extraRequirements ?? '',
    giftsForRooms: giftsForRooms === 'כן',
    giftsBranding: giftsBranding === 'כן',
    giftsBudget: giftsBudget ?? '',
    cateringStyle: cateringStyle ?? '',
    cateringService: cateringService ?? '',
    musicPrayer: musicPrayer ?? '',
    kashrutSupervisor: kashrutSupervisor ?? '',
    sideEvents: sideEvents ?? '',
    venueBudget: venueBudget ?? '',
    priorities: priorities ?? '',
    answerDeadline: answerDeadline ?? '',
    notes: notes ?? '',
    agreedToTerms: true,
    paymentId: paymentId ?? '',
  }
}

export async function updateLeadPaymentStatus(
  rowNumber: number,
  status: LeadRecord['paymentStatus'],
  paymentId?: string
): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) throw new Error('GOOGLE_SHEET_ID is not configured')
  if (rowNumber < 1) return

  const sheets = await getSheetsClient()
  const statusCol = colLetter(COL.paymentStatus)
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!${statusCol}${rowNumber}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[statusLabel(status)]] },
  })
  if (paymentId) {
    const idCol = colLetter(COL.paymentId)
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!${idCol}${rowNumber}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [[paymentId]] },
    })
  }
}

/** Records how each notification actually reached its recipient, so a silent
 *  delivery failure is visible in the sheet instead of being lost in logs. */
export async function updateLeadDelivery(
  rowNumber: number,
  guideDetail: string,
  araditDetail: string
): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID
  if (!sheetId) throw new Error('GOOGLE_SHEET_ID is not configured')
  if (rowNumber < 1) return

  const sheets = await getSheetsClient()
  const startCol = colLetter(COL.guideDelivery)
  const endCol = colLetter(COL.araditDelivery)
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${SHEET_NAME}!${startCol}${rowNumber}:${endCol}${rowNumber}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[guideDetail, araditDetail]] },
  })
}
