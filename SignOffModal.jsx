import React, { useState } from 'react';
import { CheckCircle2, FileDown, X } from 'lucide-react';

export default function SignOffModal({
  isOpen,
  onClose,
  questions,
  initialBrief,
  onApprove,
  onExportPdf,
}) {
  const [clientName, setClientName] = useState('');
  const [answers, setAnswers] = useState({});
  const [approvedAt, setApprovedAt] = useState(null);

  if (!isOpen) return null;

  const handleConfirmApproval = () => {
    const timestamp = new Date().toLocaleString();
    setApprovedAt(timestamp);
    onApprove({
      clientName: clientName.trim() || 'Verified Client',
      answers,
      timestamp,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              Client Portal Preview
            </span>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Client Scope Sign-Off
            </h2>
            <p className="text-xs text-slate-500">
              Answer the open blockers below to upgrade the brief from v1 → v2 and sign off.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Client Name / Organization
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g., Rahul Sharma (SpiceRoute)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {questions.map((q, i) => (
            <div key={q.id || i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-xs font-semibold text-slate-800">
                {i + 1}. {q.question}
              </p>
              <input
                type="text"
                value={answers[q.field] || ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.field]: e.target.value }))
                }
                placeholder="Type client's confirmed answer..."
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
              />
              {answers[q.field] && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-700 line-through">
                    v1: {initialBrief[q.field] || 'To be confirmed'}
                  </span>
                  <span className="font-bold text-slate-400">→</span>
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">
                    v2: {answers[q.field]}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {approvedAt ? (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Approved at {approvedAt}
            </div>
          ) : (
            <span className="text-xs text-slate-500">
              Approving updates the brief & Readiness Score automatically.
            </span>
          )}

          <div className="flex gap-2">
            {approvedAt ? (
              <button
                onClick={onExportPdf}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <FileDown className="h-4 w-4" />
                Download Signed PDF
              </button>
            ) : (
              <button
                onClick={handleConfirmApproval}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve Brief (v2)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}