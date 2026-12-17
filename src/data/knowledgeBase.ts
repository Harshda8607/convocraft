export interface ProductInfo {
  id: string;
  key: string;
  name: string;
  category: string;
  price: string;
  audience: string;
  summary: string;
  highlights: string[];
}

export interface OrderRecord {
  orderId: string;
  customerEmail: string;
  item: string;
  total: string;
  status: string;
  carrier: string;
  trackingCode: string;
  eta: string;
  destination: string;
  canCancel: boolean;
}

export interface FaqItem {
  id: string;
  key: string;
  topic: string;
  keywords: string[];
  question: string;
  answer: string;
  followUp: string[];
}

export const PRODUCTS: ProductInfo[] = [
  {
    id: 'starter',
    key: '1',
    name: 'ConvoCraft Core Plan',
    category: 'Software Plan',
    price: '$19 / month',
    audience: 'For solo builders & small teams',
    summary:
      'Essential intent routing with up to 5,000 monthly conversations, built-in FAQ indexing, and web embed support.',
    highlights: [
      'Up to 5,000 guided sessions per month',
      '12 built-in intent groups and quick-reply menus',
      'Email transcript export and standard support',
    ],
  },
  {
    id: 'pro',
    key: '2',
    name: 'ConvoCraft Pro Suite',
    category: 'Software Plan',
    price: '$49 / month',
    audience: 'For growing support & product desks',
    summary:
      'Full multi-step flow builder with slot memory, nested help trees, order lookup connectors, and session analytics.',
    highlights: [
      'Up to 50,000 guided sessions per month',
      'Unlimited multi-step flows and entity slot capture',
      'Priority support with custom webhook connectors',
    ],
  },
  {
    id: 'enterprise',
    key: '3',
    name: 'ConvoCraft Enterprise',
    category: 'Software Plan',
    price: '$149 / month',
    audience: 'For scaling multi-region operations',
    summary:
      'Dedicated intent compiler, custom synonym dictionaries, SAML SSO, and a 99.95% uptime guarantee.',
    highlights: [
      'Unlimited monthly conversations and custom intents',
      'Dedicated account engineer and SLA compliance',
      'Audit logs, role controls, and custom deployment',
    ],
  },
  {
    id: 'deskhub',
    key: '4',
    name: 'DeskHub Chat Terminal',
    category: 'Hardware',
    price: '$229 one-time',
    audience: 'For retail counters & reception desks',
    summary:
      'An anodized aluminum countertop kiosk running ConvoCraft offline-first for instant walk-in customer triage.',
    highlights: [
      '10.1-inch anti-glare touch display with PoE support',
      'Preloaded with ConvoCraft Core & order lookup kiosk mode',
      '2-year hardware warranty and magnetic desk stand',
    ],
  },
];

export const INITIAL_ORDERS: Record<string, OrderRecord> = {
  'ORD-1042': {
    orderId: 'ORD-1042',
    customerEmail: 'alex@northstar.io',
    item: 'DeskHub Chat Terminal (Anodized Slate)',
    total: '$229.00',
    status: 'In Transit',
    carrier: 'FedEx Priority',
    trackingCode: 'FX-88412093',
    eta: 'Dec 19, 2026',
    destination: 'Seattle, WA',
    canCancel: false,
  },
  'ORD-2085': {
    orderId: 'ORD-2085',
    customerEmail: 'maya@studio.dev',
    item: 'ConvoCraft Pro Suite Annual Kit',
    total: '$490.00',
    status: 'Preparing Dispatch',
    carrier: 'UPS Ground',
    trackingCode: 'Pending Label',
    eta: 'Dec 21, 2026',
    destination: 'Austin, TX',
    canCancel: true,
  },
  'ORD-3190': {
    orderId: 'ORD-3190',
    customerEmail: 'jordan@acme.co',
    item: 'DeskHub Acoustic Stand + USB-C Dock',
    total: '$89.00',
    status: 'Delivered',
    carrier: 'DHL Express',
    trackingCode: 'DHL-55201944',
    eta: 'Delivered Dec 12, 2026',
    destination: 'Chicago, IL',
    canCancel: false,
  },
};

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'hours',
    key: '1',
    topic: 'Support Hours',
    keywords: ['hours', 'open', 'schedule', 'availability', 'time', 'support hours', 'weekend'],
    question: 'What are your live support and automated assistant hours?',
    answer:
      'The ConvoCraft automated assistant is available 24/7. Live specialist support operates Monday through Friday from 8:00 AM to 8:00 PM EST, and Saturdays from 10:00 AM to 4:00 PM EST.',
    followUp: ['Contact support', 'Check an order', 'help'],
  },
  {
    id: 'shipping',
    key: '2',
    topic: 'Shipping & Delivery',
    keywords: ['shipping', 'delivery', 'ship', 'arrive', 'carrier', 'fedex', 'ups', 'international'],
    question: 'How long does hardware shipping take?',
    answer:
      'In-stock hardware orders ship within 1 business day. Standard US delivery takes 3–5 business days, while Priority Express arrives in 1–2 business days. Digital software plans activate immediately.',
    followUp: ['Track order ORD-1042', 'Return policy', 'help'],
  },
  {
    id: 'returns',
    key: '3',
    topic: 'Returns & Refunds',
    keywords: ['return', 'refund', 'money back', 'exchange', 'warranty', 'guarantee'],
    question: 'What is your return and refund policy?',
    answer:
      'Hardware items include a 30-day hassle-free return window in original packaging, plus a 2-year hardware warranty. Monthly software subscriptions can be canceled anytime with no exit fees.',
    followUp: ['Track an order', 'Cancel an order', 'help'],
  },
  {
    id: 'billing',
    key: '4',
    topic: 'Billing & Plan Changes',
    keywords: ['billing', 'invoice', 'payment', 'upgrade', 'downgrade', 'subscription', 'discount'],
    question: 'Can I switch plans or get annual billing discounts?',
    answer:
      'Yes. You can upgrade or downgrade between Core, Pro Suite, and Enterprise at any point from Account Help. Annual billing includes two months free (17% savings).',
    followUp: ['Compare plans', 'Account help', 'help'],
  },
  {
    id: 'security',
    key: '5',
    topic: 'Security & Session Privacy',
    keywords: ['security', 'privacy', 'data', 'safe', 'encryption', 'gdpr', 'session'],
    question: 'How does ConvoCraft handle session context and privacy?',
    answer:
      'Session state stays scoped to your active conversation so ConvoCraft remembers your name, active flow, and order reference. You can clear all session memory anytime using the "restart" command.',
    followUp: ['Account help', 'restart', 'help'],
  },
  {
    id: 'contact',
    key: '6',
    topic: 'Contact & Escalation',
    keywords: ['contact', 'human', 'agent', 'email', 'phone', 'representative', 'escalate'],
    question: 'How do I reach a human specialist?',
    answer:
      'You can email our support desk at support@convocraft.app, call +1 (800) 555-0194 during live hours, or ask me to check an order or reset your account first.',
    followUp: ['Support hours', 'Account help', 'Share feedback'],
  },
];

export interface ExampleFlowSpec {
  title: string;
  intentGroup: string;
  description: string;
  steps: string[];
  starterPrompt: string;
}

export const EXAMPLE_FLOWS: ExampleFlowSpec[] = [
  {
    title: 'Multi-Step Order Tracking & Email Update',
    intentGroup: 'Order & Account Help',
    description:
      'Looks up an order by ID, displays live fulfillment details, and lets you update the delivery notification email or request cancellation.',
    steps: [
      'Type "track my order" or "ORD-1042"',
      'Inspect carrier, tracking code, and ETA',
      'Choose "Update delivery email" and enter an email address',
      'Type "back" to return to the order actions or "restart" to reset',
    ],
    starterPrompt: 'Track my order',
  },
  {
    title: 'Guided Plan & Product Advisor',
    intentGroup: 'Product Information',
    description:
      'Asks targeted questions about team size and primary goal, remembers your answers in session slots, and recommends the best plan or hardware.',
    steps: [
      'Type "recommend a plan"',
      'Select your team size (Solo, 2–10, or 10+)',
      'Select your primary goal (Support, Sales, or Counter Kiosk)',
      'Review tailored recommendation and pricing breakdown',
    ],
    starterPrompt: 'Recommend a plan for my team',
  },
  {
    title: 'Nested Help Menu & FAQ Explorer',
    intentGroup: 'FAQs & Session Controls',
    description:
      'Demonstrates hierarchical menu navigation with numbered selections, natural phrasing, and full history stack support via "back".',
    steps: [
      'Type "help" to open the root menu',
      'Choose "3" for Frequently Asked Questions',
      'Pick a topic or type "What is your return policy?"',
      'Use "back" to step upward through previous menus',
    ],
    starterPrompt: 'help',
  },
  {
    title: 'Guided Feedback Collection',
    intentGroup: 'Feedback',
    description:
      'Collects a 1–5 rating, categorizes your input, records optional notes, and saves the entry to your active session summary.',
    steps: [
      'Type "leave feedback"',
      'Enter a rating from 1 to 5',
      'Select a category (Accuracy, Speed, Interface, Support)',
      'Add a short comment or type "skip"',
    ],
    starterPrompt: 'I want to leave feedback',
  },
];
