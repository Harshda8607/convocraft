import { FAQ_ITEMS, PRODUCTS } from '../data/knowledgeBase';
import {
  extractEmail,
  extractOrderId,
  extractRating,
  NormalizedInput,
} from './normalizer';
import {
  loadOrdersStore,
  pushHistorySnapshot,
  saveOrdersStore,
} from './session';
import { BotResponse, FlowId, MenuOption, SessionState } from './types';

export interface FlowStepResult {
  handled: boolean;
  session: SessionState;
  response?: BotResponse;
}

/**
 * Helper to build the root nested help menu response.
 */
export function buildHelpMenuResponse(session: SessionState): BotResponse {
  const greetingPrefix = session.slots.userName
    ? `${session.slots.userName}, here is the ConvoCraft help menu.`
    : 'Here is the ConvoCraft help menu.';

  const options: MenuOption[] = [
    {
      key: '1',
      label: 'Product & Plan Information',
      description: 'Browse catalog or launch the guided Plan Advisor',
      value: '1',
    },
    {
      key: '2',
      label: 'Order & Account Help',
      description: 'Track orders, update delivery email, or reset access',
      value: '2',
    },
    {
      key: '3',
      label: 'Frequently Asked Questions',
      description: 'Hours, shipping, returns, billing, and privacy',
      value: '3',
    },
    {
      key: '4',
      label: 'Share Feedback',
      description: 'Submit a quick rating and improvement note',
      value: '4',
    },
  ];

  return {
    text: `${greetingPrefix} Choose a topic by number or name, or type a question directly.`,
    intentLabel: 'Help Menu',
    intentGroup: 'session_control',
    menuOptions: options,
    quickReplies: ['1. Products', '2. Order Help', '3. FAQs', '4. Feedback'],
  };
}

/**
 * Renders the appropriate prompt when entering or returning to a specific flow + step.
 */
export function renderStatePrompt(session: SessionState): BotResponse {
  const { activeFlow, currentStep } = session;

  if (activeFlow === 'help_menu') {
    return buildHelpMenuResponse(session);
  } else if (activeFlow === 'product_catalog') {
    if (currentStep === 'details' && session.slots.selectedProductId) {
      const product = PRODUCTS.find((p) => p.id === session.slots.selectedProductId);
      if (product) {
        return {
          text: `${product.name} (${product.audience}) — ${product.summary}`,
          intentLabel: 'Product Details',
          intentGroup: 'product',
          detailCard: {
            title: product.name,
            subtitle: `${product.category} · ${product.price}`,
            items: product.highlights.map((h, idx) => ({
              label: `Feature ${idx + 1}`,
              value: h,
            })),
          },
          quickReplies: ['Recommend a plan', 'Browse all products', 'back', 'help'],
        };
      }
    }

    return {
      text: 'Select a product or plan below to view specifications, or start the Guided Plan Advisor for a tailored recommendation.',
      intentLabel: 'Product Catalog',
      intentGroup: 'product',
      menuOptions: [
        ...PRODUCTS.map((p) => ({
          key: p.key,
          label: `${p.name} (${p.price})`,
          description: p.audience,
          value: p.key,
        })),
        {
          key: '5',
          label: 'Launch Guided Plan Advisor',
          description: 'Answer 2 quick questions for a recommendation',
          value: 'recommend',
        },
      ],
      quickReplies: ['1', '2', '3', 'Recommend a plan', 'back'],
    };
  } else if (activeFlow === 'product_advisor') {
    if (currentStep === 'ask_team_size') {
      return {
        text: 'Step 1 of 2 — How large is the team that will use ConvoCraft?',
        intentLabel: 'Plan Advisor · Team Size',
        intentGroup: 'product',
        menuOptions: [
          { key: '1', label: 'Solo Builder', description: '1 person', value: 'solo' },
          { key: '2', label: 'Growing Team', description: '2 to 10 people', value: 'team' },
          { key: '3', label: 'Scaling Organization', description: '10+ people', value: 'enterprise' },
        ],
        quickReplies: ['Solo', '2-10 people', '10+ people', 'back'],
      };
    }

    return {
      text: `Step 2 of 2 — Got it (${session.slots.advisorTeamSize || 'team noted'}). What is your primary goal?`,
      intentLabel: 'Plan Advisor · Primary Goal',
      intentGroup: 'product',
      menuOptions: [
        { key: '1', label: 'Customer Support Automation', description: 'FAQ & ticket triage', value: 'support' },
        { key: '2', label: 'Order & Account Self-Service', description: 'Tracking & workflows', value: 'orders' },
        { key: '3', label: 'In-Person Counter Kiosk', description: 'Physical reception desk', value: 'kiosk' },
      ],
      quickReplies: ['Support automation', 'Order self-service', 'Counter kiosk', 'back'],
    };
  } else if (activeFlow === 'order_lookup') {
    if (currentStep === 'ask_order_id') {
      return {
        text: 'Please enter your 4-digit Order ID (for example: ORD-1042, ORD-2085, or ORD-3190).',
        intentLabel: 'Order Lookup',
        intentGroup: 'order_account',
        quickReplies: ['ORD-1042', 'ORD-2085', 'ORD-3190', 'Account help', 'back'],
      };
    } else if (currentStep === 'order_actions' && session.slots.orderId) {
      const orders = loadOrdersStore();
      const order = orders[session.slots.orderId];
      if (order) {
        return {
          text: `Loaded order ${order.orderId}. What would you like to do next?`,
          intentLabel: 'Order Actions',
          intentGroup: 'order_account',
          detailCard: {
            title: `Order ${order.orderId}`,
            subtitle: `${order.status} · ${order.total}`,
            items: [
              { label: 'Item', value: order.item },
              { label: 'Carrier & Tracking', value: `${order.carrier} (${order.trackingCode})` },
              { label: 'Destination', value: order.destination },
              { label: 'Estimated Delivery', value: order.eta },
              { label: 'Notification Email', value: order.customerEmail },
            ],
          },
          menuOptions: [
            { key: '1', label: 'Update delivery email', value: 'update email' },
            { key: '2', label: 'Request cancellation', value: 'cancel order' },
            { key: '3', label: 'Check another order', value: 'another order' },
          ],
          quickReplies: ['Update delivery email', 'Request cancellation', 'Check another order', 'back'],
        };
      }
    } else if (currentStep === 'update_email') {
      return {
        text: `Enter the new email address for order ${session.slots.orderId ?? ''}.`,
        intentLabel: 'Order Email Update',
        intentGroup: 'order_account',
        quickReplies: ['alex.new@northstar.io', 'back', 'help'],
      };
    }
  } else if (activeFlow === 'account_help') {
    if (currentStep === 'menu') {
      return {
        text: 'Account Assistance — Select what you need help with:',
        intentLabel: 'Account Help Menu',
        intentGroup: 'order_account',
        menuOptions: [
          { key: '1', label: 'Send Password Reset Link', value: 'reset password' },
          { key: '2', label: 'Update Account Email', value: 'update email' },
          { key: '3', label: 'Switch or Cancel Plan', value: 'billing' },
          { key: '4', label: 'View Active Session Profile', value: 'profile' },
        ],
        quickReplies: ['Reset password', 'Update email', 'View session profile', 'back'],
      };
    } else if (currentStep === 'reset_email') {
      return {
        text: 'Enter the email address associated with your account to send a password reset link.',
        intentLabel: 'Password Reset',
        intentGroup: 'order_account',
        quickReplies: ['alex@northstar.io', 'back', 'help'],
      };
    } else if (currentStep === 'change_email') {
      return {
        text: 'Enter the new email address you would like saved to your session profile.',
        intentLabel: 'Account Email Update',
        intentGroup: 'order_account',
        quickReplies: ['maya@studio.dev', 'back', 'help'],
      };
    }
  } else if (activeFlow === 'faq_browser') {
    return {
      text: 'Frequently Asked Questions — Choose a topic number or ask any question in your own words.',
      intentLabel: 'FAQ Menu',
      intentGroup: 'faq',
      menuOptions: FAQ_ITEMS.map((item) => ({
        key: item.key,
        label: item.topic,
        description: item.question,
        value: item.key,
      })),
      quickReplies: ['Support hours', 'Shipping', 'Returns', 'Security', 'back'],
    };
  } else if (activeFlow === 'feedback_flow') {
    if (currentStep === 'ask_rating') {
      return {
        text: 'Step 1 of 3 — On a scale from 1 to 5, how helpful has ConvoCraft been today?',
        intentLabel: 'Feedback · Rating',
        intentGroup: 'feedback',
        menuOptions: [
          { key: '5', label: '5 — Excellent', value: '5' },
          { key: '4', label: '4 — Great', value: '4' },
          { key: '3', label: '3 — Good', value: '3' },
          { key: '2', label: '2 — Fair', value: '2' },
          { key: '1', label: '1 — Needs Work', value: '1' },
        ],
        quickReplies: ['5', '4', '3', 'back'],
      };
    } else if (currentStep === 'ask_category') {
      return {
        text: 'Step 2 of 3 — Which area does your feedback focus on?',
        intentLabel: 'Feedback · Category',
        intentGroup: 'feedback',
        menuOptions: [
          { key: '1', label: 'Intent Accuracy', value: 'Intent Accuracy' },
          { key: '2', label: 'Response Clarity', value: 'Response Clarity' },
          { key: '3', label: 'Menu & Flow Navigation', value: 'Menu & Flow Navigation' },
          { key: '4', label: 'Interface Design', value: 'Interface Design' },
        ],
        quickReplies: ['Intent Accuracy', 'Response Clarity', 'Interface Design', 'back'],
      };
    } else if (currentStep === 'ask_comment') {
      return {
        text: 'Step 3 of 3 — Add a short comment to include with your rating, or type "skip" to submit now.',
        intentLabel: 'Feedback · Comment',
        intentGroup: 'feedback',
        quickReplies: ['Very clear and fast!', 'skip', 'back'],
      };
    }
  }

  return {
    text: 'You are back at the main assistant prompt. Ask a question or type "help" to browse topics.',
    intentLabel: 'Ready',
    intentGroup: 'session_control',
    quickReplies: ['Track my order', 'Products', 'FAQ', 'help'],
  };
}

/**
 * Transitions session state cleanly while preserving the back-navigation stack.
 */
export function transitionTo(
  session: SessionState,
  flow: FlowId,
  step: string,
  topic: string,
  stepLabel: string,
  slotUpdates?: Partial<SessionState['slots']>,
): SessionState {
  const historyStack = pushHistorySnapshot(session);
  return {
    ...session,
    activeFlow: flow,
    currentStep: step,
    activeTopic: topic,
    stepLabel,
    historyStack,
    slots: {
      ...session.slots,
      ...slotUpdates,
    },
  };
}

/**
 * Processes user input inside the currently active guided flow.
 */
export function handleActiveFlowInput(
  input: NormalizedInput,
  session: SessionState,
): FlowStepResult {
  const { activeFlow, currentStep } = session;
  const text = input.normalized;

  // 1. Root Help Menu
  if (activeFlow === 'help_menu') {
    if (text === '1' || text.includes('product') || text.includes('plan')) {
      const next = transitionTo(
        session,
        'product_catalog',
        'browse',
        'Product & Plan Info',
        'Browsing catalog',
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    } else if (text === '2' || text.includes('order') || text.includes('account')) {
      const next = transitionTo(
        session,
        'order_lookup',
        'ask_order_id',
        'Order & Account Help',
        'Awaiting Order ID',
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    } else if (text === '3' || text.includes('faq') || text.includes('question')) {
      const next = transitionTo(
        session,
        'faq_browser',
        'browse',
        'Frequently Asked Questions',
        'Selecting FAQ topic',
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    } else if (text === '4' || text.includes('feedback') || text.includes('rate')) {
      const next = transitionTo(
        session,
        'feedback_flow',
        'ask_rating',
        'Feedback Survey',
        'Step 1/3 · Rating',
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    }
    return { handled: false, session };
  }

  // 2. Product Catalog Flow
  if (activeFlow === 'product_catalog') {
    if (
      text === '5' ||
      text.includes('recommend') ||
      text.includes('advisor') ||
      text.includes('choose')
    ) {
      const next = transitionTo(
        session,
        'product_advisor',
        'ask_team_size',
        'Guided Plan Advisor',
        'Step 1/2 · Team Size',
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    }

    const matchedProduct = PRODUCTS.find(
      (p) =>
        text === p.key ||
        text.includes(p.id) ||
        text.includes(p.name.toLowerCase()),
    );

    if (matchedProduct) {
      const next = transitionTo(
        session,
        'product_catalog',
        'details',
        'Product & Plan Info',
        `Viewing ${matchedProduct.name}`,
        { selectedProductId: matchedProduct.id },
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    }

    if (text.includes('browse') || text.includes('all product') || text.includes('list')) {
      const next = transitionTo(
        session,
        'product_catalog',
        'browse',
        'Product & Plan Info',
        'Browsing catalog',
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    }

    return { handled: false, session };
  }

  // 3. Guided Plan Advisor (Multi-Step)
  if (activeFlow === 'product_advisor') {
    if (currentStep === 'ask_team_size') {
      let teamSize: string | null = null;
      if (text === '1' || text.includes('solo') || text.includes('just me') || text === '1 person') {
        teamSize = 'Solo Builder (1 person)';
      } else if (
        text === '2' ||
        text.includes('2') ||
        text.includes('small') ||
        text.includes('growing') ||
        text.includes('team')
      ) {
        teamSize = 'Growing Team (2–10 people)';
      } else if (
        text === '3' ||
        text.includes('10') ||
        text.includes('large') ||
        text.includes('enterprise') ||
        text.includes('scaling')
      ) {
        teamSize = 'Scaling Organization (10+ people)';
      }

      if (teamSize) {
        const next = transitionTo(
          session,
          'product_advisor',
          'ask_goal',
          'Guided Plan Advisor',
          'Step 2/2 · Primary Goal',
          { advisorTeamSize: teamSize },
        );
        return { handled: true, session: next, response: renderStatePrompt(next) };
      }

      return {
        handled: true,
        session,
        response: {
          text: 'Please choose your team size: 1 (Solo), 2 (2–10 people), or 3 (10+ people). Type "back" to cancel.',
          intentLabel: 'Advisor Clarification',
          intentGroup: 'product',
          quickReplies: ['Solo', '2-10 people', '10+ people', 'back'],
        },
      };
    }

    if (currentStep === 'ask_goal') {
      let goal: string | null = null;
      let recommendedId = 'pro';

      if (text === '1' || text.includes('support') || text.includes('faq') || text.includes('ticket')) {
        goal = 'Customer Support Automation';
        recommendedId = session.slots.advisorTeamSize?.includes('Solo')
          ? 'starter'
          : session.slots.advisorTeamSize?.includes('10+')
            ? 'enterprise'
            : 'pro';
      } else if (text === '2' || text.includes('order') || text.includes('self')) {
        goal = 'Order & Account Self-Service';
        recommendedId = session.slots.advisorTeamSize?.includes('10+') ? 'enterprise' : 'pro';
      } else if (text === '3' || text.includes('kiosk') || text.includes('counter') || text.includes('hardware')) {
        goal = 'In-Person Counter Kiosk';
        recommendedId = 'deskhub';
      }

      if (goal) {
        const recommended = PRODUCTS.find((p) => p.id === recommendedId) ?? PRODUCTS[1];
        const next = transitionTo(
          session,
          'product_catalog',
          'details',
          'Product & Plan Info',
          `Recommended: ${recommended.name}`,
          {
            advisorGoal: goal,
            selectedProductId: recommended.id,
          },
        );

        return {
          handled: true,
          session: next,
          response: {
            text:
              `Based on your ${session.slots.advisorTeamSize ?? 'team'} and focus on ${goal}, ` +
              `I recommend ${recommended.name} (${recommended.price}).`,
            intentLabel: 'Plan Recommendation',
            intentGroup: 'product',
            detailCard: {
              title: `Recommended: ${recommended.name}`,
              subtitle: `${recommended.price} · ${recommended.audience}`,
              items: [
                { label: 'Team Size', value: session.slots.advisorTeamSize ?? 'Standard' },
                { label: 'Primary Goal', value: goal },
                ...recommended.highlights.map((h, i) => ({
                  label: `Included ${i + 1}`,
                  value: h,
                })),
              ],
            },
            quickReplies: ['Compare all products', 'Ask an FAQ', 'Share feedback', 'help'],
          },
        };
      }

      return {
        handled: true,
        session,
        response: {
          text: 'Please choose a primary goal: 1 (Support automation), 2 (Order self-service), or 3 (Counter kiosk).',
          intentLabel: 'Advisor Clarification',
          intentGroup: 'product',
          quickReplies: ['Support automation', 'Order self-service', 'Counter kiosk', 'back'],
        },
      };
    }
  }

  // 4. Order Lookup & Management Flow
  if (activeFlow === 'order_lookup') {
    const orders = loadOrdersStore();

    if (currentStep === 'ask_order_id') {
      if (
        text.includes('account') ||
        text.includes('faq') ||
        text.includes('product') ||
        text.includes('feedback')
      ) {
        return { handled: false, session };
      }

      const orderId = extractOrderId(input.raw);
      if (!orderId) {
        return {
          handled: true,
          session,
          response: {
            text: 'I could not detect a 4-digit Order ID. Try entering ORD-1042, ORD-2085, or ORD-3190, or type "back".',
            intentLabel: 'Order ID Needed',
            intentGroup: 'order_account',
            quickReplies: ['ORD-1042', 'ORD-2085', 'ORD-3190', 'back'],
          },
        };
      }

      const order = orders[orderId];
      if (!order) {
        return {
          handled: true,
          session,
          response: {
            text: `No order matching ${orderId} was found in the catalog. Available sample orders are ORD-1042, ORD-2085, and ORD-3190.`,
            intentLabel: 'Order Not Found',
            intentGroup: 'order_account',
            quickReplies: ['ORD-1042', 'ORD-2085', 'ORD-3190', 'help'],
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
        handled: true,
        session: next,
        response: renderStatePrompt(next),
      };
    }

    if (currentStep === 'order_actions' && session.slots.orderId) {
      const order = orders[session.slots.orderId];
      if (!order) {
        return { handled: false, session };
      }

      if (text === '1' || text.includes('email') || text.includes('update')) {
        const next = transitionTo(
          session,
          'order_lookup',
          'update_email',
          'Order & Account Help',
          `Updating email for ${order.orderId}`,
        );
        return { handled: true, session: next, response: renderStatePrompt(next) };
      } else if (text === '2' || text.includes('cancel')) {
        if (!order.canCancel) {
          return {
            handled: true,
            session,
            response: {
              text:
                `Order ${order.orderId} currently has status "${order.status}" and can no longer be canceled online. ` +
                'Once delivered, you can initiate a 30-day hassle-free return.',
              intentLabel: 'Cancellation Unavailable',
              intentGroup: 'order_account',
              quickReplies: ['Update delivery email', 'Return policy', 'Check another order', 'back'],
            },
          };
        }

        const updatedOrders = {
          ...orders,
          [order.orderId]: {
            ...order,
            status: 'Cancellation Requested',
            canCancel: false,
          },
        };
        saveOrdersStore(updatedOrders);

        return {
          handled: true,
          session,
          response: {
            text: `Cancellation requested for ${order.orderId}. A confirmation notice has been queued for ${order.customerEmail}.`,
            intentLabel: 'Order Canceled',
            intentGroup: 'order_account',
            detailCard: {
              title: `Order ${order.orderId}`,
              subtitle: 'Status Updated',
              items: [
                { label: 'New Status', value: 'Cancellation Requested' },
                { label: 'Refund Amount', value: order.total },
                { label: 'Confirmation Email', value: order.customerEmail },
              ],
            },
            quickReplies: ['Check another order', 'Share feedback', 'help'],
          },
        };
      } else if (text === '3' || text.includes('another') || text.includes('different')) {
        const next = transitionTo(
          session,
          'order_lookup',
          'ask_order_id',
          'Order & Account Help',
          'Awaiting Order ID',
        );
        return { handled: true, session: next, response: renderStatePrompt(next) };
      }
    }

    if (currentStep === 'update_email' && session.slots.orderId) {
      const newEmail = extractEmail(input.raw);
      if (!newEmail) {
        return {
          handled: true,
          session,
          response: {
            text: 'That does not look like a valid email address. Please enter an email such as alex@company.com, or type "back".',
            intentLabel: 'Email Validation',
            intentGroup: 'order_account',
            quickReplies: ['alex.new@northstar.io', 'back'],
          },
        };
      }

      const order = orders[session.slots.orderId];
      if (order) {
        saveOrdersStore({
          ...orders,
          [order.orderId]: {
            ...order,
            customerEmail: newEmail,
          },
        });
      }

      const next = transitionTo(
        session,
        'order_lookup',
        'order_actions',
        'Order & Account Help',
        `Managing ${session.slots.orderId}`,
        { accountEmail: newEmail },
      );

      return {
        handled: true,
        session: next,
        response: {
          text: `Delivery notification email for ${session.slots.orderId} has been updated to ${newEmail}.`,
          intentLabel: 'Order Email Updated',
          intentGroup: 'order_account',
          quickReplies: ['Check another order', 'Account help', 'Share feedback', 'help'],
        },
      };
    }
  }

  // 5. Account Help Flow
  if (activeFlow === 'account_help') {
    if (currentStep === 'menu') {
      if (text === '1' || text.includes('password') || text.includes('reset')) {
        const next = transitionTo(
          session,
          'account_help',
          'reset_email',
          'Account Assistance',
          'Password Reset',
        );
        return { handled: true, session: next, response: renderStatePrompt(next) };
      } else if (text === '2' || text.includes('email')) {
        const next = transitionTo(
          session,
          'account_help',
          'change_email',
          'Account Assistance',
          'Updating Email',
        );
        return { handled: true, session: next, response: renderStatePrompt(next) };
      } else if (text === '3' || text.includes('billing') || text.includes('plan') || text.includes('switch')) {
        const next = transitionTo(
          session,
          'product_advisor',
          'ask_team_size',
          'Guided Plan Advisor',
          'Step 1/2 · Team Size',
        );
        return {
          handled: true,
          session: next,
          response: {
            text: 'You can switch plans anytime without downtime. Let us quickly verify the right tier for your team first.',
            intentLabel: 'Billing & Plan Switch',
            intentGroup: 'order_account',
            menuOptions: [
              { key: '1', label: 'Solo Builder (1 person)', value: 'solo' },
              { key: '2', label: 'Growing Team (2–10 people)', value: 'team' },
              { key: '3', label: 'Scaling Organization (10+)', value: 'enterprise' },
            ],
            quickReplies: ['Solo', '2-10 people', '10+ people', 'back'],
          },
        };
      } else if (text === '4' || text.includes('profile') || text.includes('session')) {
        return {
          handled: true,
          session,
          response: {
            text: 'Here are the details currently remembered in your active ConvoCraft session:',
            intentLabel: 'Session Profile',
            intentGroup: 'order_account',
            detailCard: {
              title: `Session ${session.sessionId}`,
              subtitle: `${session.turnCount + 1} messages processed`,
              items: [
                { label: 'Name', value: session.slots.userName ?? 'Not provided yet' },
                { label: 'Saved Email', value: session.slots.accountEmail ?? 'Not provided yet' },
                { label: 'Active Order Ref', value: session.slots.orderId ?? 'None' },
                {
                  label: 'Feedback Submitted',
                  value: `${session.slots.feedbackHistory.length} entry(s)`,
                },
              ],
            },
            quickReplies: ['Update email', 'Reset password', 'back', 'help'],
          },
        };
      }
    }

    if (currentStep === 'reset_email') {
      const email = extractEmail(input.raw);
      if (!email) {
        return {
          handled: true,
          session,
          response: {
            text: 'Please provide a valid email address (for example: alex@northstar.io) so I know where to send the reset link.',
            intentLabel: 'Email Validation',
            intentGroup: 'order_account',
            quickReplies: ['alex@northstar.io', 'back'],
          },
        };
      }

      const next = transitionTo(
        session,
        'account_help',
        'menu',
        'Account Assistance',
        'Account Menu',
        { accountEmail: email },
      );

      return {
        handled: true,
        session: next,
        response: {
          text: `A password reset link has been dispatched to ${email}. It remains valid for 30 minutes.`,
          intentLabel: 'Reset Link Sent',
          intentGroup: 'order_account',
          quickReplies: ['View session profile', 'Track an order', 'help'],
        },
      };
    }

    if (currentStep === 'change_email') {
      const email = extractEmail(input.raw);
      if (!email) {
        return {
          handled: true,
          session,
          response: {
            text: 'Please enter a valid email address (e.g. name@domain.com) or type "back".',
            intentLabel: 'Email Validation',
            intentGroup: 'order_account',
            quickReplies: ['maya@studio.dev', 'back'],
          },
        };
      }

      const next = transitionTo(
        session,
        'account_help',
        'menu',
        'Account Assistance',
        'Account Menu',
        { accountEmail: email },
      );

      return {
        handled: true,
        session: next,
        response: {
          text: `Your session profile email has been updated to ${email}.`,
          intentLabel: 'Profile Updated',
          intentGroup: 'order_account',
          quickReplies: ['View session profile', 'back', 'help'],
        },
      };
    }
  }

  // 6. FAQ Browser Flow
  if (activeFlow === 'faq_browser') {
    const matchedFaq = FAQ_ITEMS.find(
      (item) =>
        text === item.key ||
        text === item.id ||
        item.keywords.some((kw) => text.includes(kw)),
    );

    if (matchedFaq) {
      return {
        handled: true,
        session: {
          ...session,
          stepLabel: `Reading: ${matchedFaq.topic}`,
        },
        response: {
          text: `${matchedFaq.question}\n\n${matchedFaq.answer}`,
          intentLabel: `FAQ · ${matchedFaq.topic}`,
          intentGroup: 'faq',
          quickReplies: [...matchedFaq.followUp, 'back'],
        },
      };
    }
  }

  // 7. Guided Feedback Flow (3 steps)
  if (activeFlow === 'feedback_flow') {
    if (currentStep === 'ask_rating') {
      const rating = extractRating(input.raw);
      if (!rating) {
        return {
          handled: true,
          session,
          response: {
            text: 'Please enter a rating between 1 and 5 (for example: "5" or "4 stars").',
            intentLabel: 'Feedback Validation',
            intentGroup: 'feedback',
            quickReplies: ['5', '4', '3', '2', 'back'],
          },
        };
      }

      const next = transitionTo(
        session,
        'feedback_flow',
        'ask_category',
        'Feedback Survey',
        'Step 2/3 · Category',
        { feedbackRating: rating },
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    }

    if (currentStep === 'ask_category') {
      const categoryMap: Record<string, string> = {
        '1': 'Intent Accuracy',
        accuracy: 'Intent Accuracy',
        '2': 'Response Clarity',
        clarity: 'Response Clarity',
        '3': 'Menu & Flow Navigation',
        navigation: 'Menu & Flow Navigation',
        menu: 'Menu & Flow Navigation',
        flow: 'Menu & Flow Navigation',
        '4': 'Interface Design',
        interface: 'Interface Design',
        design: 'Interface Design',
        ui: 'Interface Design',
      };

      let chosenCategory = '';
      for (const [key, label] of Object.entries(categoryMap)) {
        if (text === key || text.includes(key)) {
          chosenCategory = label;
          break;
        }
      }

      if (!chosenCategory) {
        chosenCategory = input.trimmed.slice(0, 40);
      }

      const next = transitionTo(
        session,
        'feedback_flow',
        'ask_comment',
        'Feedback Survey',
        'Step 3/3 · Comment',
        { feedbackCategory: chosenCategory },
      );
      return { handled: true, session: next, response: renderStatePrompt(next) };
    }

    if (currentStep === 'ask_comment') {
      const comment =
        text === 'skip' || text === 'no' || text === 'none'
          ? 'No additional comment provided.'
          : input.trimmed;

      const rating = session.slots.feedbackRating ?? 5;
      const category = session.slots.feedbackCategory ?? 'General Experience';
      const entry = {
        rating,
        category,
        comment,
        submittedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      const next: SessionState = {
        ...session,
        activeFlow: 'idle',
        currentStep: 'ready',
        activeTopic: 'General Assistant',
        stepLabel: 'Ready for input',
        historyStack: [],
        slots: {
          ...session.slots,
          feedbackHistory: [...session.slots.feedbackHistory, entry],
        },
      };

      const nameNote = session.slots.userName ? `Thank you, ${session.slots.userName}! ` : 'Thank you! ';

      return {
        handled: true,
        session: next,
        response: {
          text: `${nameNote}Your feedback has been recorded in this session.`,
          intentLabel: 'Feedback Saved',
          intentGroup: 'feedback',
          detailCard: {
            title: 'Feedback Summary',
            subtitle: `Rating ${rating}/5 · ${category}`,
            items: [
              { label: 'Score', value: `${rating} out of 5` },
              { label: 'Focus Area', value: category },
              { label: 'Comment', value: comment },
            ],
          },
          quickReplies: ['Track an order', 'Browse products', 'help'],
        },
      };
    }
  }

  return { handled: false, session };
}
