import React from 'react';
import { Copy, MessageSquareText } from 'lucide-react';

export default function QuestionsTab({ questions, onCopyQuestions }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Prioritized Client Questions ({questions.length})
          </h3>
          <p className="text-xs text-slate-500">
            Send this polite message via WhatsApp, Slack, or Email before quoting.
          </p>
        </div>

        <button
          onClick={onCopyQuestions}
          className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy Client Message
        </button>
      </div>

      <div className="space-y-2.5">
        {questions.map((q, idx) => {
          const isBlocker = q.priority?.toLowerCase() === 'blocker';
          return (
            <div
              key={q.id || idx}
              className="rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                  {idx + 1}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    isBlocker
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {q.priority}
                </span>
              </div>
              <p className="text-sm text-slate-800">{q.question}</p>
            </div>
          );
        })}
      </div>

      {/* Preview Box */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <MessageSquareText className="h-3.5 w-3.5 text-blue-600" />
          Ready-to-Send Preview
        </div>
        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
{`Hi! Thanks for sharing the project details. Before we lock in the timeline and quote, could you quickly clarify a few points?

${questions.map((q, i) => `${i + 1}. [${q.priority}] ${q.question}`).join('\n')}

Once confirmed, I'll finalize the brief and we can get started right away!`}
        </pre>
      </div>
    </div>
  );
}