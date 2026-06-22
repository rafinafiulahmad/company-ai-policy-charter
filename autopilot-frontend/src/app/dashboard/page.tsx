'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { policiesAPI } from '@/lib/api';
import { AnalysisResult } from '@/lib/types';
import { DEMO_ANALYSES } from '@/lib/demo-data';
import { useAuth } from '@/context/AuthContext';
import { RiskBadge, RiskGauge, FrameworkBar, Card, Spinner } from '@/components/ui';
import {
  FileSearch, TrendingUp, AlertTriangle, CheckCircle2,
  Clock, ArrowRight, ShieldAlert, Activity, Lock,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function DashboardPage() {
  const { isLoggedIn, openLoginModal } = useAuth();
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoggedIn) {
      policiesAPI.list()
        .then((r) => setAnalyses(r.data))
        .catch(() => setAnalyses(DEMO_ANALYSES))
        .finally(() => setLoading(false));
    } else {
      // Unauthenticated → show demo data instantly
      setAnalyses(DEMO_ANALYSES);
      setLoading(false);
    }
  }, [isLoggedIn]);

  const total = analyses.length;
  const avgRisk = total ? Math.round(analyses.reduce((a, b) => a + b.risk_score, 0) / total) : 0;
  const high = analyses.filter((a) => ['HIGH', 'CRITICAL'].includes(a.risk_level)).length;
  const recent = analyses.slice(0, 5);

  const chartData = analyses.map((a) => ({
    date: new Date(a.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    score: a.risk_score,
    level: a.risk_level,
  }));

  const riskColor = (level: string) =>
    ({ LOW: '#10b981', MEDIUM: '#f59e0b', HIGH: '#f97316', CRITICAL: '#ef4444' })[level] ?? '#6366f1';

  if (loading) return <Spinner />;

  return (
    <div className="p-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {isLoggedIn
              ? <>Your Compliance Dashboard <span className="text-slate-500 text-base font-normal">— live data</span></>
              : <>Sample Dashboard <span className="text-amber-400 text-base font-normal">— demo mode</span></>}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isLoggedIn ? 'Real-time compliance insights' : 'Sign in to connect your real policy data'}
          </p>
        </div>
        <Link href="/dashboard/analyze"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors">
          <FileSearch className="w-4 h-4" /> Analyze Policy
        </Link>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Analyses Run', value: isLoggedIn ? total : '3 (demo)', icon: Activity, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'Avg Risk Score', value: avgRisk, icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'High Risk Found', value: high, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: 'Policies Cleared', value: total - high, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="flex items-center gap-4">
            <div className={`w-11 h-11 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Risk Trend Chart */}
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-indigo-400" /> Risk Score Trend
            {!isLoggedIn && <span className="ml-auto text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">demo</span>}
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barCategoryGap="30%">
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, fontSize: 12 }}
                labelStyle={{ color: '#94a3b8' }} itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => <Cell key={i} fill={riskColor(entry.level)} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Latest Risk Gauge */}
        <Card className="flex flex-col items-center justify-center">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-4">Latest Risk Score</p>
          <RiskGauge score={analyses[0]?.risk_score ?? 0} />
          <div className="mt-4 text-center">
            {analyses[0] && <RiskBadge level={analyses[0].risk_level} />}
            {!isLoggedIn && (
              <p className="text-[10px] text-amber-400 mt-2">sample data</p>
            )}
          </div>
        </Card>
      </div>

      {/* Framework Compliance (demo-aware) */}
      {analyses[0]?.framework_scores && (
        <Card className="mb-6">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            Framework Compliance — Latest Analysis
            {!isLoggedIn && <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">demo</span>}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FrameworkBar label="EU AI Act" value={analyses[0].framework_scores.eu_ai_act} />
            <FrameworkBar label="ISO/IEC 42001" value={analyses[0].framework_scores.iso_42001} />
            <FrameworkBar label="NIST AI RMF" value={analyses[0].framework_scores.nist_ai_rmf} />
          </div>
        </Card>
      )}

      {/* Recent Analyses */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" /> Recent Analyses
            {!isLoggedIn && <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">demo</span>}
          </h2>
          <Link href="/dashboard/history" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="divide-y divide-slate-800">
          {recent.map((a) => {
            const isDemo = a.analysis_id.startsWith('demo-');
            return (
              <div key={a.analysis_id}
                className={`flex items-center justify-between py-3 ${isDemo ? 'opacity-80' : 'group hover:bg-slate-800/30 -mx-2 px-2 rounded-xl'} transition-colors`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center flex-shrink-0">
                    {isDemo ? <Lock className="w-4 h-4 text-amber-500" /> : <FileSearch className="w-4 h-4 text-slate-400" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {isDemo ? 'Sample Policy' : `Policy ${a.policy_hash.slice(0, 8)}…`}
                    </p>
                    <p className="text-xs text-slate-500">{new Date(a.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-sm font-bold text-white">{a.risk_score}</span>
                  <RiskBadge level={a.risk_level} />
                  {isDemo ? (
                    <button onClick={() => openLoginModal(undefined, 'register')}
                      className="text-[10px] text-amber-400 hover:text-amber-300 border border-amber-500/30 rounded-lg px-2 py-1 transition-colors">
                      Unlock
                    </button>
                  ) : (
                    <Link href={`/dashboard/history/${a.analysis_id}`}>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Unauthenticated CTA at bottom */}
        {!isLoggedIn && (
          <div className="mt-5 pt-5 border-t border-slate-800 text-center">
            <p className="text-sm text-slate-400 mb-3">
              This is sample data. Sign up free to analyze your own policies.
            </p>
            <button onClick={() => openLoginModal(undefined, 'register')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl transition-colors">
              <FileSearch className="w-4 h-4" /> Start Free — No Credit Card
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
