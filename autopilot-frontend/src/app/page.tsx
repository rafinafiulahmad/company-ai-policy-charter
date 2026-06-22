'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Zap, Lock, BarChart3, ArrowRight, CheckCircle2,
  Play, Sparkles, AlertTriangle, FileText, ChevronDown, HelpCircle,
  Code, Activity, Building, Globe, Check
} from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: "How does the AI Compliance Autopilot scanner work?",
    a: "The engine uses advanced natural language processing (powered by GPT-4o) combined with a deterministic rule set mapped directly to statutory texts. It parses your policy drafts, charters, and procedural instructions, identifies compliance keywords, maps them to regulatory articles (like Art. 9 or 14 of the EU AI Act), and scores the overall compliance."
  },
  {
    q: "What GRC frameworks are currently supported?",
    a: "Out-of-the-box support is included for the EU AI Act (Risk Classifications & Obligations), ISO/IEC 42001 (AI Management System), NIST AI Risk Management Framework (AI RMF 1.0), and GDPR data processing provisions."
  },
  {
    q: "Is my policy data secure and kept confidential?",
    a: "Absolutely. We enforce multi-tenant separation using PostgreSQL Row-Level Security (RLS) at the database layer. In addition, we utilize zero-data-retention APIs for model inference, ensuring your proprietary compliance policies are never used to train public models."
  },
  {
    q: "Can I explore the product without sign-up?",
    a: "Yes! Click the 'Explore Demo' button to view the dashboard with pre-loaded mock analyses. You only need to register a workspace when you are ready to upload and scan your custom policies."
  }
];

export default function HomePage() {
  const [selectedFramework, setSelectedFramework] = useState<'eu' | 'nist' | 'iso'>('eu');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annually'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const demoFrameworks = {
    eu: {
      score: 82,
      risk: "MEDIUM RISK",
      color: "text-amber-400 border-amber-500/30 bg-amber-500/10",
      gaps: [
        "Unstandardised human-in-the-loop validation for high-impact models (Art. 14)",
        "Missing post-market monitoring logging system (Art. 61)"
      ],
      insight: "Implement explicit human oversight protocols to align with EU high-risk obligations."
    },
    nist: {
      score: 91,
      risk: "LOW RISK",
      color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
      gaps: [
        "Incomplete tracking of model bias metrics during training (MEASURE 2.4)"
      ],
      insight: "Automate bias checks to guarantee robustness across distinct demographic categories."
    },
    iso: {
      score: 64,
      risk: "HIGH RISK",
      color: "text-red-400 border-red-500/30 bg-red-500/10",
      gaps: [
        "No structured internal AI risk treatment plan template (Clause 6.1.2)",
        "Absence of continuous resource monitoring for model compute loads"
      ],
      insight: "Establish clear risk treatment templates within your AI management documentation system."
    }
  };

  const currentFramework = demoFrameworks[selectedFramework];

  return (
    <main className="min-h-screen bg-slate-950 relative overflow-hidden text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Visual background elements */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)] pointer-events-none" />
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute top-80 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <ShieldCheck className="w-5.5 h-5.5 text-white" />
            </div>
            <span className="font-extrabold text-white tracking-tight text-lg">AI Compliance Autopilot</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/tools" className="text-sm text-slate-400 hover:text-white transition-colors">
              Platform Tools
            </Link>
            <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
              <Play className="w-3.5 h-3.5" /> Demo Mode
            </Link>
            <Link href="/login" className="text-sm text-slate-400 hover:text-white transition-colors">Sign In</Link>
            <Link href="/register" className="text-sm font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-md shadow-indigo-600/25 hover:shadow-indigo-600/40">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto text-center px-6 pt-20 pb-16 relative">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full text-xs font-semibold text-indigo-400 mb-6 animate-bounce">
          <Sparkles className="w-3.5 h-3.5" /> Direct GRC Automation for AI Enterprise Policies
        </div>
        <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white mb-6 leading-tight">
          AI Compliance,<br />
          <span className="gradient-text">Fully Automated.</span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          Upload or paste any internal AI governance document. Instantly identify regulatory compliance gaps, generate risk levels, and receive recommendations mapped directly to the EU AI Act, NIST AI RMF, and ISO 42001.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Link href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-600/30 hover:scale-[1.02]">
            Start Free Policy Audit <ArrowRight className="w-5 h-5" />
          </Link>
          <Link href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-bold rounded-2xl border border-slate-800 transition-all hover:scale-[1.02]">
            <Play className="w-5 h-5 text-indigo-400" /> Explore Interactive Demo
          </Link>
        </div>
      </section>

      {/* Interactive Simulator Section */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">See It In Action</h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Select a compliance framework below to simulate a real-time compliance scan.
          </p>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-3xl p-6 sm:p-8 backdrop-blur-md relative">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

          {/* Interactive controls */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center sm:justify-start border-b border-slate-800/60 pb-5">
            {[
              { id: 'eu', label: 'EU AI Act obligations' },
              { id: 'nist', label: 'NIST AI RMF guidelines' },
              { id: 'iso', label: 'ISO/IEC 42001 standards' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFramework(f.id as 'eu' | 'nist' | 'iso')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide uppercase transition-all ${
                  selectedFramework === f.id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-slate-950 text-slate-400 border border-slate-900 hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Input Policy Mock */}
            <div className="lg:col-span-5 bg-slate-950/80 rounded-2xl p-5 border border-slate-900/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3 border-b border-slate-900 pb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-semibold text-slate-300">Target AI Governance Policy</span>
                  </div>
                  <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-500 font-mono">v1.2-DRAFT</span>
                </div>
                <div className="text-xs text-slate-500 font-mono space-y-2 select-none">
                  <p className="text-slate-400"># Section 3. Risk Mitigation & Controls</p>
                  <p>Model risk classification evaluations are run semi-regularly by project owners.</p>
                  <p className="text-indigo-400/90 bg-indigo-950/20 px-1 py-0.5 rounded">Deployments are monitored on a post-facto basis. No formal pre-deployment hazard assessments are registered.</p>
                  <p>Decisions affecting end-users can be escalated to executive directors in case of persistent warnings.</p>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-900 flex justify-between items-center">
                <span className="text-[10px] text-slate-500">Scan parameters: Automatic</span>
                <span className="text-xs text-indigo-400 font-semibold flex items-center gap-1">
                  Scanner Live <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                </span>
              </div>
            </div>

            {/* Results Output Mock */}
            <div className="lg:col-span-7 bg-slate-900/90 rounded-2xl p-6 border border-slate-800/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">Scanned Compliance Output</h4>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full ${currentFramework.color}`}>
                      {currentFramework.risk}
                    </span>
                    <span className="text-sm font-extrabold text-white">{currentFramework.score}/100</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="text-[10px] font-semibold uppercase text-slate-500 mb-1">Identified Gaps</h5>
                    <div className="space-y-2">
                      {currentFramework.gaps.map((g, i) => (
                        <div key={i} className="flex gap-2 items-start text-xs bg-slate-950/60 p-2.5 rounded-xl border border-slate-900">
                          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-300 leading-relaxed">{g}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-[10px] font-semibold uppercase text-slate-500 mb-0.5">Autonomous Suggestion</h5>
                    <p className="text-xs text-indigo-400 italic">“{currentFramework.insight}”</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-[11px] text-slate-500">Want to generate high-fidelity regulatory scans?</p>
                <Link href="/register" className="text-xs font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors flex items-center gap-1">
                  Scan Your Policy <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Core Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { icon: ShieldCheck, title: 'Multi-Framework GRC', desc: 'Audit against EU AI Act, NIST AI RMF, and ISO 42001 with a single upload.' },
          { icon: Zap, title: 'GPT-4o Scan Speeds', desc: 'Get deep, multi-page regulatory scanning and insights in under 10 seconds.' },
          { icon: Lock, title: 'Postgres RLS Isolation', desc: 'Secure enterprise separation ensuring no tenant database crossover.' },
          { icon: BarChart3, title: 'Quantified Risk Score', desc: 'Provides real risk levels and prioritised action suggestions.' }
        ].map((feat, i) => (
          <div key={i} className="bg-slate-900/40 border border-slate-900 hover:border-indigo-500/20 transition-all rounded-2xl p-6 group">
            <div className="w-10 h-10 bg-indigo-600/10 border border-indigo-600/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-600/20 transition-colors">
              <feat.icon className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="font-bold text-white mb-2">{feat.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </section>

      {/* Interactive Pricing Section */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">Flexible Plans for GRC Teams</h2>
          <p className="text-slate-400 max-w-md mx-auto text-sm">
            Scale compliance audits seamlessly as your engineering organization grows.
          </p>

          {/* Billing Switcher */}
          <div className="inline-flex bg-slate-900 rounded-xl p-1 mt-6 border border-slate-800">
            <button
              onClick={() => setBillingPeriod('monthly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                billingPeriod === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => setBillingPeriod('annually')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                billingPeriod === 'annually' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Annual Billing <span className="text-[10px] text-indigo-300 font-bold ml-1">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {[
            {
              name: "Free Preview",
              price: 0,
              desc: "Get started evaluating basic AI policies.",
              features: ["5 GRC scans / month", "EU AI Act obligations", "Web-based dashboard interface", "Basic mitigation advice"],
              action: "Get Started Free",
              href: "/register",
              primary: false
            },
            {
              name: "Growth Professional",
              price: billingPeriod === 'monthly' ? 49 : 39,
              desc: "For growing companies requiring regular AI governance audits.",
              features: ["50 GRC scans / month", "NIST AI RMF & ISO 42001 support", "Export PDF compliance outputs", "Team members invite"],
              action: "Upgrade to Growth",
              href: "/register",
              primary: true
            },
            {
              name: "Enterprise",
              price: "Custom",
              desc: "Custom compliance systems for complex workloads.",
              features: ["Unlimited scans / month", "Custom framework rules mapping", "API programmatic access keys", "SLA & Dedicated support channel"],
              action: "Talk to Sales",
              href: "/register",
              primary: false
            }
          ].map((plan, i) => (
            <div
              key={i}
              className={`bg-slate-900/50 rounded-3xl p-8 border transition-all flex flex-col justify-between ${
                plan.primary
                  ? 'border-indigo-600 glow-indigo ring-1 ring-indigo-600/30 scale-100 md:scale-[1.03]'
                  : 'border-slate-900 hover:border-slate-800'
              }`}
            >
              <div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{plan.name}</span>
                <div className="flex items-baseline gap-1 mt-3 mb-2">
                  <span className="text-4xl font-extrabold text-white">
                    {typeof plan.price === 'number' ? `$${plan.price}` : plan.price}
                  </span>
                  {typeof plan.price === 'number' && (
                    <span className="text-slate-500 text-xs font-semibold">/month</span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mb-6">{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feat, index) => (
                    <li key={index} className="flex gap-2 items-start text-xs text-slate-300">
                      <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={plan.href}
                className={`w-full py-3 rounded-xl text-xs font-bold text-center transition-all ${
                  plan.primary
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25'
                    : 'bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-900'
                }`}
              >
                {plan.action}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-white mb-4">Frequently Asked Questions</h2>
          <p className="text-slate-400 text-sm">
            Everything you need to know about the AI compliance auditor platform.
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-slate-900/30 border border-slate-900 rounded-2xl overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between p-5 text-left text-white hover:bg-slate-900/50 transition-colors"
                >
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-white' : ''
                    }`}
                  />
                </button>
                <div
                  className={`transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-48 border-t border-slate-900' : 'max-h-0 overflow-hidden'
                  }`}
                >
                  <p className="p-5 text-xs text-slate-400 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/40 py-12">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 mb-10 text-xs">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">Autopilot</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              Automating compliance scans for high-growth AI development teams and enterprises.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-4 text-[10px]">Frameworks</h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><span className="hover:text-slate-300 transition-colors cursor-pointer">EU AI Act Standards</span></li>
              <li><span className="hover:text-slate-300 transition-colors cursor-pointer">NIST AI Risk guidelines</span></li>
              <li><span className="hover:text-slate-300 transition-colors cursor-pointer">ISO/IEC 42001 systems</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-4 text-[10px]">Legal & Security</h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy & Data policy</span></li>
              <li><span className="hover:text-slate-300 transition-colors cursor-pointer">Row-level database safety</span></li>
              <li><span className="hover:text-slate-300 transition-colors cursor-pointer">Zero AI training retention</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-300 uppercase tracking-wider mb-4 text-[10px]">Product</h4>
            <ul className="space-y-2.5 text-slate-500">
              <li><Link href="/dashboard" className="hover:text-slate-300 transition-colors">Interactive Demo dashboard</Link></li>
              <li><Link href="/register" className="hover:text-slate-300 transition-colors">Pricing & Upgrades</Link></li>
              <li><Link href="/login" className="hover:text-slate-300 transition-colors">Enterprise Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <p>© 2026 AI Compliance Autopilot GRC platform. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Standards</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
