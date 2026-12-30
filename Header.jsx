import React from 'react';
import { CheckCircle2, FileDown, ShieldCheck, UserCheck, Zap } from 'lucide-react';

export default function Header({
  readinessScore,
  hasAnalysis,
  useMock,
  onToggleMock,
  onOpenSignOff,
  onExportPdf,
  approvedInfo,
}) {
  const scoreColor =
    readinessScore >= 80
      ? 'bg-emerald-500'
      : readinessScore >= 50
      ? 'bg-amber-500'
      : 'bg-rose-500';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-blue-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Req<span className="text-blue-600">Wise</span>
              </span>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                BriefReady
              </span>
            </div>
            <p className="text-xs text-slate-500">Evidence-First Scope Verification Engine</p>
          </div>
        </div>

        {/* Center Readiness Bar */}
        {hasAnalysis && (
          <div className="flex min-w-[260px] flex-1 max-w-md flex-col gap-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-600">Brief Readiness Score</span>
              <span className="text-slate-900">{readinessScore}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${scoreColor}`}
                style={{ width: `${readinessScore}%` }}
              />
            </div>
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onToggleMock}
            title="Switch between local Demo Mode and Live FastAPI Backend"
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              useMock
                ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {useMock ? 'Demo Mode' : 'Live API'}
          </button>

          {hasAnalysis && (
            <>
              <button
                onClick={onOpenSignOff}
                className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                {approvedInfo ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Approved
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3.5 w-3.5" />
                    Client Sign-Off
                  </>
                )}
              </button>

              <button
                onClick={onExportPdf}
                className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <FileDown className="h-3.5 w-3.5" />
                Export PDF
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}