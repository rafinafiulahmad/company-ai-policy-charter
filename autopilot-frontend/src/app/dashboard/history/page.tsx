'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { policiesAPI } from '@/lib/api';
import { AnalysisResult } from '@/lib/types';
import { RiskBadge, Spinner } from '@/components/ui';
import { History, FileSearch, ArrowRight, Search } from 'lucide-react';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    policiesAPI.list()
      .then((r) => setAnalyses(r.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = analyses.filter((a) =>
    query === '' ||
    a.risk_level.toLowerCase().includes(query.toLowerCase()) ||
    a.policy_hash.includes(query)
  );

  if (loading) return <Spinner />;

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600/20 border border-indigo-600/30 rounded-xl flex items-center justify-center">
              <History className="w-5 h-5 text-indigo-400" />
            </div>
            Analysis History
          </h1>
          <p className="text-sm text-slate-500 mt-1 ml-12">{analyses.length} total analyses</p>
        </div>
        <Link href="/dashboard/analyze"
          className="flex items-center gap-2 text-sm px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors">
          <FileSearch className="w-4 h-4" /> New Analysis
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by risk level or hash…"
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24 text-slate-600">
          <FileSearch className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No analyses found</p>
          <Link href="/dashboard/analyze" className="text-indigo-400 text-sm mt-2 inline-block hover:text-indigo-300">
            Run your first analysis →
          </Link>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-12 gap-3 px-5 py-3 border-b border-slate-800 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <div className="col-span-4">Policy Hash</div>
            <div className="col-span-2 text-center">Risk Score</div>
            <div className="col-span-2 text-center">Level</div>
            <div className="col-span-3">Date</div>
            <div className="col-span-1" />
          </div>
          <div className="divide-y divide-slate-800">
            {filtered.map((a, i) => (
              <Link key={a.analysis_id} href={`/dashboard/history/${a.analysis_id}`}
                className="grid grid-cols-12 gap-3 px-5 py-4 hover:bg-slate-800/40 transition-colors group items-center"
                style={{ animationDelay: `${i * 30}ms` }}>
                <div className="col-span-4 flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileSearch className="w-4 h-4 text-slate-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-mono text-white truncate">{a.policy_hash.slice(0, 16)}…</p>
                    <p className="text-xs text-slate-500">ID: {a.analysis_id.slice(0, 8)}</p>
                  </div>
                </div>
                <div className="col-span-2 text-center">
                  <span className={`text-lg font-bold ${
                    a.risk_score >= 75 ? 'text-red-400' :
                    a.risk_score >= 50 ? 'text-orange-400' :
                    a.risk_score >= 25 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>{a.risk_score}</span>
                </div>
                <div className="col-span-2 flex justify-center">
                  <RiskBadge level={a.risk_level} />
                </div>
                <div className="col-span-3">
                  <p className="text-sm text-white">{new Date(a.created_at).toLocaleDateString()}</p>
                  <p className="text-xs text-slate-500">{new Date(a.created_at).toLocaleTimeString()}</p>
                </div>
                <div className="col-span-1 flex justify-end">
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
