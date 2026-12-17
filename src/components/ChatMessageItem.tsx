import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ChatMessage } from '../engine/types';

interface ChatMessageItemProps {
  message: ChatMessage;
  onSelectMenuOption: (value: string) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onSelectMenuOption,
}) => {
  const isUser = message.sender === 'user';

  if (isUser) {
    return (
      <div className="flex flex-col items-end animate-message-enter">
        <div className="max-w-[82%] sm:max-w-[70%] bg-slate-900 text-white px-4 py-3 rounded-xl rounded-br-sm text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.text}
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
          <span>You</span>
          <span aria-hidden="true">·</span>
          <span>{message.timestamp}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start animate-message-enter">
      <div
        className={`max-w-[92%] sm:max-w-[78%] bg-white border px-5 py-4 rounded-xl rounded-bl-sm ${
          message.isError ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200'
        }`}
      >
        <div className="text-[15px] leading-relaxed text-slate-800 whitespace-pre-wrap">
          {message.text}
        </div>

        {/* Structured Detail Card (hairline divided table without nested card shadows) */}
        {message.detailCard && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                {message.detailCard.title}
              </h3>
              {message.detailCard.subtitle && (
                <span className="text-xs font-medium text-blue-700 tabular-nums">
                  {message.detailCard.subtitle}
                </span>
              )}
            </div>
            <dl className="divide-y divide-slate-100 border-t border-slate-100">
              {message.detailCard.items.map((item) => (
                <div
                  key={item.label}
                  className="py-2 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 text-sm"
                >
                  <dt className="text-slate-500 shrink-0">{item.label}</dt>
                  <dd className="text-slate-900 font-medium sm:text-right break-words">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Interactive Menu Options */}
        {message.menuOptions && message.menuOptions.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-200 divide-y divide-slate-100">
            {message.menuOptions.map((option) => (
              <button
                key={`${option.key}-${option.label}`}
                type="button"
                onClick={() => onSelectMenuOption(option.value)}
                className="w-full py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-blue-700 shrink-0 tabular-nums w-4">
                    {option.key}.
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 group-hover:text-blue-700 transition-colors">
                      {option.label}
                    </div>
                    {option.description && (
                      <div className="text-xs text-slate-500 mt-0.5">
                        {option.description}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 transition-colors" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Unboxed Zero-Pill Metadata */}
      <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
        <span>ConvoCraft</span>
        {message.intentLabel && (
          <>
            <span aria-hidden="true">·</span>
            <span>{message.intentLabel}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>{message.timestamp}</span>
      </div>
    </div>
  );
};
