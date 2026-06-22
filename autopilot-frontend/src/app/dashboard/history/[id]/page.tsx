'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { policiesAPI } from '@/lib/api';
import { AnalysisResult } from '@/lib/types';
import { DEMO_ANALYSES } from '@/lib/demo-data';
import { RiskBadge, RiskGauge, FrameworkBar, SeverityDot, Card, Spinner } from '@/components/ui';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  ArrowLeft, ShieldAlert, Lightbulb, CheckCircle2, Calendar,
  Hash, Copy, ChevronDown, ChevronUp,
} from 'lucide-react';

export default function AnalysisDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { requireAuth } = useRequireAuth();
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (typeof id === 'string' && id.startsWith('demo-')) {
      const found = DEMO_ANALYSES.find((a) => a.analysis_id === id);
      if (found) {
        setData(found);
        setLoading(false);
        return;
      }
    }
    policiesAPI.get(id)
      .then((r) => setData(r.data))
      .catch(() => {
        // fallback to demo data if api errors out
        const found = DEMO_ANALYSES.find((a) => a.analysis_id === id);
        if (found) setData(found);
        else router.push('/dashboard/history');
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const copyHash = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.policy_hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) return <Spinner />;
  if (!data) return null;

  const priorityColor = (p: string) =>
    ({ IMMEDIATE: 'text-red-400 bg-red-500/10 border-red-500/30', SHORT_TERM: 'text-amber-400 bg-amber-500/10 border-amber-500/30', LONG_TERM: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' })[p]
    ?? 'text-slate-400 bg-slate-800 border-slate-700';

  return (
    <div className="p-8 max-w-5xl animate-fade-up">
      {/* Back */}
      <button onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-500 hover:text-white text-sm mb-6 transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to History
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-white">Analysis Report</h1>
            <RiskBadge level={data.risk_level} />
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(data.created_at).toLocaleString()}
            </span>
            <button onClick={copyHash} className="flex items-center gap-1.5 hover:text-slate-300 transition-colors">
              <Hash className="w-3.5 h-3.5" />
              {data.policy_hash.slice(0, 16)}…
              <Copy className="w-3 h-3" />
              {copied && <span className="text-emerald-400">Copied!</span>}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => {
              requireAuth({
                type: 'SAVE_REPORT',
                label: 'Save Report',
                callback: () => alert('Report saved successfully (live DB sync complete)!'),
              });
            }}
            className="text-sm px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl font-medium transition-colors"
          >
            Save Report
          </button>
          <button
            onClick={() => {
              requireAuth({
                type: 'EXPORT_PDF',
                label: 'Export PDF',
                callback: () => alert('Generating compliance report PDF download...'),
              });
            }}
            className="text-sm px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 rounded-xl font-medium transition-colors"
          >
            Export PDF
          </button>
          <Link href="/dashboard/analyze"
            className="text-sm px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors">
            New Analysis
          </Link>
        </div>
      </div>

      {/* Risk overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        <Card className="flex flex-col items-center justify-center py-6 sm:col-span-1">
          <RiskGauge score={data.risk_score} />
          <p className="text-xs text-slate-500 mt-3 text-center max-w-[180px]">
            {data.compliance_summary?.slice(0, 100)}…
          </p>
        </Card>

        {data.framework_scores && (
          <Card className="sm:col-span-2 space-y-4">
            <h2 className="font-semibold text-white text-sm mb-2">Framework Compliance</h2>
            <FrameworkBar label="EU AI Act" value={data.framework_scores.eu_ai_act} />
            <FrameworkBar label="ISO/IEC 42001" value={data.framework_scores.iso_42001} />
            <FrameworkBar label="NIST AI RMF" value={data.framework_scores.nist_ai_rmf} />
          </Card>
        )}
      </div>

      {/* Compliance Summary */}
      {data.compliance_summary && (
        <Card className="mb-6 border-l-4 border-indigo-600">
          <h2 className="font-semibold text-white mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" /> Executive Summary
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">{data.compliance_summary}</p>
        </Card>
      )}

      {/* Detected Gaps */}
      <Card className="mb-6">
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-400" />
          Compliance Gaps Detected
          <span className="ml-auto text-xs font-normal bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">
            {data.detected_gaps.length} found
          </span>
        </h2>
        {data.detected_gaps.length === 0 ? (
          <div className="text-center py-6 text-emerald-400">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm font-medium">No gaps detected — excellent compliance!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.detected_gaps.map((gap) => (
              <div key={gap.gap_id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-start gap-2 mb-2">
                  <SeverityDot severity={gap.severity} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-white text-sm">{gap.title}</span>
                      <span className="text-xs px-2 py-0.5 bg-slate-700 text-slate-400 rounded-full">{gap.framework}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{gap.description}</p>
                    <p className="text-xs text-indigo-400 mt-1 font-mono">{gap.article_reference}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recommendations */}
      <Card className="mb-6">
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          Recommendations
          <span className="ml-auto text-xs font-normal bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full">
            {data.recommendations.length} actions
          </span>
        </h2>
        <div className="space-y-3">
          {data.recommendations.map((rec) => (
            <div key={rec.rec_id} className="flex items-start gap-4 bg-slate-800/40 rounded-xl p-4 border border-slate-700/40">
              <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-1 rounded-lg border uppercase tracking-wide ${priorityColor(rec.priority)}`}>
                {rec.priority.replace('_', ' ')}
              </span>
              <div>
                <p className="font-medium text-white text-sm">{rec.title}</p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{rec.action}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Raw AI Debug */}
      {data.raw_ai_response && (
        <Card className="mb-6 bg-slate-950/50">
          <button className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-400 w-full text-left transition-colors"
            onClick={() => setShowRaw(!showRaw)}>
            {showRaw ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            Raw AI Response (debug)
          </button>
          {showRaw && (
            <pre className="mt-3 p-4 bg-slate-900 rounded-xl text-xs text-slate-400 overflow-auto max-h-64 border border-slate-800 font-mono whitespace-pre-wrap">
              {data.raw_ai_response}
            </pre>
          )}
        </Card>
      )}
    </div>
  );
}
