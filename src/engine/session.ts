import { INITIAL_ORDERS, OrderRecord } from '../data/knowledgeBase';
import { ChatMessage, FlowSnapshot, SessionState } from './types';

const SESSION_STORAGE_KEY = 'convocraft_session_v1';
const MESSAGES_STORAGE_KEY = 'convocraft_messages_v1';
const ORDERS_STORAGE_KEY = 'convocraft_orders_v1';

export function formatTimestamp(date: Date = new Date()): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function createSessionId(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `CC-${random}`;
}

export function createInitialSession(): SessionState {
  return {
    sessionId: createSessionId(),
    startedAt: new Date().toISOString(),
    activeFlow: 'idle',
    currentStep: 'ready',
    activeTopic: 'General Assistant',
    stepLabel: 'Ready for input',
    historyStack: [],
    slots: {
      feedbackHistory: [],
    },
    turnCount: 0,
    isExited: false,
    lastIntent: 'session_start',
  };
}

export function createWelcomeMessage(): ChatMessage {
  return {
    id: `msg-welcome-${Date.now()}`,
    sender: 'assistant',
    timestamp: formatTimestamp(),
    intentLabel: 'Onboarding',
    intentGroup: 'greeting',
    text:
      'Welcome to ConvoCraft. I can help you explore products and plans, track or update orders, manage account settings, browse FAQs, or collect your feedback.\n\n' +
      'Ask naturally in plain text, pick an option below, or use global commands anytime: help, back, restart, or exit.',
    menuOptions: [
      {
        key: '1',
        label: 'Products & Plan Advisor',
        description: 'Compare plans, hardware, or get a recommendation',
        value: 'products',
      },
      {
        key: '2',
        label: 'Order & Account Help',
        description: 'Track ORD-1042, update email, or reset password',
        value: 'order help',
      },
      {
        key: '3',
        label: 'Frequently Asked Questions',
        description: 'Support hours, shipping, returns, and security',
        value: 'faq',
      },
      {
        key: '4',
        label: 'Share Feedback',
        description: 'Rate your experience in 3 quick steps',
        value: 'feedback',
      },
    ],
  };
}

export function getInitialQuickReplies(): string[] {
  return ['Track my order', 'Recommend a plan', 'Support hours', 'help'];
}

export function pushHistorySnapshot(session: SessionState): FlowSnapshot[] {
  const snapshot: FlowSnapshot = {
    flow: session.activeFlow,
    step: session.currentStep,
    topic: session.activeTopic,
    stepLabel: session.stepLabel,
  };

  const last = session.historyStack[session.historyStack.length - 1];
  if (
    last &&
    last.flow === snapshot.flow &&
    last.step === snapshot.step &&
    last.topic === snapshot.topic
  ) {
    return session.historyStack;
  }

  return [...session.historyStack.slice(-9), snapshot];
}

export function popHistorySnapshot(session: SessionState): {
  previous: FlowSnapshot | null;
  remainingStack: FlowSnapshot[];
} {
  if (session.historyStack.length === 0) {
    return { previous: null, remainingStack: [] };
  }

  const remainingStack = session.historyStack.slice(0, -1);
  const previous = session.historyStack[session.historyStack.length - 1];
  return { previous, remainingStack };
}

export function loadOrdersStore(): Record<string, OrderRecord> {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      return { ...INITIAL_ORDERS };
    }
    const parsed = JSON.parse(raw) as Record<string, OrderRecord>;
    return { ...INITIAL_ORDERS, ...parsed };
  } catch {
    return { ...INITIAL_ORDERS };
  }
}

export function saveOrdersStore(orders: Record<string, OrderRecord>): void {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota issues in restricted browsers
  }
}

export function loadStoredSession(): {
  session: SessionState;
  messages: ChatMessage[];
} | null {
  try {
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
    const rawMessages = window.localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (!rawSession || !rawMessages) {
      return null;
    }

    const session = JSON.parse(rawSession) as SessionState;
    const messages = JSON.parse(rawMessages) as ChatMessage[];
    if (!session || !Array.isArray(messages) || messages.length === 0) {
      return null;
    }

    return { session, messages };
  } catch {
    return null;
  }
}

export function saveSessionState(session: SessionState, messages: ChatMessage[]): void {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    window.localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages.slice(-80)));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.localStorage.removeItem(MESSAGES_STORAGE_KEY);
    window.localStorage.removeItem(ORDERS_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}
