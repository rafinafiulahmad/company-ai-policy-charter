'use client';
import { useEffect, useState } from 'react';
import { tenantAPI } from '@/lib/api';
import { Card, Spinner } from '@/components/ui';
import { Users, Activity, ShieldCheck, BarChart3, Building2, Cpu } from 'lucide-react';
import { getUser } from '@/lib/auth';

interface TenantInfo {
  tenant_id: string;
  tenant_name: string;
  users_visible: { id: string; email: string; tenant_id: string }[];
}

export default function AdminPage() {
  const [info, setInfo] = useState<TenantInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const user = getUser();

  useEffect(() => {
    tenantAPI.me()
      .then((r) => setInfo(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const mockStats = [
    { label: 'Total Tenants', value: '1', icon: Building2, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Active Users', value: String(info?.users_visible?.length ?? 1), icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { label: 'Analyses Today', value: '3', icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'API Calls (30d)', value: '47', icon: Cpu, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600/20 border border-indigo-600/30 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </div>
          Admin Panel
        </h1>
        <p className="text-sm text-slate-500 mt-1 ml-12">System monitoring and tenant management</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {mockStats.map(({ label, value, icon: Icon, color, bg }) => (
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Tenant Details */}
        <Card>
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-400" /> Your Tenant
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-slate-800">
              <span className="text-xs text-slate-500">Tenant ID</span>
              <span className="text-xs font-mono text-white truncate max-w-[200px]">{user?.tenant_id}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-800">
              <span className="text-xs text-slate-500">Admin Email</span>
              <span className="text-xs text-white">{user?.email}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-800">
              <span className="text-xs text-slate-500">Plan</span>
              <span className="text-xs font-semibold text-indigo-400">FREE</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-xs text-slate-500">RLS Status</span>
              <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                Enforced
              </span>
            </div>
          </div>
        </Card>

        {/* Active Users */}
        <Card>
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" /> Workspace Users
          </h2>
          {info?.users_visible?.length ? (
            <div className="space-y-2">
              {info.users_visible.map((u) => (
                <div key={u.id} className="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-600/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-indigo-400">{u.email[0].toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{u.email}</p>
                    <p className="text-xs font-mono text-slate-500 truncate">{u.id.slice(0, 12)}…</p>
                  </div>
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> Active
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No users found.</p>
          )}
        </Card>
      </div>

      {/* System Health */}
      <Card>
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-indigo-400" /> System Health
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'API Latency', value: '~120ms', status: 'good' },
            { label: 'DB Connection', value: 'Healthy', status: 'good' },
            { label: 'RLS Enforced', value: 'Yes', status: 'good' },
            { label: 'OpenAI Status', value: 'Configured', status: 'warn' },
          ].map(({ label, value, status }) => (
            <div key={label} className="bg-slate-800/50 rounded-xl p-4 text-center">
              <div className={`w-2 h-2 rounded-full mx-auto mb-2 ${status === 'good' ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="text-sm font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
