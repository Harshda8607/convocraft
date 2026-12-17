import { FAQ_ITEMS, PRODUCTS } from '../data/knowledgeBase';
import {
  buildHelpMenuResponse,
  renderStatePrompt,
  transitionTo,
} from './flows';
import {
  extractOrderId,
  extractUserName,
  NormalizedInput,
} from './normalizer';
import {
  createInitialSession,
  loadOrdersStore,
  popHistorySnapshot,
} from './session';
import { BotResponse, SessionState } from './types';

export type IntentKey =
  | 'cmd_help'
  | 'cmd_back'
  | 'cmd_restart'
  | 'cmd_exit'
  | 'greeting'
  | 'farewell'
  | 'gratitude'
  | 'introduce_name'
  | 'product_advisor'
  | 'product_catalog'
  | 'order_lookup'
  | 'account_help'
  | 'faq_direct'
  | 'faq_menu'
  | 'feedback'
  | 'fallback';

export interface IntentMatch {
  key: IntentKey;
  matchedFaqId?: string;
  matchedProductId?: string;
  extractedOrderId?: string;
  extractedName?: string;
}

export type IntentHandler = (
  input: NormalizedInput,
  session: SessionState,
  match: IntentMatch,
) => { session: SessionState; response: BotResponse; shouldClearTranscript?: boolean };

/**
 * Intent keyword and phrase dictionaries for readable, extensible matching.
 */
export const INTENT_DICTIONARY: Record<string, string[]> = {
  cmd_help: ['help', 'menu', 'options', 'commands', 'start over menu', 'what can you do'],
  cmd_back: ['back', 'previous', 'go back', 'return'],
  cmd_restart: ['restart', 'reset', 'new session', 'start over', 'clear'],
  cmd_exit: ['exit', 'quit', 'close session', 'end chat', 'bye bye'],
  greeting: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy', 'how are you', 'who are you'],
  gratitude: ['thanks', 'thank you', 'appreciate', 'cheers', 'awesome', 'helpful'],
  farewell: ['bye', 'goodbye', 'see you', 'later', 'take care'],
  product_advisor: ['recommend', 'advisor', 'which plan', 'best plan', 'suggest a plan', 'help me choose'],
  product_catalog: ['product', 'products', 'plan', 'plans', 'pricing', 'price', 'cost', 'deskhub', 'hardware', 'catalog', 'tier'],
  order_lookup: ['order', 'track', 'tracking', 'package', 'shipment', 'delivery status', 'cancel order', 'where is my'],
  account_help: ['account', 'password', 'login', 'sign in', 'email', 'profile', 'billing', 'subscription', 'reset password'],
  faq_menu: ['faq', 'faqs', 'questions', 'frequently asked', 'policies', 'policy'],
  feedback: ['feedback', 'rate', 'rating', 'review', 'survey', 'suggestion', 'complaint'],
};

function includesAnyPhrase(normalized: string, phrases: string[]): boolean {
  return phrases.some((phrase) => {
    if (phrase.includes(' ')) {
      return normalized.includes(phrase);
    }
    const pattern = new RegExp(`\\b${phrase}\\b`, 'i');
    return pattern.test(normalized);
  });
}

/**
 * Classifies normalized user input using clear if / else if / else branching.
 */
export function classifyIntent(input: NormalizedInput): IntentMatch {
  const text = input.normalized;
  const extractedOrder = extractOrderId(input.raw);
  const extractedName = extractUserName(input.raw);

  // Global session commands take highest priority
  if (text === 'help' || text === '?' || includesAnyPhrase(text, INTENT_DICTIONARY.cmd_help)) {
    return { key: 'cmd_help' };
  } else if (text === 'back' || includesAnyPhrase(text, INTENT_DICTIONARY.cmd_back)) {
    return { key: 'cmd_back' };
  } else if (text === 'restart' || includesAnyPhrase(text, INTENT_DICTIONARY.cmd_restart)) {
    return { key: 'cmd_restart' };
  } else if (text === 'exit' || includesAnyPhrase(text, INTENT_DICTIONARY.cmd_exit)) {
    return { key: 'cmd_exit' };
  }

  // Direct entity or specific FAQ lookup
  if (extractedOrder) {
    return { key: 'order_lookup', extractedOrderId: extractedOrder };
  } else if (extractedName && input.tokens.length <= 6) {
    return { key: 'introduce_name', extractedName };
  }

  // Check FAQ keyword matches
  const matchedFaq = FAQ_ITEMS.find((faq) =>
    faq.keywords.some((kw) => includesAnyPhrase(text, [kw])),
  );

  // Check specific product matches
  const matchedProduct = PRODUCTS.find(
    (p) => text.includes(p.id) || text.includes(p.name.toLowerCase()),
  );

  if (includesAnyPhrase(text, INTENT_DICTIONARY.product_advisor)) {
    return { key: 'product_advisor' };
  } else if (matchedProduct || includesAnyPhrase(text, INTENT_DICTIONARY.product_catalog)) {
    return { key: 'product_catalog', matchedProductId: matchedProduct?.id };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.order_lookup)) {
    return { key: 'order_lookup' };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.account_help)) {
    return { key: 'account_help' };
  } else if (matchedFaq) {
    return { key: 'faq_direct', matchedFaqId: matchedFaq.id };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.faq_menu)) {
    return { key: 'faq_menu' };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.feedback)) {
    return { key: 'feedback' };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.greeting)) {
    return { key: 'greeting', extractedName: extractedName ?? undefined };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.gratitude)) {
    return { key: 'gratitude' };
  } else if (includesAnyPhrase(text, INTENT_DICTIONARY.farewell)) {
    return { key: 'farewell' };
  } else {
    return { key: 'fallback' };
  }
}

/**
 * Modular dictionary/map of intent handler functions.
 */
export const INTENT_HANDLERS: Record<IntentKey, IntentHandler> = {
  cmd_help: (_input, session) => {
    const next = transitionTo(
      session,
      'help_menu',
      'root',
      'Help Menu',
      'Choosing topic',
    );
    return {
      session: next,
      response: buildHelpMenuResponse(next),
    };
  },

  cmd_back: (_input, session) => {
    const { previous, remainingStack } = popHistorySnapshot(session);
    if (!previous) {
      const rootSession: SessionState = {
        ...session,
        activeFlow: 'help_menu',
        currentStep: 'root',
        activeTopic: 'Help Menu',
        stepLabel: 'Top level',
        historyStack: [],
      };
      return {
        session: rootSession,
        response: {
          ...buildHelpMenuResponse(rootSession),
          text: 'You are at the top level. Here is the main help menu:',
          intentLabel: 'Back · Top Level',
        },
      };
    }

    const restored: SessionState = {
      ...session,
      activeFlow: previous.flow,
      currentStep: previous.step,
      activeTopic: previous.topic,
      stepLabel: previous.stepLabel,
      historyStack: remainingStack,
    };

    const prompt = renderStatePrompt(restored);
    return {
      session: restored,
      response: {
        ...prompt,
        intentLabel: `Back · ${prompt.intentLabel}`,
      },
    };
  },

  cmd_restart: () => {
    const fresh = createInitialSession();
    return {
      session: fresh,
      shouldClearTranscript: true,
      response: {
        text: 'Session restarted. Context and conversation history have been cleared—let us begin fresh.',
        intentLabel: 'Session Restarted',
        intentGroup: 'session_control',
        quickReplies: ['Track my order', 'Recommend a plan', 'Support hours', 'help'],
      },
    };
  },

  cmd_exit: (_input, session) => {
    const closedSession: SessionState = {
      ...session,
      isExited: true,
      activeTopic: 'Session Ended',
      stepLabel: 'Closed by user',
    };

    const summaryItems = [
      { label: 'Session ID', value: session.sessionId },
      { label: 'Messages Handled', value: `${session.turnCount + 1}` },
      { label: 'Last Active Topic', value: session.activeTopic },
      {
        label: 'Feedback Submitted',
        value: `${session.slots.feedbackHistory.length} entry(s)`,
      },
    ];

    if (session.slots.orderId) {
      summaryItems.push({ label: 'Order Referenced', value: session.slots.orderId });
    }

    return {
      session: closedSession,
      response: {
        text:
          (session.slots.userName ? `Goodbye, ${session.slots.userName}. ` : 'Goodbye. ') +
          'Your ConvoCraft session has been wrapped up cleanly. Type "resume" to continue where you left off, or "restart" for a fresh session.',
        intentLabel: 'Session Closed',
        intentGroup: 'session_control',
        detailCard: {
          title: 'Session Summary',
          subtitle: 'Context preserved locally',
          items: summaryItems,
        },
        quickReplies: ['resume', 'restart'],
      },
    };
  },

  greeting: (input, session, match) => {
    const rememberedName = match.extractedName ?? session.slots.userName;
    const updatedSession: SessionState = {
      ...session,
      slots: {
        ...session.slots,
        userName: rememberedName,
      },
    };

    const isWhoQuery = input.normalized.includes('who are you');
    const isHowQuery = input.normalized.includes('how are you');

    let text = rememberedName
      ? `Hello ${rememberedName}! How can I assist you today?`
      : 'Hello! I am ConvoCraft, your multi-intent conversational assistant. How can I help you today?';

    if (isWhoQuery) {
      text =
        'I am ConvoCraft, a structured multi-intent assistant built to help with product plans, order tracking, account support, FAQs, and feedback.';
    } else if (isHowQuery) {
      text =
        'I am doing great and ready to help! Would you like to check an order, explore plans, or browse FAQs?';
    }

    return {
      session: updatedSession,
      response: {
        text,
        intentLabel: 'Greeting',
        intentGroup: 'greeting',
        quickReplies: ['Track my order', 'Products & plans', 'FAQ', 'help'],
      },
    };
  },

  introduce_name: (_input, session, match) => {
    const name = match.extractedName ?? 'there';
    const next: SessionState = {
      ...session,
      slots: {
        ...session.slots,
        userName: name,
      },
    };

    return {
      session: next,
      response: {
        text: `Nice to meet you, ${name}. I will remember your name for the rest of this session. What would you like to work on?`,
        intentLabel: 'Context Saved',
        intentGroup: 'greeting',
        quickReplies: ['Track an order', 'Recommend a plan', 'Account help', 'help'],
      },
    };
  },

  gratitude: (_input, session) => {
    const namePart = session.slots.userName ? `, ${session.slots.userName}` : '';
    return {
      session,
      response: {
        text: `You are very welcome${namePart}! Let me know if you need anything else, or type "exit" when you are ready to finish.`,
        intentLabel: 'Acknowledgement',
        intentGroup: 'greeting',
        quickReplies: ['Share feedback', 'help', 'exit'],
      },
    };
  },

  farewell: (_input, session) => {
    return INTENT_HANDLERS.cmd_exit(_input, session, { key: 'cmd_exit' });
  },

  product_advisor: (_input, session) => {
    const next = transitionTo(
      session,
      'product_advisor',
      'ask_team_size',
      'Guided Plan Advisor',
      'Step 1/2 · Team Size',
    );
    return {
      session: next,
      response: renderStatePrompt(next),
    };
  },

  product_catalog: (_input, session, match) => {
    if (match.matchedProductId) {
      const product = PRODUCTS.find((p) => p.id === match.matchedProductId);
      const next = transitionTo(
        session,
        'product_catalog',
        'details',
        'Product & Plan Info',
        `Viewing ${product?.name ?? 'Product'}`,
        { selectedProductId: match.matchedProductId },
      );
      return {
        session: next,
        response: renderStatePrompt(next),
      };
    }

    const next = transitionTo(
      session,
      'product_catalog',
      'browse',
      'Product & Plan Info',
      'Browsing catalog',
    );
    return {
      session: next,
      response: renderStatePrompt(next),
    };
  },

  order_lookup: (_input, session, match) => {
    if (match.extractedOrderId) {
      const orders = loadOrdersStore();
      const order = orders[match.extractedOrderId];
      if (!order) {
        const next = transitionTo(
          session,
          'order_lookup',
          'ask_order_id',
          'Order & Account Help',
          'Awaiting Order ID',
        );
        return {
          session: next,
          response: {
            text: `I could not find ${match.extractedOrderId}. Available sample orders to test are ORD-1042, ORD-2085, and ORD-3190.`,
            intentLabel: 'Order Not Found',
            intentGroup: 'order_account',
            quickReplies: ['ORD-1042', 'ORD-2085', 'ORD-3190', 'back'],
          },
        };
      }

      const next = transitionTo(
        session,
        'order_lookup',
        'order_actions',
        'Order & Account Help',
        `Managing ${order.orderId}`,
        { orderId: order.orderId, accountEmail: order.customerEmail },
      );
      return {
        session: next,
        response: renderStatePrompt(next),
      };
    }

    const next = transitionTo(
      session,
      'order_lookup',
      'ask_order_id',
      'Order & Account Help',
      'Awaiting Order ID',
    );
    return {
      session: next,
      response: renderStatePrompt(next),
    };
  },

  account_help: (_input, session) => {
    const next = transitionTo(
      session,
      'account_help',
      'menu',
      'Account Assistance',
      'Selecting account option',
    );
    return {
      session: next,
      response: renderStatePrompt(next),
    };
  },

  faq_direct: (_input, session, match) => {
    const faq = FAQ_ITEMS.find((item) => item.id === match.matchedFaqId);
    if (!faq) {
      return INTENT_HANDLERS.faq_menu(_input, session, { key: 'faq_menu' });
    }

    const next = transitionTo(
      session,
      'faq_browser',
      'browse',
      'Frequently Asked Questions',
      `FAQ · ${faq.topic}`,
    );

    return {
      session: next,
      response: {
        text: `${faq.question}\n\n${faq.answer}`,
        intentLabel: `FAQ · ${faq.topic}`,
        intentGroup: 'faq',
        quickReplies: [...faq.followUp, 'Browse all FAQs', 'back'],
      },
    };
  },

  faq_menu: (_input, session) => {
    const next = transitionTo(
      session,
      'faq_browser',
      'browse',
      'Frequently Asked Questions',
      'Selecting FAQ topic',
    );
    return {
      session: next,
      response: renderStatePrompt(next),
    };
  },

  feedback: (_input, session) => {
    const next = transitionTo(
      session,
      'feedback_flow',
      'ask_rating',
      'Feedback Survey',
      'Step 1/3 · Rating',
    );
    return {
      session: next,
      response: renderStatePrompt(next),
    };
  },

  fallback: (input, session) => {
    const contextHint =
      session.activeFlow !== 'idle'
        ? `You are currently in "${session.activeTopic}" (${session.stepLabel}). You can reply to the prompt above, type "back" to step up, or type "help" for all topics.`
        : `I did not recognize "${input.trimmed}" as a supported request yet. Try asking about products, order tracking (e.g. ORD-1042), account help, FAQs, or feedback.`;

    return {
      session,
      response: {
        text: contextHint,
        intentLabel: 'Clarification Needed',
        intentGroup: 'fallback',
        quickReplies:
          session.activeFlow !== 'idle'
            ? ['back', 'help', 'restart']
            : ['Track my order', 'Recommend a plan', 'Support hours', 'help'],
      },
    };
  },
};
