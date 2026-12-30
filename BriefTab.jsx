import React from 'react';
import { CheckSquare, Copy, Plus, Square } from 'lucide-react';

const BRIEF_FIELDS = [
  { key: 'project_goal', label: 'Project Goal' },
  { key: 'pages_and_scope', label: 'Pages & Scope' },
  { key: 'key_features', label: 'Key Features' },
  { key: 'content_and_assets', label: 'Content & Assets Owner' },
  { key: 'timeline_and_deadline', label: 'Timeline & Deadline' },
  { key: 'budget_and_constraints', label: 'Budget & Constraints' },
  { key: 'definition_of_done', label: 'Definition of Done' },
];

export default function BriefTab({
  brief,
  onUpdateBriefField,
  deliverables,
  onToggleDeliverable,
  onAddDeliverable,
  onCopyBrief,
}) {
  const [newItem, setNewItem] = React.useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    onAddDeliverable(newItem.trim());
    setNewItem('');
  };

  return (
    <div className="space-y-6">
      {/* Editable Brief */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Editable Draft Brief</h3>
            <p className="text-xs text-slate-500">
              Edit any field inline—resolving "To be confirmed" updates your Readiness Score live.
            </p>
          </div>
          <button
            onClick={onCopyBrief}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5 text-blue-600" />
            Copy Markdown
          </button>
        </div>

        <div className="space-y-3">
          {BRIEF_FIELDS.map(({ key, label }) => {
            const val = brief[key] || '';
            const isTbc = !val.trim() || val.toLowerCase().includes('to be confirmed');

            return (
              <div
                key={key}
                className={`rounded-xl border p-3 transition ${
                  isTbc ? 'border-amber-200 bg-amber-50/30' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {label}
                  </label>
                  {isTbc && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      To be confirmed
                    </span>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={val}
                  onChange={(e) => onUpdateBriefField(key, e.target.value)}
                  className="w-full resize-none bg-transparent text-sm text-slate-900 outline-none"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Deliverables Checklist */}
      <div>
        <h3 className="mb-2.5 text-sm font-bold text-slate-900">
          Confirmed Deliverables Checklist ({deliverables.length})
        </h3>
        <div className="space-y-2">
          {deliverables.map((d) => (
            <button
              key={d.id}
              onClick={() => onToggleDeliverable(d.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-blue-300"
            >
              {d.checked ? (
                <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Square className="h-4 w-4 shrink-0 text-slate-400" />
              )}
              <span
                className={`text-sm font-medium ${
                  d.checked ? 'text-slate-400 line-through' : 'text-slate-800'
                }`}
              >
                {d.item}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add a confirmed deliverable..."
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </form>
      </div>
    </div>
  );
}