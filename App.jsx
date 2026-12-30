import React, { useMemo, useState } from 'react';
import { ClipboardList, GitBranch, MessageSquare, ShieldAlert } from 'lucide-react';
import Header from './components/Header';
import SourcePanel from './components/SourcePanel';
import AuditTab from './components/AuditTab';
import BriefTab from './components/BriefTab';
import BlockerGraphTab from './components/BlockerGraphTab';
import QuestionsTab from './components/QuestionsTab';
import SignOffModal from './components/SignOffModal';
import { analyzeProjectPdf, analyzeProjectText } from './utils/api';
import { exportSignedPdf } from './utils/pdfExport';

const TABS = [
  { id: 'audit', label: 'Requirement Audit', icon: ShieldAlert },
  { id: 'brief', label: 'Brief & Checklist', icon: ClipboardList },
  { id: 'graph', label: 'Blocker Graph', icon: GitBranch },
  { id: 'questions', label: 'Client Questions', icon: MessageSquare },
];

export default function App() {
  const [rawText, setRawText] = useState('');
  const [useMock, setUseMock] = useState(true); // Toggle to false for Live FastAPI
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [brief, setBrief] = useState({});
  const [deliverables, setDeliverables] = useState([]);
  const [activeTab, setActiveTab] = useState('audit');
  const [activeQuote, setActiveQuote] = useState('');
  const [signOffOpen, setSignOffOpen] = useState(false);
  const [approvedInfo, setApprovedInfo] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  // Live Readiness Score updates automatically as user resolves "To be confirmed" fields
  const readinessScore = useMemo(() => {
    const keys = Object.keys(brief);
    if (keys.length === 0) return analysis?.readiness_score || 0;
    const resolved = keys.filter(
      (k) => brief[k] && !brief[k].toLowerCase().includes('to be confirmed')
    ).length;
    return Math.round((resolved / keys.length) * 100);
  }, [brief, analysis]);

  const applyAnalysisResult = (data) => {
    setAnalysis(data);
    setBrief(data.draft_brief || {});
    setDeliverables(data.deliverables_checklist || []);
    setApprovedInfo(null);
    setActiveQuote('');
    setActiveTab('audit');
  };

  const handleAnalyze = async () => {
    setError('');
    setIsLoading(true);
    try {
      const data = await analyzeProjectText(rawText, useMock);
      applyAnalysisResult(data);
    } catch (err) {
      setError(err.message || 'Failed to analyze request.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadPdf = async (file) => {
    setError('');
    setIsLoading(true);
    try {
      const { extractedText, analysis: data } = await analyzeProjectPdf(file, useMock);
      setRawText(extractedText);
      applyAnalysisResult(data);
      showToast(`Analyzed ${file.name}`);
    } catch (err) {
      setError(err.message || 'PDF analysis failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyBrief = () => {
    const md = [
      `# Project Brief (Readiness: ${readinessScore}%)`,
      ...Object.entries(brief).map(
        ([k, v]) => `**${k.replace(/_/g, ' ').toUpperCase()}:** ${v}`
      ),
      `\n## Deliverables Checklist`,
      ...deliverables.map((d) => `- [${d.checked ? 'x' : ' '}] ${d.item}`),
    ].join('\n');
    navigator.clipboard.writeText(md);
    showToast('Brief copied as Markdown!');
  };

  const handleCopyQuestions = () => {
    const qs = analysis?.client_questions || [];
    const msg = `Hi! Thanks for sharing the project details. Before we lock in the timeline and quote, could you quickly clarify a few points?\n\n${qs
      .map((q, i) => `${i + 1}. [${q.priority}] ${q.question}`)
      .join('\n')}\n\nOnce confirmed, I'll finalize the brief and we can get started right away!`;
    navigator.clipboard.writeText(msg);
    showToast('Client message copied to clipboard!');
  };

  const handleApproveSignOff = ({ clientName, answers, timestamp }) => {
    setBrief((prev) => {
      const updated = { ...prev };
      Object.entries(answers).forEach(([field, val]) => {
        if (val && val.trim()) updated[field] = val.trim();
      });
      return updated;
    });
    setApprovedInfo({ clientName, timestamp });
    showToast('Brief upgraded to v2 & Client Approved!');
  };

  const handleExportPdf = () => {
    exportSignedPdf({
      brief,
      deliverables,
      readinessScore,
      clientName: approvedInfo?.clientName,
      approvedAt: approvedInfo?.timestamp,
    });
    showToast('PDF downloaded!');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        readinessScore={readinessScore}
        hasAnalysis={Boolean(analysis)}
        useMock={useMock}
        onToggleMock={() => {
          setUseMock((v) => !v);
          showToast(useMock ? 'Switched to Live FastAPI Mode' : 'Switched to Demo Mode');
        }}
        onOpenSignOff={() => setSignOffOpen(true)}
        onExportPdf={handleExportPdf}
        approvedInfo={approvedInfo}
      />

      {error && (
        <div className="mx-auto mt-3 w-full max-w-[1600px] px-5">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        </div>
      )}

      {/* Main Split-Screen Workspace */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-5 p-5 lg:grid-cols-12">
        {/* Left Panel (40% -> 5 cols) */}
        <div className="lg:col-span-5">
          <SourcePanel
            rawText={rawText}
            onChangeText={setRawText}
            onAnalyze={handleAnalyze}
            onUploadPdf={handleUploadPdf}
            onReset={() => {
              setAnalysis(null);
              setActiveQuote('');
            }}
            isLoading={isLoading}
            analysis={analysis}
            activeQuote={activeQuote}
          />
        </div>

        {/* Right Panel (60% -> 7 cols) */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
          {!analysis ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Ready to Audit Your Project Request
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                Paste a client message on the left or click a demo preset. ReqWise will
                separate confirmed facts from vague buzzwords and missing decisions—without
                inventing assumptions.
              </p>
            </div>
          ) : (
            <>
              {/* Tab Bar */}
              <div className="flex flex-wrap gap-1 border-b border-slate-100 px-4 pt-3">
                {TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-xs font-bold transition ${
                        active
                          ? 'border-blue-600 text-blue-600'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto p-5">
                {activeTab === 'audit' && (
                  <AuditTab
                    analysis={analysis}
                    activeQuote={activeQuote}
                    onSelectQuote={setActiveQuote}
                  />
                )}
                {activeTab === 'brief' && (
                  <BriefTab
                    brief={brief}
                    onUpdateBriefField={(k, v) =>
                      setBrief((prev) => ({ ...prev, [k]: v }))
                    }
                    deliverables={deliverables}
                    onToggleDeliverable={(id) =>
                      setDeliverables((prev) =>
                        prev.map((d) => (d.id === id ? { ...d, checked: !d.checked } : d))
                      )
                    }
                    onAddDeliverable={(item) =>
                      setDeliverables((prev) => [
                        ...prev,
                        { id: `d-${Date.now()}`, item, checked: false },
                      ])
                    }
                    onCopyBrief={handleCopyBrief}
                  />
                )}
                {activeTab === 'graph' && (
                  <BlockerGraphTab dependencies={analysis.dependencies} />
                )}
                {activeTab === 'questions' && (
                  <QuestionsTab
                    questions={analysis.client_questions}
                    onCopyQuestions={handleCopyQuestions}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </main>

      <SignOffModal
        isOpen={signOffOpen}
        onClose={() => setSignOffOpen(false)}
        questions={analysis?.client_questions || []}
        initialBrief={brief}
        onApprove={handleApproveSignOff}
        onExportPdf={handleExportPdf}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}