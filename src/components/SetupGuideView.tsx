import React from 'react';
import { ArrowRight } from 'lucide-react';

interface SetupGuideViewProps {
  onBackToChat: () => void;
}

const ARCHITECTURE_MODULES = [
  {
    file: 'src/engine/normalizer.ts',
    responsibility:
      'Trims whitespace, normalizes Unicode/punctuation, lowercases text, and extracts Order IDs, emails, ratings, and names.',
  },
  {
    file: 'src/engine/intents.ts',
    responsibility:
      'Defines keyword dictionaries, readable if / else if / else intent classification, and modular INTENT_HANDLERS function maps.',
  },
  {
    file: 'src/engine/flows.ts',
    responsibility:
      'Implements nested help menus and guided multi-step flows (Plan Advisor, Order Lookup, Account Help, FAQ Browser, Feedback Survey).',
  },
  {
    file: 'src/engine/session.ts',
    responsibility:
      'Tracks session slots, active topic/step cues, flow navigation stack for "back", and localStorage persistence.',
  },
  {
    file: 'src/engine/chatbot.ts',
    responsibility:
      'Orchestrates input normalization, blank-input protection, exited-session resume/restart, and error-safe response dispatch.',
  },
];

export const SetupGuideView: React.FC<SetupGuideViewProps> = ({ onBackToChat }) => {
  return (
    <main className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Install, Launch &amp; Architecture Guide
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600">
              ConvoCraft is a modular TypeScript + React application with decoupled conversation
              routing, session state, and UI presentation.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToChat}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Open Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* Install & Launch */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            01. Install and Launch Locally
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                Step 1 · Install Packages
              </div>
              <pre className="font-mono text-xs text-slate-900 overflow-x-auto">
                npm install
              </pre>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                Step 2 · Start Dev Server
              </div>
              <pre className="font-mono text-xs text-slate-900 overflow-x-auto">
                npm run dev
              </pre>
            </div>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                Step 3 · Production Build
              </div>
              <pre className="font-mono text-xs text-slate-900 overflow-x-auto">
                npm run build
              </pre>
            </div>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Once running, open the app in your browser on port 3000. Sample order IDs{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">ORD-1042</code>,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">ORD-2085</code>, and{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">ORD-3190</code> are
            pre-seeded for interactive order tracking and cancellation testing.
          </p>
        </section>

        {/* Architecture Breakdown */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            02. Modular Engine Architecture
          </h2>
          <p className="text-sm text-slate-600">
            Conversation logic is cleanly separated from React components so intents and flows can
            be extended independently.
          </p>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {ARCHITECTURE_MODULES.map((mod) => (
              <div
                key={mod.file}
                className="py-3.5 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6"
              >
                <code className="font-mono text-xs font-medium text-blue-700 sm:w-56 shrink-0">
                  {mod.file}
                </code>
                <p className="text-sm text-slate-700 leading-relaxed">{mod.responsibility}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Usage Tips */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            03. Tips for Testing Context &amp; Fallbacks
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
            <li>
              Introduce yourself with <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">My name is Maya</code> and
              notice how ConvoCraft remembers your name in the sidebar and future replies.
            </li>
            <li>
              Test messy punctuation like{' '}
              <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">   WHERE is my ORDER???   </code>{' '}
              to see input normalization in action.
            </li>
            <li>
              Step into a multi-step flow, then type{' '}
              <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">back</code> to unwind the
              conversation stack or{' '}
              <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">exit</code> followed by{' '}
              <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">resume</code>.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
};
