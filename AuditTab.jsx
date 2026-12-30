import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Quote } from 'lucide-react';

export default function AuditTab({ analysis, activeQuote, onSelectQuote }) {
  return (
    <div className="space-y-6">
      {/* Confirmed Section */}
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-900">
            Confirmed Requirements ({analysis.confirmed.length})
          </h3>
        </div>
        <div className="grid gap-2.5">
          {analysis.confirmed.map((item) => {
            const isSelected = activeQuote === item.exact_quote;
            return (
              <button
                key={item.id}
                onClick={() => onSelectQuote(item.exact_quote)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-100'
                    : 'border-emerald-200/80 bg-emerald-50/30 hover:border-emerald-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{item.point}</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {item.category}
                  </span>
                </div>
                {item.exact_quote && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
                    <Quote className="h-3 w-3 shrink-0 text-emerald-600" />
                    <span className="italic">"{item.exact_quote}"</span>
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Unclear / Vague Section */}
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-bold text-slate-900">
            Unclear & Vague Wording ({analysis.unclear.length})
          </h3>
        </div>
        <div className="grid gap-2.5">
          {analysis.unclear.map((item) => {
            const isSelected = activeQuote === item.exact_quote;
            return (
              <button
                key={item.id}
                onClick={() => onSelectQuote(item.exact_quote)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-100'
                    : 'border-amber-200 bg-amber-50/40 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    Flagged: "{item.term}"
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    Needs Clarification
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{item.risk}</p>
                {item.exact_quote && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Quote className="h-3 w-3 shrink-0 text-amber-600" />
                    <span className="italic">"{item.exact_quote}"</span>
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Missing Decisions Section */}
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-rose-500" />
          <h3 className="text-sm font-bold text-slate-900">
            Missing Decisions ({analysis.missing.length})
          </h3>
        </div>
        <div className="grid gap-2.5">
          {analysis.missing.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">{item.area}</span>
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                  Not Stated
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{item.impact}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}