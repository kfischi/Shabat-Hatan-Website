export interface FAQItem {
  q: string
  a: string
}

export interface Testimonial {
  name: string
  text: string
  location?: string
}

export type MessageRole = 'bot' | 'user'

export interface ChatMessage {
  id: string
  role: MessageRole
  text: string
}

export interface QuickReply {
  label: string
}

export type BotStep =
  | 'welcome'
  | 'ask_dates'
  | 'ask_guests'
  | 'ask_region'
  | 'ask_budget'
  | 'ask_special'
  | 'collect_name'
  | 'collect_phone'
  | 'done'

export interface BotState {
  step: BotStep
  messages: ChatMessage[]
  isTyping: boolean
  answers: Partial<{
    dates: string
    guests: string
    region: string
    budget: string
    special: string
    name: string
    phone: string
  }>
}

export type BotAction =
  | { type: 'USER_MESSAGE'; text: string }
  | { type: 'BOT_MESSAGE'; text: string }
  | { type: 'SET_TYPING'; value: boolean }
  | { type: 'NEXT_STEP'; step: BotStep }
  | { type: 'SAVE_ANSWER'; key: keyof BotState['answers']; value: string }

export interface QuestionnaireData {
  contactName: string
  phone: string
  email?: string
  coupleNames?: string
  weddingDate: string
  altDate?: string
  guestsCount: string
  roomsCount?: string
  region: string
  kashrutLevel?: string
  prayerNusach?: string
  synagogueOnSite?: string
  privateDiningRoom?: string
  extraRequirements?: string
  giftsForRooms?: boolean
  giftsBranding?: boolean
  giftsBudget?: string
  cateringStyle?: string
  cateringService?: string
  musicPrayer?: string
  kashrutSupervisor?: string
  sideEvents?: string
  venueBudget?: string
  priorities?: string
  answerDeadline?: string
  notes?: string
  agreedToTerms: boolean
}

export interface LeadRecord extends QuestionnaireData {
  createdAt: string
  paymentStatus: 'pending' | 'paid' | 'failed'
  paymentId?: string
}
