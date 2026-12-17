import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EXAMPLE_FLOWS, FAQ_ITEMS, PRODUCTS } from '../data/knowledgeBase';

interface FlowsViewProps {
  onLaunchStarter: (prompt: string) => void;
}

const COMMAND_REFERENCE = [
  {
    command: 'help',
    behavior: 'Opens the root nested help menu from any point in a conversation.',
  },
  {
    command: 'back',
    behavior: 'Pops the session navigation stack to return to the previous step or menu.',
  },
  {
    command: 'restart',
    behavior: 'Clears session slots, resets history, and starts a fresh conversation.',
  },
  {
    command: 'exit',
    behavior: 'Wraps up the conversation with a session summary and allows resume or restart.',
  },
];

export const FlowsView: React.FC<FlowsViewProps> = ({ onLaunchStarter }) => {
  return (
    <main className="flex-1 overflow-y-auto bg-slate-50">
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
        {/* Intro */}
        <section className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Example Conversation Flows
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600">
            Explore how ConvoCraft routes natural language across intent groups, tracks session
            slots across multi-step prompts, and handles nested menu navigation.
          </p>
        </section>

        {/* Guided Flows Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {EXAMPLE_FLOWS.map((flow, index) => (
            <div
              key={flow.title}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="text-xs font-medium text-slate-500 mb-2">
                  <span>0{index + 1}. {flow.intentGroup}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-900 mb-2">
                  {flow.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {flow.description}
                </p>
                <ol className="space-y-2 border-t border-slate-100 pt-4">
                  {flow.steps.map((step, stepIndex) => (
                    <li
                      key={step}
                      className="flex items-baseline gap-2.5 text-sm text-slate-700"
                    >
                      <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                        {stepIndex + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-slate-500 truncate">
                  &ldquo;{flow.starterPrompt}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchStarter(flow.starterPrompt)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Try Flow</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* Session Commands Table */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
            Global Session Commands
          </h2>
          <p className="text-sm text-slate-600 mb-5">
            Commands are recognized at any step inside an active flow after input normalization.
          </p>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {COMMAND_REFERENCE.map((item) => (
              <div
                key={item.command}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <code className="font-mono text-xs font-semibold text-blue-700 w-20 shrink-0">
                    {item.command}
                  </code>
                  <span className="text-sm text-slate-700">{item.behavior}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchStarter(item.command)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  Run &ldquo;{item.command}&rdquo;
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Built-in Knowledge Summary */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
              Supported Products &amp; Plans ({PRODUCTS.length})
            </h2>
            <ul className="divide-y divide-slate-100">
              {PRODUCTS.map((product) => (
                <li
                  key={product.id}
                  className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                >
                  <span className="text-slate-800 font-medium">{product.name}</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                    {product.price}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
              Indexed FAQ Topics ({FAQ_ITEMS.length})
            </h2>
            <ul className="divide-y divide-slate-100">
              {FAQ_ITEMS.map((faq) => (
                <li
                  key={faq.id}
                  className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                >
                  <span className="text-slate-800 font-medium">{faq.topic}</span>
                  <button
                    type="button"
                    onClick={() => onLaunchStarter(faq.topic)}
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Ask in chat
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
};
