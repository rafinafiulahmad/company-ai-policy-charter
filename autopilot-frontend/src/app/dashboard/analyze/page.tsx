'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { policiesAPI } from '@/lib/api';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/context/AuthContext';
import { Card } from '@/components/ui';
import {
  FileText, Upload, Loader2, Wand2, ChevronDown, ChevronUp,
  AlertCircle, Lock, Eye,
} from 'lucide-react';

const SAMPLE_POLICY = `AI GOVERNANCE POLICY — INTERNAL USE

1. Purpose
This policy establishes guidelines for the responsible use of artificial intelligence
systems within the organization. It ensures compliance with applicable regulations
and promotes ethical AI deployment.

2. Scope
Applies to all AI and machine learning systems used for decision-making, including
recruitment tools, customer risk scoring, and fraud detection models.

3. Risk Management
We conduct preliminary risk assessments before AI system deployment. However, no
formal AI Impact Assessment (AIIA) template has been adopted organization-wide.
Post-deployment monitoring is handled informally by individual teams.

4. Human Oversight
Automated decisions are reviewed by managers on a case-by-case basis. There is
no standardised human-in-the-loop protocol for high-impact decisions.

5. Data Governance
Training data is sourced from internal databases and third-party providers.
Data quality checks are performed but no formal bias auditing is conducted.

6. Transparency
Explanations for AI decisions are provided to affected individuals upon request,
but no proactive disclosure policy is in place.

7. Security
AI systems are hosted on company infrastructure with standard IT security controls.
No AI-specific cybersecurity framework has been adopted.`;

export default function AnalyzePage() {
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const { isLoggedIn } = useAuth();

  const [text, setText] = useState('');
  const [metadata, setMetadata] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSample, setShowSample] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setText((ev.target?.result as string) || '');
    reader.readAsText(file);
  };

  /** The actual API call — only reached after auth gate clears */
  const submitAnalysis = async () => {
    setError('');
    setLoading(true);
    try {
      let meta: Record<string, string> = {};
      if (metadata.trim()) {
        try { meta = JSON.parse(metadata); } catch { meta = { note: metadata }; }
      }
      const res = await policiesAPI.analyze({ policy_text: text, metadata: meta });
      router.push(`/dashboard/history/${res.data.analysis_id}`);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /** Called by the Run Analysis button — goes through the auth gate */
  const handleRunAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 50) {
      setError('Policy text must be at least 50 characters.');
      return;
    }
    requireAuth({
      type: 'RUN_ANALYSIS',
      label: 'Run AI Analysis',
      callback: submitAnalysis,
    });
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600/20 border border-indigo-600/30 rounded-xl flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-indigo-400" />
          </div>
          Analyze Policy
        </h1>
        <p className="text-sm text-slate-500 mt-1 ml-12">
          Paste any AI policy text — login is only required when you click Run Analysis.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleRunAnalysis} className="space-y-5">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" /> Policy Text
            </label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{wordCount} words</span>
              <button type="button" onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors border border-indigo-600/30 rounded-lg px-3 py-1.5">
                <Upload className="w-3 h-3" /> Upload .txt
              </button>
              <input ref={fileRef} type="file" accept=".txt,.md,.doc" className="hidden" onChange={handleFile} />
            </div>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your AI policy, governance document, or compliance framework text here… (no login needed to paste)"
            rows={16}
            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none font-mono leading-relaxed"
          />
          <button type="button" onClick={() => setShowSample(!showSample)}
            className="mt-2 flex items-center gap-1 text-xs text-slate-500 hover:text-slate-400 transition-colors">
            {showSample ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showSample ? 'Hide' : 'Load'} sample policy to try
          </button>
          {showSample && (
            <div className="mt-3 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-slate-400">Sample: AI Governance Policy</p>
                <button type="button"
                  onClick={() => { setText(SAMPLE_POLICY); setShowSample(false); }}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                  Use this →
                </button>
              </div>
              <pre className="text-[11px] text-slate-500 whitespace-pre-wrap line-clamp-6">{SAMPLE_POLICY}</pre>
            </div>
          )}
        </Card>

        <Card>
          <label className="block text-sm font-semibold text-white mb-2">
            Metadata <span className="text-slate-500 font-normal">(optional)</span>
          </label>
          <input
            type="text" value={metadata} onChange={(e) => setMetadata(e.target.value)}
            placeholder='e.g. {"industry": "Finance", "region": "EU"}'
            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors font-mono"
          />
        </Card>

        <Card className="bg-slate-900/50">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Frameworks Applied Automatically</p>
          <div className="flex flex-wrap gap-2">
            {['EU AI Act', 'ISO/IEC 42001', 'NIST AI RMF', 'GDPR', 'IEEE Ethics'].map((f) => (
              <span key={f} className="px-3 py-1 bg-indigo-600/10 border border-indigo-600/20 rounded-full text-xs text-indigo-400 font-medium">
                ✓ {f}
              </span>
            ))}
          </div>
        </Card>

        {/* ── Submit Button — shows auth hint when not logged in ─────────── */}
        <div className="space-y-2">
          <button type="submit" disabled={loading || text.trim().length < 50}
            className="w-full flex items-center justify-center gap-3 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all text-base glow-indigo">
            {loading
              ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing with GPT-4o…</>
              : isLoggedIn
              ? <><Wand2 className="w-5 h-5" /> Run Compliance Analysis</>
              : <><Lock className="w-5 h-5" /> Run Compliance Analysis — Sign in to continue</>}
          </button>

          {/* Soft hint row */}
          {!isLoggedIn && text.trim().length >= 50 && (
            <p className="text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              A sign-in prompt will appear — your text is preserved automatically.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
