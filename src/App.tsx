import React, { useEffect, useRef, useState } from 'react';
import { PanelLeft, Send, RotateCcw } from 'lucide-react';
import { ChatMessageItem } from './components/ChatMessageItem';
import { FlowsView } from './components/FlowsView';
import { SessionSidebar } from './components/SessionSidebar';
import { SetupGuideView } from './components/SetupGuideView';
import { AppView, TopBar } from './components/TopBar';
import { processUserMessage } from './engine/chatbot';
import { renderStatePrompt } from './engine/flows';
import {
  clearStoredSession,
  createInitialSession,
  createWelcomeMessage,
  formatTimestamp,
  getInitialQuickReplies,
  loadStoredSession,
  saveSessionState,
} from './engine/session';
import { ChatMessage, SessionState } from './engine/types';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('workspace');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [initialStored] = useState(() => loadStoredSession());

  const [session, setSession] = useState<SessionState>(() =>
    initialStored ? initialStored.session : createInitialSession(),
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    initialStored ? initialStored.messages : [createWelcomeMessage()],
  );

  const [quickReplies, setQuickReplies] = useState<string[]>(() => {
    if (initialStored && initialStored.session.activeFlow !== 'idle') {
      return renderStatePrompt(initialStored.session).quickReplies ?? getInitialQuickReplies();
    }
    if (initialStored && initialStored.session.isExited) {
      return ['resume', 'restart'];
    }
    return getInitialQuickReplies();
  });
  const [inputValue, setInputValue] = useState('');
  const [inputNotice, setInputNotice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Persist active conversation and session slots locally
  useEffect(() => {
    saveSessionState(session, messages);
  }, [session, messages]);

  // Smoothly scroll to the latest message inside the workspace
  useEffect(() => {
    if (activeView === 'workspace') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeView]);

  const handleNewSession = () => {
    clearStoredSession();
    const freshSession = createInitialSession();
    const welcome = createWelcomeMessage();
    setSession(freshSession);
    setMessages([welcome]);
    setQuickReplies(getInitialQuickReplies());
    setInputValue('');
    setInputNotice(null);
    setActiveView('workspace');
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const sendMessage = (rawText: string) => {
    setInputNotice(null);

    const trimmed = rawText.trim();
    if (!trimmed) {
      // Handle blank input gracefully via the engine and clear input
      const result = processUserMessage(rawText, session);
      const botMsg: ChatMessage = {
        id: `msg-bot-${Date.now()}`,
        sender: 'assistant',
        timestamp: formatTimestamp(),
        text: result.response.text,
        intentLabel: result.response.intentLabel,
        intentGroup: result.response.intentGroup,
        isError: result.response.isError,
      };
      setMessages((prev) => [...prev, botMsg]);
      setQuickReplies(result.quickReplies);
      setInputValue('');
      setInputNotice('Please type a message or choose a quick reply below.');
      return;
    }

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      timestamp: formatTimestamp(),
      text: trimmed,
    };

    const result = processUserMessage(trimmed, session);

    if (result.shouldClearTranscript) {
      const welcome = createWelcomeMessage();
      const restartedNote: ChatMessage = {
        id: `msg-bot-${Date.now() + 1}`,
        sender: 'assistant',
        timestamp: formatTimestamp(),
        text: result.response.text,
        intentLabel: result.response.intentLabel,
        intentGroup: result.response.intentGroup,
      };
      setSession(result.session);
      setMessages([restartedNote, welcome]);
      setQuickReplies(getInitialQuickReplies());
      setInputValue('');
      return;
    }

    const botMsg: ChatMessage = {
      id: `msg-bot-${Date.now() + 1}`,
      sender: 'assistant',
      timestamp: formatTimestamp(),
      text: result.response.text,
      intentLabel: result.response.intentLabel,
      intentGroup: result.response.intentGroup,
      menuOptions: result.response.menuOptions,
      detailCard: result.response.detailCard,
      isError: result.response.isError,
    };

    setSession(result.session);
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setQuickReplies(result.quickReplies);
    setInputValue('');
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendMessage(inputValue);
  };

  const handleLaunchFromFlows = (prompt: string) => {
    setActiveView('workspace');
    sendMessage(prompt);
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onNewSession={handleNewSession}
      />

      {activeView === 'flows' && (
        <FlowsView onLaunchStarter={handleLaunchFromFlows} />
      )}

      {activeView === 'guide' && (
        <SetupGuideView onBackToChat={() => setActiveView('workspace')} />
      )}

      {activeView === 'workspace' && (
        <div className="flex-1 flex min-h-0 overflow-hidden">
          <SessionSidebar
            session={session}
            onTriggerCommand={sendMessage}
            isOpenMobile={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />

          {/* Main Conversation Column */}
          <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
            {/* Sub-header status cue bar (clean unboxed metadata) */}
            <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(true)}
                  aria-label="Open session sidebar"
                  className="lg:hidden p-1.5 -ml-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100"
                >
                  <PanelLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
                  <span className="font-medium text-slate-900 truncate">
                    {session.activeTopic}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    /
                  </span>
                  <span className="text-slate-600 truncate">
                    {session.stepLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums shrink-0">
                <span className="hidden sm:inline">
                  Session {session.sessionId}
                </span>
                {session.slots.userName && (
                  <>
                    <span className="hidden sm:inline" aria-hidden="true">
                      ·
                    </span>
                    <span className="hidden sm:inline text-slate-700 font-medium">
                      {session.slots.userName}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Chat Message Transcript */}
            <div
              className="flex-1 overflow-y-auto px-4 sm:px-6 py-6"
              role="log"
              aria-live="polite"
              aria-label="Conversation transcript"
            >
              <div className="max-w-3xl mx-auto space-y-6">
                {messages.map((message) => (
                  <ChatMessageItem
                    key={message.id}
                    message={message}
                    onSelectMenuOption={sendMessage}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Exited Banner OR Quick Replies + Composer */}
            <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-4 shrink-0">
              <div className="max-w-3xl mx-auto space-y-3">
                {session.isExited && (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm">
                    <span className="text-slate-700">
                      This session is closed. Resume where you left off or start a new one.
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => sendMessage('resume')}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors"
                      >
                        Resume Session
                      </button>
                      <button
                        type="button"
                        onClick={handleNewSession}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick-reply suggestions */}
                {quickReplies.length > 0 && (
                  <div
                    className="flex items-center gap-2 overflow-x-auto pb-0.5"
                    aria-label="Suggested replies"
                  >
                    <span className="text-xs text-slate-500 shrink-0 mr-1">
                      Suggested:
                    </span>
                    {quickReplies.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => sendMessage(suggestion)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}

                {/* Composer Form */}
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2.5">
                  <label htmlFor="chat-input" className="sr-only">
                    Message ConvoCraft
                  </label>
                  <input
                    id="chat-input"
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      if (inputNotice) {
                        setInputNotice(null);
                      }
                    }}
                    placeholder={
                      session.isExited
                        ? 'Type "resume" or "restart"...'
                        : 'Ask a question, enter an Order ID (ORD-1042), or type help...'
                    }
                    className="flex-1 min-w-0 px-4 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-colors"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 active:bg-blue-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                {inputNotice && (
                  <p className="text-xs text-amber-700">{inputNotice}</p>
                )}
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
