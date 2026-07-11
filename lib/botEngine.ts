import type { BotState, BotAction, BotStep, ChatMessage, QuickReply } from './types'

let msgId = 0
const uid = () => `m${++msgId}`

export const QUICK_REPLIES: Record<BotStep, QuickReply[]> = {
  welcome: [],
  ask_dates: [
    { label: 'בחודש הקרוב' },
    { label: '1–3 חודשים' },
    { label: '3–6 חודשים' },
    { label: 'יותר מחצי שנה' },
  ],
  ask_guests: [
    { label: 'עד 30 אורחים' },
    { label: '30–60 אורחים' },
    { label: '60–100 אורחים' },
    { label: '100+ אורחים' },
  ],
  ask_region: [
    { label: 'צפון' },
    { label: 'מרכז' },
    { label: 'דרום' },
    { label: 'גמיש / לא משנה' },
  ],
  ask_budget: [
    { label: 'עד 5,000 ₪' },
    { label: '5,000–10,000 ₪' },
    { label: '10,000–20,000 ₪' },
    { label: 'גמיש' },
  ],
  ask_special: [
    { label: 'כשרות מהדרין' },
    { label: 'בריכה' },
    { label: 'נגישות לנכים' },
    { label: 'ללא דרישות מיוחדות' },
  ],
  collect_name: [],
  collect_phone: [],
  done: [],
}

const BOT_MESSAGES: Record<BotStep, string> = {
  welcome: 'היי! אני כאן לעזור לכם למצוא מתחם מושלם לשבת חתן 🌸\nמתי אתם מתכננים את האירוע?',
  ask_dates: 'מתי אתם מתכננים את האירוע?',
  ask_guests: 'כמה אורחים צפויים?',
  ask_region: 'באיזה אזור מתחם מתאים לכם?',
  ask_budget: 'מה טווח התקציב?',
  ask_special: 'יש דרישות מיוחדות?',
  collect_name: 'מעולה! כדי שערדית תוכל לחזור אליכם עם אפשרויות — מה השם שלכם?',
  collect_phone: 'ומה מספר הטלפון / וואטסאפ שלכם?',
  done: '',
}

const STEP_ORDER: BotStep[] = [
  'welcome',
  'ask_dates',
  'ask_guests',
  'ask_region',
  'ask_budget',
  'ask_special',
  'collect_name',
  'collect_phone',
  'done',
]

const ANSWER_KEYS: Partial<Record<BotStep, keyof BotState['answers']>> = {
  ask_dates: 'dates',
  ask_guests: 'guests',
  ask_region: 'region',
  ask_budget: 'budget',
  ask_special: 'special',
  collect_name: 'name',
  collect_phone: 'phone',
}

export function nextStep(current: BotStep): BotStep {
  const i = STEP_ORDER.indexOf(current)
  return STEP_ORDER[Math.min(i + 1, STEP_ORDER.length - 1)]
}

export function botMessageForStep(step: BotStep): ChatMessage {
  return { id: uid(), role: 'bot', text: BOT_MESSAGES[step] }
}

export function buildWhatsAppUrl(answers: BotState['answers'], waNumber: string): string {
  const lines = [
    `שלום ערדית, קיבלתי עזרה מהבוט באתר שבת חתן 🌸`,
    answers.dates ? `📅 תאריך: ${answers.dates}` : '',
    answers.guests ? `👥 אורחים: ${answers.guests}` : '',
    answers.region ? `📍 אזור: ${answers.region}` : '',
    answers.budget ? `💰 תקציב: ${answers.budget}` : '',
    answers.special ? `✨ דרישות: ${answers.special}` : '',
    answers.name ? `👤 שם: ${answers.name}` : '',
    answers.phone ? `📞 טלפון: ${answers.phone}` : '',
  ].filter(Boolean)

  const text = encodeURIComponent(lines.join('\n'))
  return `https://wa.me/${waNumber}?text=${text}`
}

export const initialBotState: BotState = {
  step: 'welcome',
  messages: [{ id: uid(), role: 'bot', text: BOT_MESSAGES['welcome'] }],
  isTyping: false,
  answers: {},
}

export function botReducer(state: BotState, action: BotAction): BotState {
  switch (action.type) {
    case 'USER_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, { id: uid(), role: 'user', text: action.text }],
      }
    case 'BOT_MESSAGE':
      return {
        ...state,
        isTyping: false,
        messages: [...state.messages, { id: uid(), role: 'bot', text: action.text }],
      }
    case 'SET_TYPING':
      return { ...state, isTyping: action.value }
    case 'NEXT_STEP':
      return { ...state, step: action.step }
    case 'SAVE_ANSWER':
      return { ...state, answers: { ...state.answers, [action.key]: action.value } }
    default:
      return state
  }
}

export function getAnswerKey(step: BotStep): keyof BotState['answers'] | null {
  return ANSWER_KEYS[step] ?? null
}
