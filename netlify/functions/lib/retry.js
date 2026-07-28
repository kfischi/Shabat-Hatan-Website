'use strict'

const DELAYS_MS = [1000, 2000, 4000]

/** Marks an error as permanent so withRetry stops immediately. */
class PermanentError extends Error {
  constructor(message) {
    super(message)
    this.name = 'PermanentError'
    this.permanent = true
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Retries only what is worth retrying: 5xx, 429 and network failures.
 * A 4xx, a missing key or a malformed address fails identically on every
 * attempt, so retrying it only delays the error reaching the sheet.
 */
function isTransient(err) {
  if (!err || err.permanent) return false
  const status = err.status
  if (typeof status === 'number') return status === 429 || status >= 500
  // No HTTP status at all means the request never completed — treat as network.
  return true
}

async function withRetry(label, fn) {
  let lastError
  for (let attempt = 0; attempt <= DELAYS_MS.length; attempt++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      if (!isTransient(err) || attempt === DELAYS_MS.length) break
      const delay = DELAYS_MS[attempt]
      console.warn(`[retry] ${label} attempt ${attempt + 1} failed (${err.message}); retrying in ${delay}ms`)
      await sleep(delay)
    }
  }
  throw lastError
}

/**
 * Turns any thrown error into the short Hebrew phrase written to the sheet.
 * Aradit reads this column, so it must never contain "Error 422".
 */
function hebrewReason(err) {
  if (!err) return 'שגיאה לא ידועה'
  if (err.hebrew) return err.hebrew

  const status = err.status
  if (status === 401 || status === 403) return 'מפתח API לא תקין'
  if (status === 422) return 'כתובת מייל לא תקינה'
  if (status === 429) return 'חריגה ממכסת השליחה'
  if (typeof status === 'number' && status >= 500) return 'שירות השליחה לא זמין'
  if (/not configured|לא מוגדר/i.test(err.message)) return 'הגדרה חסרה בשרת'
  if (/invalid email|no email/i.test(err.message)) return 'כתובת מייל לא תקינה'
  return 'שגיאת רשת'
}

module.exports = { withRetry, isTransient, hebrewReason, PermanentError }
