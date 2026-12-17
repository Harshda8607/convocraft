export type IntentGroup =
  | 'greeting'
  | 'faq'
  | 'product'
  | 'order_account'
  | 'feedback'
  | 'session_control'
  | 'fallback';

export type FlowId =
  | 'idle'
  | 'help_menu'
  | 'product_catalog'
  | 'product_advisor'
  | 'order_lookup'
  | 'account_help'
  | 'faq_browser'
  | 'feedback_flow';

export interface MenuOption {
  key: string;
  label: string;
  description?: string;
  value: string;
}

export interface DetailItem {
  label: string;
  value: string;
}

export interface DetailCard {
  title: string;
  subtitle?: string;
  items: DetailItem[];
}

export interface BotResponse {
  text: string;
  intentLabel: string;
  intentGroup: IntentGroup;
  menuOptions?: MenuOption[];
  quickReplies?: string[];
  detailCard?: DetailCard;
  isError?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  intentLabel?: string;
  intentGroup?: IntentGroup;
  menuOptions?: MenuOption[];
  detailCard?: DetailCard;
  isError?: boolean;
}

export interface FlowSnapshot {
  flow: FlowId;
  step: string;
  topic: string;
  stepLabel: string;
}

export interface FeedbackEntry {
  rating: number;
  category: string;
  comment: string;
  submittedAt: string;
}

export interface SessionSlots {
  userName?: string;
  orderId?: string;
  accountEmail?: string;
  selectedProductId?: string;
  advisorTeamSize?: string;
  advisorGoal?: string;
  feedbackRating?: number;
  feedbackCategory?: string;
  feedbackHistory: FeedbackEntry[];
}

export interface SessionState {
  sessionId: string;
  startedAt: string;
  activeFlow: FlowId;
  currentStep: string;
  activeTopic: string;
  stepLabel: string;
  historyStack: FlowSnapshot[];
  slots: SessionSlots;
  turnCount: number;
  isExited: boolean;
  lastIntent: string;
}

export interface ProcessResult {
  session: SessionState;
  response: BotResponse;
  quickReplies: string[];
  shouldClearTranscript?: boolean;
}
