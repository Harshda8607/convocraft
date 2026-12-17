import React from 'react';
import { RotateCcw, HelpCircle, ArrowLeft, LogOut, X } from 'lucide-react';
import { SessionState } from '../engine/types';

interface SessionSidebarProps {
  session: SessionState;
  onTriggerCommand: (command: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const STARTER_PROMPTS = [
  { label: 'Track order ORD-1042', prompt: 'Track order ORD-1042' },
  { label: 'Recommend a plan', prompt: 'Recommend a plan for my team' },
  { label: 'Account & password help', prompt: 'I need account help' },
  { label: 'Shipping & return policy', prompt: 'What is your return policy?' },
  { label: 'Share feedback', prompt: 'I want to leave feedback' },
];

export const SessionSidebar: React.FC<SessionSidebarProps> = ({
  session,
  onTriggerCommand,
  isOpenMobile,
  onCloseMobile,
}) => {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-72 shrink-0 overflow-y-auto">
      {/* Mobile Drawer Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 lg:hidden">
        <span className="font-display text-sm font-semibold text-slate-900">
          Session Context
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close session drawer"
          className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Active Topic & Step */}
      <section className="p-5 border-b border-slate-200">
        <h2 className="font-display text-xs font-semibold text-slate-500 mb-3">
          Active Conversation State
        </h2>
        <dl className="space-y-2.5 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Topic</dt>
            <dd className="font-medium text-slate-900 text-right truncate">
              {session.activeTopic}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Step</dt>
            <dd className="text-slate-700 text-right truncate">
              {session.stepLabel}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Turns</dt>
            <dd className="font-mono text-xs text-slate-700 tabular-nums">
              {session.turnCount}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">History Depth</dt>
            <dd className="font-mono text-xs text-slate-700 tabular-nums">
              {session.historyStack.length}
            </dd>
          </div>
        </dl>
      </section>

      {/* Remembered Context Slots */}
      <section className="p-5 border-b border-slate-200">
        <h2 className="font-display text-xs font-semibold text-slate-500 mb-3">
          Session Memory
        </h2>
        <dl className="space-y-2.5 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Name</dt>
            <dd className="text-slate-900 text-right truncate">
              {session.slots.userName ?? '—'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Order Ref</dt>
            <dd className="font-mono text-xs text-slate-900 text-right truncate">
              {session.slots.orderId ?? '—'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Email</dt>
            <dd className="text-slate-900 text-right truncate max-w-[150px]">
              {session.slots.accountEmail ?? '—'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-slate-500 shrink-0">Feedback</dt>
            <dd className="font-mono text-xs text-slate-700 tabular-nums">
              {session.slots.feedbackHistory.length} saved
            </dd>
          </div>
        </dl>
      </section>

      {/* Global Session Controls */}
      <section className="p-5 border-b border-slate-200">
        <h2 className="font-display text-xs font-semibold text-slate-500 mb-3">
          Session Commands
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onTriggerCommand('help');
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>help</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTriggerCommand('back');
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <span>back</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTriggerCommand('restart');
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>restart</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onTriggerCommand('exit');
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-500" />
            <span>exit</span>
          </button>
        </div>
      </section>

      {/* Example Starters */}
      <section className="p-5 flex-1">
        <h2 className="font-display text-xs font-semibold text-slate-500 mb-3">
          Try a Guided Flow
        </h2>
        <div className="space-y-1.5">
          {STARTER_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                onTriggerCommand(item.prompt);
                onCloseMobile();
              }}
              className="w-full text-left px-3 py-2 text-sm text-slate-700 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors truncate"
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block h-full">{sidebarBody}</aside>

      {/* Mobile overlay drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
};
