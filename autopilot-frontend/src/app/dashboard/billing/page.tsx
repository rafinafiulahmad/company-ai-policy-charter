'use client';
import { PRICING_PLANS } from '@/lib/types';
import { Card } from '@/components/ui';
import { CheckCircle2, Zap, Building2, ArrowRight, Crown } from 'lucide-react';

export default function BillingPage() {
  const handleUpgrade = (tier: string) => {
    // In production: redirect to Stripe checkout
    alert(`Stripe checkout for ${tier} plan — integrate with NEXT_PUBLIC_STRIPE_KEY`);
  };

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-600/10 border border-indigo-600/30 px-4 py-1.5 rounded-full text-xs font-medium text-indigo-400 mb-4">
          <Crown className="w-3 h-3" /> Upgrade your plan
        </div>
        <h1 className="text-3xl font-black text-white mb-2">Simple, Transparent Pricing</h1>
        <p className="text-slate-400">Start free. Scale as your compliance needs grow.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        {PRICING_PLANS.map((plan) => (
          <div key={plan.tier} className={`relative flex flex-col bg-slate-900 rounded-2xl p-6 border transition-all ${
            plan.highlighted
              ? 'border-indigo-600 glow-indigo ring-1 ring-indigo-600/50'
              : 'border-slate-800 hover:border-slate-700'
          }`}>
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Most Popular
                </span>
              </div>
            )}

            <div className="mb-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{plan.name}</p>
              <div className="flex items-end gap-1">
                {plan.price === 0 && plan.tier === 'FREE' ? (
                  <span className="text-4xl font-black text-white">Free</span>
                ) : plan.price === 0 ? (
                  <span className="text-4xl font-black text-white">Custom</span>
                ) : (
                  <>
                    <span className="text-4xl font-black text-white">${plan.price}</span>
                    <span className="text-slate-500 text-sm mb-1">/mo</span>
                  </>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {plan.analyses_per_month === -1 ? 'Unlimited analyses' : `${plan.analyses_per_month} analyses/month`}
              </p>
            </div>

            <ul className="space-y-2.5 flex-1 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-slate-300">
                  <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.highlighted ? 'text-indigo-400' : 'text-emerald-500'}`} />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => plan.tier !== 'FREE' && handleUpgrade(plan.tier)}
              disabled={plan.tier === 'FREE'}
              className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                plan.tier === 'FREE'
                  ? 'bg-slate-800 text-slate-500 cursor-default'
                  : plan.highlighted
                  ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  : plan.tier === 'ENTERPRISE'
                  ? 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  : 'bg-slate-800 hover:bg-slate-700 text-white'
              }`}>
              {plan.tier === 'FREE' ? 'Current Plan' :
               plan.tier === 'ENTERPRISE' ? <><Building2 className="w-4 h-4" /> Contact Sales</> :
               <><Zap className="w-4 h-4" /> Upgrade <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        ))}
      </div>

      {/* Current Usage */}
      <Card>
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-indigo-400" /> Current Usage — Free Plan
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Policy Analyses', used: 3, limit: 5, color: 'bg-indigo-500' },
            { label: 'API Calls', used: 12, limit: 100, color: 'bg-violet-500' },
            { label: 'Storage Used', used: 1, limit: 10, color: 'bg-emerald-500' },
          ].map(({ label, used, limit, color }) => (
            <div key={label}>
              <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                <span>{label}</span>
                <span className="text-white font-medium">{used} / {limit}</span>
              </div>
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${(used / limit) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
