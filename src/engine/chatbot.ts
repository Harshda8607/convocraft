import { handleActiveFlowInput, renderStatePrompt } from './flows';
import { classifyIntent, INTENT_HANDLERS } from './intents';
import { isBlankInput, normalizeInput } from './normalizer';
import { ProcessResult, SessionState } from './types';

/**
 * Main conversational entry point.
 * Handles blank input, exited-session resume/restart, global session commands,
 * active multi-step flows, and top-level intent classification with safe error boundaries.
 */
export function processUserMessage(
  rawInput: string,
  session: SessionState,
): ProcessResult {
  try {
    // 1. Graceful handling for blank/whitespace-only input
    if (isBlankInput(rawInput)) {
      return {
        session,
        response: {
          text: 'It looks like your message was empty. Type a question, choose a quick reply, or enter "help" to see available topics.',
          intentLabel: 'Empty Input Guard',
          intentGroup: 'fallback',
          quickReplies: ['help', 'Track my order', 'Products & plans'],
          isError: true,
        },
        quickReplies: ['help', 'Track my order', 'Products & plans'],
      };
    }

    const input = normalizeInput(rawInput);

    // 2. Exited session guard (allows resuming or restarting seamlessly)
    if (session.isExited) {
      if (
        input.normalized === 'resume' ||
        input.normalized === 'continue' ||
        input.normalized === 'back'
      ) {
        const resumed: SessionState = {
          ...session,
          isExited: false,
          activeTopic:
            session.activeFlow === 'idle' ? 'General Assistant' : session.activeTopic,
          stepLabel:
            session.activeFlow === 'idle' ? 'Ready for input' : session.stepLabel,
          turnCount: session.turnCount + 1,
          lastIntent: 'session_resume',
        };
        const prompt = renderStatePrompt(resumed);
        return {
          session: resumed,
          response: {
            ...prompt,
            text: `Session resumed. ${prompt.text}`,
            intentLabel: 'Session Resumed',
          },
          quickReplies: prompt.quickReplies ?? ['help', 'Track my order', 'restart'],
        };
      } else if (
        input.normalized === 'restart' ||
        input.normalized === 'new session' ||
        input.normalized === 'reset'
      ) {
        const restarted = INTENT_HANDLERS.cmd_restart(input, session, {
          key: 'cmd_restart',
        });
        return {
          session: restarted.session,
          response: restarted.response,
          quickReplies: restarted.response.quickReplies ?? ['help'],
          shouldClearTranscript: restarted.shouldClearTranscript,
        };
      }

      return {
        session,
        response: {
          text: 'This session has already ended. Type "resume" to pick up where you left off, or "restart" to begin a fresh conversation.',
          intentLabel: 'Session Closed',
          intentGroup: 'session_control',
          quickReplies: ['resume', 'restart'],
        },
        quickReplies: ['resume', 'restart'],
      };
    }

    // 3. Always allow global session commands (help, back, restart, exit) mid-flow
    const intentMatch = classifyIntent(input);
    if (
      intentMatch.key === 'cmd_help' ||
      intentMatch.key === 'cmd_back' ||
      intentMatch.key === 'cmd_restart' ||
      intentMatch.key === 'cmd_exit'
    ) {
      const result = INTENT_HANDLERS[intentMatch.key](input, session, intentMatch);
      const nextSession: SessionState = {
        ...result.session,
        turnCount:
          intentMatch.key === 'cmd_restart' ? 0 : session.turnCount + 1,
        lastIntent: intentMatch.key,
      };
      return {
        session: nextSession,
        response: result.response,
        quickReplies: result.response.quickReplies ?? ['help', 'back'],
        shouldClearTranscript: result.shouldClearTranscript,
      };
    }

    // 4. Delegate to active multi-step flow if one is in progress
    if (session.activeFlow !== 'idle') {
      const flowResult = handleActiveFlowInput(input, session);
      if (flowResult.handled && flowResult.response) {
        const nextSession: SessionState = {
          ...flowResult.session,
          turnCount: session.turnCount + 1,
          lastIntent: `${session.activeFlow}:${session.currentStep}`,
        };
        return {
          session: nextSession,
          response: flowResult.response,
          quickReplies: flowResult.response.quickReplies ?? ['back', 'help'],
        };
      }
    }

    // 5. Route via global intent handler map
    const handler = INTENT_HANDLERS[intentMatch.key] ?? INTENT_HANDLERS.fallback;
    const routed = handler(input, session, intentMatch);
    const updatedSession: SessionState = {
      ...routed.session,
      turnCount: session.turnCount + 1,
      lastIntent: intentMatch.key,
    };

    return {
      session: updatedSession,
      response: routed.response,
      quickReplies: routed.response.quickReplies ?? ['help', 'Track my order'],
    };
  } catch {
    return {
      session,
      response: {
        text: 'Something unexpected occurred while routing your message. Your session is safe—try rephrasing or type "help" to continue.',
        intentLabel: 'Recovered Error',
        intentGroup: 'fallback',
        quickReplies: ['help', 'back', 'restart'],
        isError: true,
      },
      quickReplies: ['help', 'back', 'restart'],
    };
  }
}
