'use client';
import { useEffect, useState } from 'react';
import { Settings, Save, Key, User, Building2, Cpu } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import toast from 'react-hot-toast';
import { MODEL_PRICING } from '@/lib/cost';

const models = Object.entries(MODEL_PRICING).map(([id, p]) => ({
  id, label: p.label,
  cost: `$${p.inputCostPer1M}/1M in · $${p.outputCostPer1M}/1M out`,
}));

export default function SettingsPage() {
  const [form, setForm]     = useState({ anthropicApiKey: '', userName: '', companyName: '', defaultModel: 'claude-sonnet-4-6' });
  const [hasKey, setHasKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(d => {
      setForm({ anthropicApiKey: '', userName: d.userName || '', companyName: d.companyName || '', defaultModel: d.defaultModel || 'claude-sonnet-4-6' });
      setHasKey(d.hasApiKey);
      setLoading(false);
    });
  }, []);

  function set(field: keyof typeof form, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Settings saved');
      if (form.anthropicApiKey) { setHasKey(true); setForm(p => ({ ...p, anthropicApiKey: '' })); }
    } catch (e) {
      toast.error(String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy-700 flex items-center gap-2">
          <Settings className="w-6 h-6" /> Settings
        </h1>
        <p className="text-sm text-audit-muted mt-1">Configure API credentials, user profile, and model preferences</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" className="text-navy-700" /></div>
      ) : (
        <form onSubmit={save} className="space-y-6">
          {/* API Key */}
          <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-4 flex items-center gap-2">
              <Key className="w-4 h-4" /> Anthropic API Key
            </h2>
            {hasKey && (
              <div className="mb-3 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">
                ✓ API key is configured. Enter a new key below to replace it.
              </div>
            )}
            <input
              type="password"
              value={form.anthropicApiKey}
              onChange={e => set('anthropicApiKey', e.target.value)}
              placeholder={hasKey ? '••••••••  (leave blank to keep existing)' : 'sk-ant-xxxxxxxxxxxxxxxxxxxxx'}
              className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 font-mono"
            />
            <p className="text-xs text-audit-muted mt-2">
              Key is stored locally in the SQLite database and never sent to any third-party.
              Required for all AI features. Get your key at <span className="font-medium text-navy-700">console.anthropic.com</span>.
            </p>
          </div>

          {/* Profile */}
          <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-4 flex items-center gap-2">
              <User className="w-4 h-4" /> User Profile
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy-700 mb-1.5">Your Name</label>
                <input
                  value={form.userName}
                  onChange={e => set('userName', e.target.value)}
                  placeholder="e.g. Kishan Gamini"
                  className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
                />
                <p className="text-xs text-audit-muted mt-1">Used in version history and document metadata</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-700 mb-1.5 flex items-center gap-1">
                  <Building2 className="w-3 h-3" /> Default Company
                </label>
                <input
                  value={form.companyName}
                  onChange={e => set('companyName', e.target.value)}
                  placeholder="e.g. Acme India Pvt. Ltd."
                  className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
                />
                <p className="text-xs text-audit-muted mt-1">Pre-filled in new process notes</p>
              </div>
            </div>
          </div>

          {/* Model Selection */}
          <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
            <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-4 flex items-center gap-2">
              <Cpu className="w-4 h-4" /> AI Model
            </h2>
            <div className="space-y-2">
              {models.map(m => (
                <label key={m.id} className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  form.defaultModel === m.id ? 'border-navy-400 bg-navy-50' : 'border-audit-border hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name="model"
                    value={m.id}
                    checked={form.defaultModel === m.id}
                    onChange={() => set('defaultModel', m.id)}
                    className="mt-0.5"
                  />
                  <div>
                    <p className="text-sm font-semibold text-navy-700">{m.label}</p>
                    <p className="text-xs text-audit-muted font-mono">{m.id}</p>
                    <p className="text-xs text-audit-muted">{m.cost}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-navy-700 hover:bg-navy-600 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              {saving ? <Spinner size="sm" /> : <Save className="w-4 h-4" />}
              Save Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
