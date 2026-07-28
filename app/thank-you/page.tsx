import type { Metadata } from 'next'
import { brand } from '@/lib/config'
import styles from './ThankYou.module.css'

export const metadata: Metadata = {
  title: 'תודה — Multibrawn שבת חתן',
  robots: { index: false, follow: false },
}

export default function ThankYouPage() {
  const guideHref = process.env.GUIDE_URL || '/guide.html'
  const whatsappHref = `https://wa.me/${brand.whatsappNumber}`

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <div className={styles.emoji}>🎉</div>
        <h1 className={styles.title}>התשלום התקבל בהצלחה</h1>
        <p className={styles.body}>
          תודה שמילאתם את הפרטים. ערדית תחזור אליכם עם ההצעות המתאימות ביותר
          תוך 5 ימי עסקים.
        </p>

        <div className={styles.guideBox}>
          <div className={styles.guideLabel}>המתנה שלכם</div>
          <h2 className={styles.guideTitle}>המדריך לשבת חתן</h2>
          <p className={styles.guideBody}>
            מה באמת עולה, מה שוכחים להזמין ואיפה מפסידים כסף. שמרו את הקישור —
            שלחנו אותו אליכם גם בהודעה.
          </p>
          <a className={styles.guideCta} href={guideHref}>
            לקריאת המדריך ←
          </a>
        </div>

        <a className={styles.secondary} href={whatsappHref} target="_blank" rel="noopener noreferrer">
          יש שאלה? דברו איתנו בוואטסאפ
        </a>
      </div>
    </main>
  )
}
