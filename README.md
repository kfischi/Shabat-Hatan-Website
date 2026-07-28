# Shabat-Hatan-Website

אתר Multibrawn — שבת חתן.

## שאלון + תשלום + אוטומציה (`/start`)

עמוד `/start` מציג שאלון רב-שלבי (פרטי הזוג, המתחם, ספקים, תקציב), ובסיום:

1. שומר את הליד ל-Google Sheets (עיצוב CRM: כותרות צבעוניות, שורה קפואה, צביעת סטטוס תשלום).
2. יוצר דף תשלום ב-GROW (Meshulam) לחיוב דמי רצינות של ₪50.
3. לאחר תשלום מוצלח (webhook מ-GROW): מעדכן את הסטטוס ל"שולם", שולח ללקוח בוואטסאפ (Twilio) קישור למדריך PDF, ושולח לערדית סיכום ליד מלא בוואטסאפ.

### הגדרת סביבה

העתיקו את `.env.example` ל-`.env.local` (ולמשתני הסביבה ב-Netlify) ומלאו:

**Google Sheets** — ליצירת Service Account:
1. [Google Cloud Console](https://console.cloud.google.com) → פרויקט חדש → הפעילו את Google Sheets API.
2. IAM & Admin → Service Accounts → צרו חשבון חדש → צרו מפתח JSON.
3. `GOOGLE_SERVICE_ACCOUNT_EMAIL` = השדה `client_email` בקובץ. `GOOGLE_PRIVATE_KEY` = השדה `private_key` (השאירו את ה-`\n` כמחרוזת).
4. צרו גיליון Google Sheets חדש, שתפו אותו עם כתובת ה-Service Account (הרשאת עריכה), וקחו את ה-ID מתוך כתובת ה-URL.

**GROW (Meshulam)** — `GROW_USER_ID` ו-`GROW_PAGE_CODE` מתקבלים מלוח הבקרה של GROW (דף סליקה קיים). `GROW_ENV=sandbox` לבדיקות, `production` לאתר חי.

**Twilio WhatsApp Business API** — דורש הקמה חד-פעמית:
1. חשבון Twilio + הרשמה ל-[WhatsApp Business API](https://www.twilio.com/whatsapp) (תהליך אישור מול Meta, יכול לקחת מספר ימים).
2. לאחר האישור: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, ומספר `TWILIO_WHATSAPP_FROM` המאושר לשליחה.
3. `GUIDE_PDF_URL` — קישור ציבורי לקובץ ה-PDF של המדריך (למשל תחת `/public/guide.pdf`).

עד לאישור Twilio, ה-webhook ימשיך לעדכן את הסטטוס בגיליון אך שליחת ההודעות תיכשל בשקט (מתועד ב-logs).
