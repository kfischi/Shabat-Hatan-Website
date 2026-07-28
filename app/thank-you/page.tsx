import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'תודה — Multibrawn שבת חתן',
}

export default function ThankYouPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 24,
        textAlign: 'center',
        background: 'linear-gradient(180deg, #f3e9fb 0%, #ece3fb 100%)',
      }}
    >
      <div style={{ fontSize: 48 }}>🎉</div>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1e1033' }}>התשלום התקבל בהצלחה!</h1>
      <p style={{ color: '#4b3a6b', maxWidth: 420, lineHeight: 1.6 }}>
        תודה שמילאתם את הפרטים. המדריך לשבת חתן בדרך אליכם בוואטסאפ, וערדית
        תחזור אליכם בהקדם עם ההצעות המתאימות ביותר.
      </p>
    </div>
  )
}
