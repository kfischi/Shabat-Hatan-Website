import type { Metadata } from 'next'
import QuestionnaireWizard from '@/components/questionnaire/QuestionnaireWizard'

export const metadata: Metadata = {
  title: 'התחלת תהליך — Multibrawn שבת חתן',
  description: 'כמה תשובות קצרות ונחזור אליכם עם הצעות מדויקות למתחם לשבת חתן.',
}

export default function StartPage() {
  return <QuestionnaireWizard />
}
