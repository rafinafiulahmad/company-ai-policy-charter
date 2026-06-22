'use client';
import { useState } from 'react';
import { Card } from '@/components/ui';
import { Settings, Bell, Globe, Key, Save, CheckCircle2 } from 'lucide-react';
import { getUser } from '@/lib/auth';

export default function SettingsPage() {
  const user = getUser();
  const [apiUrl, setApiUrl] = useState(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080');
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600/20 border border-indigo-600/30 rounded-xl flex items-center justify-center">
            <Settings className="w-5 h-5 text-indigo-400" />
          </div>
          Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1 ml-12">Manage workspace preferences and configuration</p>
      </div>

      <div className="space-y-5">
        {/* Account */}
        <Card>
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Key className="w-4 h-4 text-indigo-400" /> Account
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
              <input value={user?.email ?? ''} readOnly
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Tenant ID</label>
              <input value={user?.tenant_id ?? ''} readOnly
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-400 font-mono cursor-not-allowed" />
            </div>
          </div>
        </Card>

        {/* API Config */}
        <Card>
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-400" /> API Configuration
          </h2>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Backend API URL</label>
            <input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors" />
            <p className="text-xs text-slate-500 mt-1.5">Set via NEXT_PUBLIC_API_URL environment variable in production.</p>
          </div>
        </Card>

        {/* Notifications */}
        <Card>
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-indigo-400" /> Notifications
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white">Analysis completion alerts</p>
              <p className="text-xs text-slate-500">Receive notifications when AI analysis finishes</p>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`relative w-11 h-6 rounded-full transition-colors ${notifications ? 'bg-indigo-600' : 'bg-slate-700'}`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </Card>

        <button onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-colors">
          {saved ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
