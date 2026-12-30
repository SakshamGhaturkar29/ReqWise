import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileUp, RotateCcw, SearchCheck, Sparkles } from 'lucide-react';
import { DEMO_PRESETS } from '../data/presets';

const LOADING_STEPS = [
  'Extracting explicit requirements & constraints...',
  'Running deterministic quote verification (regex/difflib)...',
  'Flagging vague wording & mapping scope dependencies...',
];

export default function SourcePanel({
  rawText,
  onChangeText,
  onAnalyze,
  onUploadPdf,
  onReset,
  isLoading,
  analysis,
  activeQuote,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const fileInputRef = useRef(null);
  const quoteRefs = useRef({});

  // Cycle animated status steps while waiting for the ~10s backend call
  useEffect(() => {
    if (!isLoading) {
      setStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 3000);
    return () => clearInterval(timer);
  }, [isLoading]);

  // Smooth scroll & flash when a user clicks a card on the right panel
  useEffect(() => {
    if (!activeQuote) return;
    const key = activeQuote.toLowerCase().trim();
    const el = quoteRefs.current[key];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeQuote]);

  // Build highlighted segments from Confirmed (green) & Unclear (yellow) exact quotes
  const segments = useMemo(() => {
    if (!analysis || !rawText) return [{ text: rawText, type: 'plain' }];

    const spans = [];
    const lowerText = rawText.toLowerCase();

    const addQuotes = (items, type) => {
      items.forEach((item) => {
        if (!item.exact_quote) return;
        const q = item.exact_quote.trim();
        const idx = lowerText.indexOf(q.toLowerCase());
        if (idx !== -1) {
          spans.push({ start: idx, end: idx + q.length, type, quote: q });
        }
      });
    };

    addQuotes(analysis.unclear || [], 'unclear');
    addQuotes(analysis.confirmed || [], 'confirmed');

    // Sort and remove overlaps
    spans.sort((a, b) => a.start - b.start);
    const clean = [];
    let cursor = 0;
    for (const s of spans) {
      if (s.start >= cursor) {
        clean.push(s);
        cursor = s.end;
      }
    }

    const result = [];
    let pos = 0;
    for (const s of clean) {
      if (s.start > pos) {
        result.push({ text: rawText.slice(pos, s.start), type: 'plain' });
      }
      result.push({
        text: rawText.slice(s.start, s.end),
        type: s.type,
        quoteKey: s.quote.toLowerCase().trim(),
      });
      pos = s.end;
    }
    if (pos < rawText.length) {
      result.push({ text: rawText.slice(pos), type: 'plain' });
    }
    return result;
  }, [analysis, rawText]);

  return (
    <section className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Original Client Request</h2>
          <p className="text-xs text-slate-500">
            {analysis
              ? 'Click any audit item on the right to verify its exact quote.'
              : 'Paste a chat/email or upload a PDF to audit.'}
          </p>
        </div>

        {analysis ? (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Edit / New
          </button>
        ) : (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadPdf(file);
                e.target.value = '';
              }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <FileUp className="h-3.5 w-3.5 text-blue-600" />
              Upload PDF
            </button>
          </>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        {!analysis ? (
          <>
            {/* One-Click Demo Presets */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Try Preset:
              </span>
              {DEMO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onChangeText(preset.text)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <textarea
              value={rawText}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Paste the raw WhatsApp message, Slack thread, or client email here..."
              className="min-h-[280px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />

            {isLoading ? (
              <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-blue-800">
                  <Sparkles className="h-4 w-4 animate-spin text-blue-600" />
                  {LOADING_STEPS[stepIdx]}
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-700"
                    style={{ width: `${((stepIdx + 1) / LOADING_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={onAnalyze}
                disabled={!rawText.trim()}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <SearchCheck className="h-4 w-4" />
                Audit Project Request
              </button>
            )}
          </>
        ) : (
          <>
            {/* Legend */}
            <div className="mb-3 flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-200 ring-1 ring-emerald-400" />
                Confirmed Fact
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-200 ring-1 ring-amber-400" />
                Unclear / Vague
              </span>
            </div>

            {/* Highlighted Evidence Box */}
            <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-7 text-slate-800 whitespace-pre-wrap">
              {segments.map((seg, i) => {
                if (seg.type === 'plain') return <span key={i}>{seg.text}</span>;

                const isActive =
                  activeQuote && seg.quoteKey === activeQuote.toLowerCase().trim();
                const style =
                  seg.type === 'confirmed'
                    ? 'bg-emerald-100 text-emerald-950 border-b-2 border-emerald-400'
                    : 'bg-amber-100 text-amber-950 border-b-2 border-amber-400';

                return (
                  <mark
                    key={i}
                    ref={(el) => {
                      if (seg.quoteKey) quoteRefs.current[seg.quoteKey] = el;
                    }}
                    className={`rounded px-1 py-0.5 transition ${style} ${
                      isActive ? 'active-quote-flash' : ''
                    }`}
                  >
                    {seg.text}
                  </mark>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-medium text-slate-600">
              <span>Zero-Assumption Guardrail Active</span>
              <span className="font-semibold text-emerald-700">Quotes Verified Verbatim</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}