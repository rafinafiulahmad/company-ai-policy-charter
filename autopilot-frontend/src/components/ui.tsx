'use client';
import { RiskLevel } from '@/lib/types';

export function RiskBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    LOW: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    MEDIUM: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    HIGH: 'bg-orange-500/10 text-orange-400 border border-orange-500/30',
    CRITICAL: 'bg-red-500/10 text-red-400 border border-red-500/30',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${styles[level]}`}>
      {level}
    </span>
  );
}

export function SeverityDot({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    LOW: 'bg-emerald-400',
    MEDIUM: 'bg-amber-400',
    HIGH: 'bg-orange-400',
    CRITICAL: 'bg-red-400',
  };
  return (
    <span className={`inline-block w-2 h-2 rounded-full ${colors[severity] ?? 'bg-slate-400'} mr-2 flex-shrink-0 mt-1.5`} />
  );
}

export function RiskGauge({ score }: { score: number }) {
  const clamp = Math.max(0, Math.min(100, score));
  const color =
    clamp >= 75 ? '#ef4444' :
    clamp >= 50 ? '#f97316' :
    clamp >= 25 ? '#f59e0b' :
    '#10b981';
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference * (1 - clamp / 100);

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg className="rotate-[-90deg]" width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r="54" fill="none" stroke="#1e293b" strokeWidth="16" />
        <circle
          cx="80" cy="80" r="54" fill="none"
          stroke={color} strokeWidth="16"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-white">{clamp}</span>
        <span className="text-xs text-slate-400 uppercase tracking-widest">Risk</span>
      </div>
    </div>
  );
}

export function FrameworkBar({ label, value }: { label: string; value: number }) {
  const clamp = Math.max(0, Math.min(100, value));
  const color = clamp >= 70 ? 'bg-emerald-500' : clamp >= 40 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-slate-400">
        <span>{label}</span>
        <span className="font-semibold text-white">{clamp}%</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-700`}
          style={{ width: `${clamp}%` }}
        />
      </div>
    </div>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-2xl p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
