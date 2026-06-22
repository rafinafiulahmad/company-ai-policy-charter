'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck, LayoutDashboard, FileSearch, History, Users,
  Settings, CreditCard, ArrowRight, Play, CheckCircle2, Lock,
  Cpu, Zap, ChevronRight, BarChart3, Database, FileText
} from 'lucide-react';

const PLATFORM_TOOLS = [
  {
    id: 'analyzer',
    name: 'AI Policy Scanner',
    tagline: 'Autonomous Regulatory Gap Scans',
    icon: FileSearch,
    color: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/30 text-indigo-400',
    desc: 'Upload or paste raw text. The GPT-4o powered analyzer parses provisions against EU AI Act articles, NIST AI RMF categories, and ISO 42001 clauses to produce structured gap assessments and actionable recommendations.',
    capabilities: [
      'Automatic framework cross-mapping',
      'Text extraction from uploaded documents',
      'Prioritized, risk-indexed recommendations',
      'Direct reference citation of regulatory articles'
    ],
    mockScreen: (
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 font-mono text-[11px] text-slate-400 space-y-3 shadow-inner">
        <div className="flex justify-between border-b border-slate-900 pb-2 mb-2 text-slate-500">
          <span>RUNNING AI ANALYSIS...</span>
          <span className="text-emerald-400">ACTIVE</span>
        </div>
        <p className="text-indigo-400 font-bold">[INFO] Parsing input policy against EU AI Act Art. 9...</p>
        <p className="text-amber-500">[WARN] Found gap: No pre-deployment risk assessment protocol.</p>
        <p className="text-red-400">[CRITICAL] Found gap: High-risk classification missing human oversight.</p>
        <div className="pt-2 border-t border-slate-900 text-slate-500">
          Scanned 2,400 characters · Done in 1.4s
        </div>
      </div>
    )
  },
  {
    id: 'dashboard',
    name: 'Executive Risk Dashboard',
    tagline: 'Visual Governance Posture Tracking',
    icon: LayoutDashboard,
    color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-400',
    desc: 'Visualize risk trends, average compliance percentages, and total scanning volumes in a centralized command center designed for GRC leads.',
    capabilities: [
      'Risk Score Trend graph (Recharts)',
      'High-risk GRC gap counters',
      'Interactive risk level gauges',
      'Real-time overview of active projects'
    ],
    mockScreen: (
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {['78 Avg Risk', '2 High Risk', '5 Scans'].map((label, idx) => (
            <div key={idx} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-center">
              <p className="text-[10px] text-slate-500 uppercase">Metric</p>
              <p className="text-xs font-bold text-white mt-0.5">{label}</p>
            </div>
          ))}
        </div>
        {/* Fake chart illustration */}
        <div className="h-16 bg-slate-900/60 rounded-lg border border-slate-900 flex items-end justify-between px-4 pb-2 pt-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/5 to-transparent pointer-events-none" />
          {[30, 45, 25, 60, 40, 80, 50].map((h, i) => (
            <div
              key={i}
              className="w-4 bg-indigo-600/60 rounded-t-sm"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'history',
    name: 'Audit Log & History',
    tagline: 'Searchable Audit Database',
    icon: History,
    color: 'from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-400',
    desc: 'A permanent repository of all policy compliance audits. Quickly search, filter, and reference historical risk assessments for third-party auditing.',
    capabilities: [
      'Instant policy hash verification',
      'Historical score comparisons',
      'Search filtering by risk severity',
      'Persistent audit trail preservation'
    ],
    mockScreen: (
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-4 space-y-2 text-xs">
        <div className="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-850">
          <span className="font-mono text-[10px] text-slate-400">HASH: df87b32a...</span>
          <span className="text-[9px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">HIGH RISK</span>
        </div>
        <div className="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-850">
          <span className="font-mono text-[10px] text-slate-400">HASH: ab321e90...</span>
          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">LOW RISK</span>
        </div>
        <div className="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-850">
          <span className="font-mono text-[10px] text-slate-400">HASH: 44bc8712...</span>
          <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">MEDIUM RISK</span>
        </div>
      </div>
    )
  },
  {
    id: 'billing',
    name: 'Stripe Resource Manager',
    tagline: 'Usage Tracking & Monetization',
    icon: CreditCard,
    color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400',
    desc: 'Monitor scan usage against monthly tier limits in real time. Self-service plan upgrading integrated directly with Stripe workflows.',
    capabilities: [
      'Real-time resource meters',
      'Multi-tier plan visualizer',
      'Stripe customer billing dashboard',
      'Historical invoice tracking'
    ],
    mockScreen: (
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 space-y-4">
        <div>
          <div className="flex justify-between text-[11px] text-slate-400 mb-1">
            <span>Scans Used (Free Tier)</span>
            <span className="text-white font-bold">3 / 5</span>
          </div>
          <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full" style={{ width: '60%' }} />
          </div>
        </div>
        <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors">
          Upgrade Plan
        </button>
      </div>
    )
  },
  {
    id: 'admin',
    name: 'Multi-Tenant Admin Console',
    tagline: 'Observability & Workspace Control',
    icon: Users,
    color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400',
    desc: 'Workspace administration made simple. Monitor active workspace users, verify RLS isolation logs, and track overall application latency.',
    capabilities: [
      'Active workspace user directory',
      'Row-level isolation diagnostics',
      'System latency statistics',
      'API call volumes metrics'
    ],
    mockScreen: (
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 space-y-3">
        <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-900">
          <span className="text-slate-500">Tenant status</span>
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" /> RLS ENFORCED
          </span>
        </div>
        <div className="space-y-1.5">
          {['admin@acme.com', 'grc-lead@acme.com'].map((email, idx) => (
            <div key={idx} className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">{email}</span>
              <span className="text-slate-500">active</span>
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'settings',
    name: 'Configuration Manager',
    tagline: 'Custom Settings & API Keys',
    icon: Settings,
    color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30 text-cyan-400',
    desc: 'Fine-tune your workspace. Toggle automated email completion notifications, update tenant-wide configurations, or point to custom APIs.',
    capabilities: [
      'Custom API endpoint bindings',
      'Notification alert selectors',
      'Workspace metadata updates',
      'Secure access token settings'
    ],
    mockScreen: (
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-5 space-y-4">
        <div>
          <label className="block text-[10px] text-slate-500 uppercase mb-1">API URL Endpoint</label>
          <input
            readOnly
            value="http://localhost:8080"
            className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-300 font-mono focus:outline-none"
          />
        </div>
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-400">Enable Scan Alerts</span>
          <div className="w-8 h-4 bg-indigo-600 rounded-full relative"><div className="w-3.5 h-3.5 bg-white rounded-full absolute right-0.5 top-0.25" /></div>
        </div>
      </div>
    )
  }
];

export default function ToolsPage() {
  const [activeTab, setActiveTab] = useState<string>('analyzer');

  const selectedTool = PLATFORM_TOOLS.find((t) => t.id === activeTab) || PLATFORM_TOOLS[0];

  return (
    <main className="min-h-screen bg-slate-950 relative overflow-hidden text-slate-100 selection:bg-indigo-500/30">
      {/* Background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)] pointer-events-none" />
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-80 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
                <ShieldCheck className="w-5.5 h-5.5 text-white" />
              </div>
              <span className="font-extrabold text-white tracking-tight text-lg">AI Compliance Autopilot</span>
            </Link>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm text-slate-400 hover:text-white transition-colors">Home</Link>
            <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white transition-colors">Demo Dashboard</Link>
            <Link href="/register" className="text-sm font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-md shadow-indigo-600/25">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto text-center px-6 pt-16 pb-12">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-400 mb-6">
          <Cpu className="w-3.5 h-3.5" /> GRC Platform Directory
        </div>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6">
          Built-in Compliance Tools
        </h1>
        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Every workspace comes equipped with a suite of analytical tools to streamline policy authoring, database audits, and team coordination.
        </p>
      </section>

      {/* Main Interactive Showcase */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Tool selectors (left) */}
          <div className="lg:col-span-4 space-y-2">
            {PLATFORM_TOOLS.map((tool) => {
              const active = tool.id === activeTab;
              return (
                <button
                  key={tool.id}
                  onClick={() => setActiveTab(tool.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all border ${
                    active
                      ? 'bg-slate-900 border-indigo-600/40 text-white shadow-lg'
                      : 'bg-slate-900/40 border-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-slate-950 border ${
                    active ? 'border-indigo-600/30' : 'border-slate-850'
                  }`}>
                    <tool.icon className={`w-5 h-5 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{tool.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{tool.tagline}</p>
                  </div>
                  {active && <ChevronRight className="ml-auto w-4 h-4 text-indigo-400" />}
                </button>
              );
            })}
          </div>

          {/* Tool detail viewer (right) */}
          <div className="lg:col-span-8 bg-slate-900/40 border border-slate-900 rounded-3xl p-8 backdrop-blur-md flex flex-col justify-between">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Info content */}
              <div className="md:col-span-7 space-y-6">
                <div>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Selected Tool Capabilities</span>
                  <h2 className="text-2xl font-extrabold text-white mt-1 mb-3">{selectedTool.name}</h2>
                  <p className="text-xs text-slate-400 leading-relaxed">{selectedTool.desc}</p>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Features Included</h4>
                  <ul className="space-y-2">
                    {selectedTool.capabilities.map((cap, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-350">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Visual preview widget */}
              <div className="md:col-span-5 flex flex-col justify-center">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
                  <div className="flex items-center gap-1.5 mb-3">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-[9px] text-slate-500 font-mono ml-auto">preview_window.log</span>
                  </div>
                  {selectedTool.mockScreen}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-slate-300">Ready to audit your policies?</p>
                <p className="text-[11px] text-slate-500">Sign up or enter demo mode in 10 seconds.</p>
              </div>
              <div className="flex items-center gap-3">
                <Link href="/dashboard" className="text-xs font-semibold px-4 py-2 bg-slate-950 hover:bg-slate-900 text-slate-300 rounded-lg transition-colors border border-slate-900">
                  Try Demo
                </Link>
                <Link href="/register" className="text-xs font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1">
                  Start Free <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FAQ Banner */}
      <section className="max-w-6xl mx-auto px-6 pb-24 text-center">
        <div className="bg-gradient-to-r from-indigo-950/20 via-slate-900/40 to-indigo-950/20 rounded-3xl p-8 border border-slate-900/80">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-3">Interested in Programmatic Scanning?</h3>
          <p className="text-xs text-slate-400 max-w-lg mx-auto mb-6">
            Hook your CI/CD pipelines directly to our scanner API endpoint for continuous compliance assertions on policy repo commits.
          </p>
          <Link href="/register" className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300">
            Request API Access Keys <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/40 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 AI Compliance Autopilot GRC platform. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-400">Home</Link>
            <Link href="/dashboard" className="hover:text-slate-400">Demo Dashboard</Link>
            <Link href="/register" className="hover:text-slate-400">Register</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
