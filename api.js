import { MOCK_ANALYSIS } from '../data/presets';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

// Adjust endpoint paths here if your backend uses different route names
const ANALYZE_TEXT_ENDPOINT = `${API_BASE}/api/analyze`;
const ANALYZE_PDF_ENDPOINT = `${API_BASE}/api/analyze-pdf`;

/**
 * Normalizes backend JSON into the exact shape the frontend expects.
 * Check your backend's sample_response.json and tweak any field mappings here if needed.
 */
export function normalizeResponse(raw) {
  if (!raw || typeof raw !== 'object') return MOCK_ANALYSIS;

  const confirmed = (raw.confirmed || raw.confirmed_requirements || []).map((item, idx) => ({
    id: item.id || `c-${idx}`,
    category: item.category || item.type || 'Requirement',
    point: item.point || item.title || item.label || item.statement || String(item),
    exact_quote: item.exact_quote || item.source_quote || item.quote || item.source_span || '',
  }));

  const unclear = (raw.unclear || raw.unclear_items || []).map((item, idx) => ({
    id: item.id || `u-${idx}`,
    term: item.term || item.title || item.label || 'Ambiguous Term',
    exact_quote: item.exact_quote || item.source_quote || item.quote || item.source_span || '',
    risk: item.risk || item.reason || item.explanation || 'Needs client clarification before work starts.',
  }));

  const missing = (raw.missing || raw.missing_decisions || []).map((item, idx) => ({
    id: item.id || `m-${idx}`,
    area: item.area || item.title || item.label || 'Missing Decision',
    impact: item.impact || item.reason || item.explanation || 'Must be decided to prevent scope creep.',
  }));

  const draft_brief = raw.draft_brief || {
    project_goal: confirmed[0]?.point || 'To be confirmed',
    pages_and_scope: 'To be confirmed',
    key_features: confirmed.map((c) => c.point).join(', ') || 'To be confirmed',
    content_and_assets: 'To be confirmed',
    timeline_and_deadline: 'To be confirmed',
    budget_and_constraints: 'To be confirmed',
    definition_of_done: 'To be confirmed',
  };

  const deliverables_checklist = (raw.deliverables_checklist || raw.deliverables || []).map((d, idx) => ({
    id: d.id || `d-${idx}`,
    item: typeof d === 'string' ? d : d.item || d.title || d.label || 'Deliverable',
    source_quote: d.source_quote || d.exact_quote || d.quote || '',
    checked: Boolean(d.checked),
  }));

  const dependencies = (raw.dependencies || raw.graph_edges || []).map((dep) => ({
    blocker: dep.blocker || dep.source || dep.from,
    blocks: dep.blocks || dep.target || dep.to,
    type: dep.type || 'missing',
  }));

  const client_questions = (raw.client_questions || raw.questions || []).map((q, idx) => ({
    id: q.id || `q-${idx}`,
    priority: q.priority || (idx < 3 ? 'Blocker' : 'Clarification'),
    field: q.field || 'definition_of_done',
    question: typeof q === 'string' ? q : q.question || q.text,
  }));

  return {
    readiness_score: raw.readiness_score ?? 40,
    confirmed,
    unclear,
    missing,
    draft_brief,
    deliverables_checklist,
    dependencies,
    client_questions,
  };
}

export async function analyzeProjectText(text, useMock = false) {
  if (useMock) {
    await new Promise((r) => setTimeout(r, 1800));
    return MOCK_ANALYSIS;
  }

  const res = await fetch(ANALYZE_TEXT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ request_text: text, text }),
  });

  if (!res.ok) {
    throw new Error(`Backend error (${res.status}). Check if FastAPI is running and CORS is enabled.`);
  }

  const data = await res.json();
  return normalizeResponse(data);
}

export async function analyzeProjectPdf(file, useMock = false) {
  if (useMock) {
    await new Promise((r) => setTimeout(r, 1800));
    return {
      extractedText: `Uploaded PDF: ${file.name}\n\n` + MOCK_ANALYSIS.confirmed.map((c) => c.exact_quote).join('. '),
      analysis: MOCK_ANALYSIS,
    };
  }

  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(ANALYZE_PDF_ENDPOINT, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`PDF upload failed (${res.status}).`);
  }

  const data = await res.json();
  return {
    extractedText: data.original_text || data.extracted_text || `Analyzed PDF: ${file.name}`,
    analysis: normalizeResponse(data),
  };
}