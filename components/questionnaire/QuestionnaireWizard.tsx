'use client'

import { useState } from 'react'
import styles from './Questionnaire.module.css'
import type { QuestionnaireData } from '@/lib/types'

const TOTAL_STEPS = 4

const emptyData: QuestionnaireData = {
  contactName: '',
  phone: '',
  email: '',
  coupleNames: '',
  weddingDate: '',
  altDate: '',
  guestsCount: '',
  roomsCount: '',
  region: '',
  kashrutLevel: '',
  prayerNusach: '',
  synagogueOnSite: '',
  privateDiningRoom: '',
  extraRequirements: '',
  giftsForRooms: false,
  giftsBranding: false,
  giftsBudget: '',
  cateringStyle: '',
  cateringService: '',
  musicPrayer: '',
  kashrutSupervisor: '',
  sideEvents: '',
  venueBudget: '',
  priorities: '',
  answerDeadline: '',
  notes: '',
  agreedToTerms: false,
}

export default function QuestionnaireWizard() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<QuestionnaireData>(emptyData)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function update<K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) {
    setData((d) => ({ ...d, [key]: value }))
  }

  function validateStep(): string | null {
    if (step === 1) {
      if (!data.contactName.trim()) return 'נא למלא שם מלא'
      if (!/^0\d{8,9}$/.test(data.phone.replace(/[\s-]/g, ''))) return 'נא למלא מספר טלפון תקין'
      if (!data.weddingDate) return 'נא לבחור תאריך שבת מבוקש'
    }
    if (step === 4) {
      if (!data.agreedToTerms) return 'יש לאשר את תנאי ההתחייבות כדי להמשיך'
    }
    return null
  }

  function goNext() {
    const err = validateStep()
    if (err) {
      setError(err)
      return
    }
    setError(null)
    setStep((s) => Math.min(TOTAL_STEPS, s + 1))
  }

  function goBack() {
    setError(null)
    setStep((s) => Math.max(1, s - 1))
  }

  async function submit() {
    const err = validateStep()
    if (err) {
      setError(err)
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok || !json.paymentUrl) {
        throw new Error(json.error || 'שגיאה בשליחה')
      }
      window.location.href = json.paymentUrl
    } catch (e) {
      setError(e instanceof Error ? e.message : 'שגיאה בשליחה, נסו שוב')
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.topBar}>
          <div className={styles.topBarBar} />
        </div>
        <div className={styles.brand}>
          Multi<span>brawn</span>
        </div>
        <h1 className={styles.heroTitle}>
          שבת חתן חוגגים
          <br />
          <span className={styles.accent}>פעם בחיים.</span>
        </h1>
        <p className={styles.heroSubtitle}>
          כמה תשובות קצרות — ונחזור אליכם עם הצעות מדויקות, לא רשימות אקראיות.
        </p>

        <div className={styles.guideCard}>
          <div className={styles.guideIcon}>📘</div>
          <div>
            <div className={styles.guideTitleRow}>
              מדריך שבת חתן <span className={styles.freeBadge}>חינם</span>
            </div>
            <div className={styles.guideBody}>
              לא מכירים אותנו עדיין? קבלו את המדריך — מה באמת עולה, מה שוכחים
              להזמין, ואיפה מפסידים כסף. נשלח אליכם בוואטסאפ יחד עם ההצעה.
            </div>
          </div>
        </div>

        {step === 1 && <StepOne data={data} update={update} />}
        {step === 2 && <StepTwo data={data} update={update} />}
        {step === 3 && <StepThree data={data} update={update} />}
        {step === 4 && <StepFour data={data} update={update} />}

        {error && <p className={styles.errorText}>{error}</p>}
      </div>

      <div className={styles.footerBar}>
        {step > 1 && (
          <button type="button" className={`${styles.navButton} ${styles.navButtonSecondary}`} onClick={goBack}>
            → הקודם
          </button>
        )}
        {step < TOTAL_STEPS ? (
          <button type="button" className={`${styles.navButton} ${styles.navButtonPrimary}`} onClick={goNext}>
            הבא ←
          </button>
        ) : (
          <button
            type="button"
            className={`${styles.navButton} ${styles.navButtonPrimary}`}
            onClick={submit}
            disabled={submitting}
          >
            {submitting ? 'שולח…' : 'המשך לתשלום ←'}
          </button>
        )}
      </div>
    </div>
  )
}

interface StepProps {
  data: QuestionnaireData
  update: <K extends keyof QuestionnaireData>(key: K, value: QuestionnaireData[K]) => void
}

function StepOne({ data, update }: StepProps) {
  return (
    <div className={styles.stepCard}>
      <div className={styles.stepHeader}>
        <div className={styles.stepNumber}>1</div>
        <div className={styles.stepTitle}>פרטי הזוג והשבת</div>
      </div>
      <div className={styles.stepHint}>כדי שנדע למי לחזור ומתי</div>

      <div className={styles.field}>
        <label className={styles.label}>שם מלא של איש הקשר</label>
        <input
          className={styles.input}
          placeholder="שם ושם משפחה"
          value={data.contactName}
          onChange={(e) => update('contactName', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>טלפון</label>
        <input
          className={styles.input}
          placeholder="050-0000000"
          value={data.phone}
          onChange={(e) => update('phone', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>
          אימייל <span className={styles.optional}>לא חובה</span>
        </label>
        <input
          className={styles.input}
          placeholder="name@mail.com"
          value={data.email}
          onChange={(e) => update('email', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>שם החתן והכלה</label>
        <input
          className={styles.input}
          value={data.coupleNames}
          onChange={(e) => update('coupleNames', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>תאריך השבת המבוקש</label>
        <input
          type="date"
          className={styles.input}
          value={data.weddingDate}
          onChange={(e) => update('weddingDate', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>
          תאריך חלופי <span className={styles.optional}>אם יש גמישות</span>
        </label>
        <input
          type="date"
          className={styles.input}
          value={data.altDate}
          onChange={(e) => update('altDate', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>מספר אורחים</label>
        <input
          className={styles.input}
          value={data.guestsCount}
          onChange={(e) => update('guestsCount', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>מספר חדרים משוער</label>
        <input
          className={styles.input}
          value={data.roomsCount}
          onChange={(e) => update('roomsCount', e.target.value)}
        />
      </div>
    </div>
  )
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value?: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      <select className={styles.select} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">בחרו…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  )
}

function StepTwo({ data, update }: StepProps) {
  return (
    <>
      <div className={styles.stepCard}>
        <div className={styles.stepHeader}>
          <div className={styles.stepNumber}>2</div>
          <div className={styles.stepTitle}>המתחם והדרישות</div>
        </div>
        <div className={styles.stepHint}>מה חייב להיות במקום</div>

        <div className={styles.field}>
          <label className={styles.label}>אזור מועדף</label>
          <input className={styles.input} value={data.region} onChange={(e) => update('region', e.target.value)} />
        </div>
        <Select
          label="רמת כשרות"
          value={data.kashrutLevel}
          onChange={(v) => update('kashrutLevel', v)}
          options={['רגילה', 'מהדרין', 'בד״ץ', 'לא רלוונטי']}
        />
        <Select
          label="נוסח תפילה"
          value={data.prayerNusach}
          onChange={(v) => update('prayerNusach', v)}
          options={['אשכנז', 'ספרד', 'עדות המזרח', 'ללא העדפה']}
        />
        <Select
          label="בית כנסת בתוך המתחם"
          value={data.synagogueOnSite}
          onChange={(v) => update('synagogueOnSite', v)}
          options={['חובה', 'רצוי', 'לא נדרש']}
        />
        <Select
          label="חדר אוכל פרטי לקבוצה"
          value={data.privateDiningRoom}
          onChange={(v) => update('privateDiningRoom', v)}
          options={['חובה', 'רצוי', 'לא נדרש']}
        />
        <div className={styles.field}>
          <label className={styles.label}>דרישות נוספות</label>
          <textarea
            className={styles.textarea}
            value={data.extraRequirements}
            onChange={(e) => update('extraRequirements', e.target.value)}
          />
        </div>
      </div>

      <div className={styles.giftCard}>
        <div className={styles.giftHeader}>🎁 MultiGive · מתנות ממותגות</div>
        <div className={styles.giftSubtitle}>
          עם שם החתן והכלה — המזכרת היחידה שנשארת אחרי השבת
        </div>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={data.giftsForRooms}
            onChange={(e) => update('giftsForRooms', e.target.checked)}
          />
          מתנות לחדרים
        </label>
        <label className={styles.checkRow}>
          <input
            type="checkbox"
            checked={data.giftsBranding}
            onChange={(e) => update('giftsBranding', e.target.checked)}
          />
          מיתוג ומזכרות
        </label>
        <div className={styles.field}>
          <label className={styles.label}>
            תקציב למתנות <span className={styles.optional}>בנפרד מתקציב המתחם — כדי שנדע עם מה לחזור אליכם</span>
          </label>
          <input
            className={styles.input}
            value={data.giftsBudget}
            onChange={(e) => update('giftsBudget', e.target.value)}
          />
        </div>
      </div>
    </>
  )
}

function StepThree({ data, update }: StepProps) {
  return (
    <div className={styles.stepCard}>
      <div className={styles.stepHeader}>
        <div className={styles.stepNumber}>3</div>
        <div className={styles.stepTitle}>ספקים ושירותים</div>
      </div>
      <div className={styles.stepHint}>מה עוד תרצו שנארגן — בנוסף למתחם</div>

      <div className={styles.field}>
        <label className={styles.label}>קייטרינג — סוג הגשה</label>
        <input
          className={styles.input}
          value={data.cateringStyle}
          onChange={(e) => update('cateringStyle', e.target.value)}
        />
        <p className={styles.note}>
          שווה לדעת: זה הפער הגדול ביותר במחיר בין הצעה להצעה. &quot;כמו מלון&quot;
          = חרסינה, סכו״ם, מפות בד וזכוכית.
        </p>
      </div>
      <div className={styles.field}>
        <label className={styles.label}>שירות</label>
        <input
          className={styles.input}
          value={data.cateringService}
          onChange={(e) => update('cateringService', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>מוזיקה ותפילה</label>
        <input
          className={styles.input}
          value={data.musicPrayer}
          onChange={(e) => update('musicPrayer', e.target.value)}
        />
        <p className={styles.note}>
          לתשומת ליבכם: קלידן והגברה אפשריים רק לפני כניסת שבת או במוצ״ש. בשבת
          עצמה — שירה בלבד (חזן, זמר, פייטן).
        </p>
      </div>
      <div className={styles.field}>
        <label className={styles.label}>משגיח כשרות</label>
        <input
          className={styles.input}
          value={data.kashrutSupervisor}
          onChange={(e) => update('kashrutSupervisor', e.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label}>אירועים נלווים</label>
        <input
          className={styles.input}
          value={data.sideEvents}
          onChange={(e) => update('sideEvents', e.target.value)}
        />
      </div>
    </div>
  )
}

function StepFour({ data, update }: StepProps) {
  return (
    <>
      <div className={styles.stepCard}>
        <div className={styles.stepHeader}>
          <div className={styles.stepNumber}>4</div>
          <div className={styles.stepTitle}>תקציב וסדרי עדיפויות</div>
        </div>
        <div className={styles.stepHint}>התקציב של המתחם — בלי המתנות</div>

        <div className={styles.field}>
          <label className={styles.label}>מסגרת תקציב למתחם</label>
          <input
            className={styles.input}
            value={data.venueBudget}
            onChange={(e) => update('venueBudget', e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>מה הכי חשוב לכם?</label>
          <input
            className={styles.input}
            value={data.priorities}
            onChange={(e) => update('priorities', e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>עד מתי אתם צריכים תשובה?</label>
          <input
            className={styles.input}
            value={data.answerDeadline}
            onChange={(e) => update('answerDeadline', e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>
            הערות נוספות <span className={styles.optional}>גילאי ילדים, בקשות מיוחדות</span>
          </label>
          <textarea className={styles.textarea} value={data.notes} onChange={(e) => update('notes', e.target.value)} />
        </div>
      </div>

      <div className={styles.priceBox}>
        <div className={styles.priceAmount}>₪50</div>
        <div className={styles.priceLabel}>דמי רצינות חד־פעמיים</div>
        <div className={styles.priceHint}>
          לפתיחת תהליך איתור, בדיקת זמינות ומו״מ מול המתחמים. הסכום מקוזז
          במלואו מהעסקה בעת סגירה. אינו מהווה תשלום עבור השירות, ואינו מוחזר
          במקרה של ביטול או אי־היענות מצד הלקוח. מדריך שבת חתן נשלח אליכם ללא
          עלות.
        </div>
      </div>

      <div className={styles.termsBox}>
        <div className={styles.termsTitle}>✓ התחייבות הדדית</div>
        <ul className={styles.termsList}>
          <li>אינכם משלמים עמלה על המתחם. העמלה נגבית מהמתחם בלבד — המחיר שתקבלו הוא המחיר.</li>
          <li>
            בלעדיות על מתחמים וספקים שהוצגו: הלקוח מתחייב שלא לפנות ישירות
            למתחם או לספק שהוצג לו על ידי Multibrawn, ולא לסגור מולו — במישרין
            או דרך צד שלישי — למשך 12 חודשים ממועד ההצגה.
          </li>
          <li>תיאום מחירים: כל תמחור, הנחה או שינוי בהצעה מאושרים דרך Multibrawn בלבד.</li>
          <li>מצדנו: נציג רק מתחמים וספקים שעונים לדרישות שהגדרתם, ונחזור עם תשובה מסודרת עד 5 ימי עסקים.</li>
          <li>סודיות: הפרטים ישמשו לצורך התהליך בלבד.</li>
          <li>הזמנה סופית נסגרת מול המתחם והספקים, בהתאם לתנאי התשלום והביטול שלהם.</li>
        </ul>
        <label className={styles.termsCheck}>
          <input
            type="checkbox"
            checked={data.agreedToTerms}
            onChange={(e) => update('agreedToTerms', e.target.checked)}
          />
          קראתי ואני מאשר/ת את דמי הרצינות ואת תנאי ההתחייבות.
        </label>
      </div>
    </>
  )
}
