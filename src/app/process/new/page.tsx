'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Sparkles, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Spinner } from '@/components/ui/Spinner';
import type { ProcessContextType } from '@/types';
import { CONTEXT_LABELS } from '@/types';

const contextOptions = Object.entries(CONTEXT_LABELS).map(([value, label]) => ({ value, label }));

export default function NewProcessPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title:              '',
    contextType:        'other' as ProcessContextType,
    contextDescription: '',
    company:            '',
    department:         '',
    processOwner:       '',
    reviewer:           '',
    rawInput:           '',
  });

  function set(field: keyof typeof form, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Process title is required'); return; }
    if (!form.rawInput.trim() || form.rawInput.trim().length < 30) {
      toast.error('Please provide a more detailed process description (at least 30 characters)');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create process note');

      toast.success('Process note created — analysing with AI...');
      router.push(`/process/${data.id}?analyze=1`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unexpected error');
      setLoading(false);
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-audit-muted hover:text-navy-700 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-navy-700">New Process Note</h1>
        <p className="text-sm text-audit-muted mt-1">
          Provide the raw process description and context. AI will analyse gaps and guide you through refinement.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Identification */}
        <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
          <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-4 border-b border-audit-border pb-2">
            Document Identification
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Process Title <span className="text-red-500">*</span></label>
              <input
                value={form.title}
                onChange={e => set('title', e.target.value)}
                placeholder="e.g. Warranty Claims Processing — Returns & Replacements"
                className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Process Type <span className="text-red-500">*</span></label>
              <select
                value={form.contextType}
                onChange={e => set('contextType', e.target.value as ProcessContextType)}
                className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 bg-white"
              >
                {contextOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Company / Entity</label>
              <input
                value={form.company}
                onChange={e => set('company', e.target.value)}
                placeholder="e.g. Acme India Pvt. Ltd."
                className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Department / Function</label>
              <input
                value={form.department}
                onChange={e => set('department', e.target.value)}
                placeholder="e.g. Supply Chain / Operations"
                className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Process Owner (Role)</label>
              <input
                value={form.processOwner}
                onChange={e => set('processOwner', e.target.value)}
                placeholder="e.g. Head of Customer Service"
                className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-700 mb-1.5">Reviewer (Role)</label>
              <input
                value={form.reviewer}
                onChange={e => set('reviewer', e.target.value)}
                placeholder="e.g. Internal Audit Manager"
                className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Context */}
        <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
          <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-4 border-b border-audit-border pb-2">
            High-Level Context
          </h2>
          <label className="block text-xs font-semibold text-navy-700 mb-1.5">
            Context Description
            <span className="font-normal text-audit-muted ml-1">(What is the business purpose? What triggers this process?)</span>
          </label>
          <textarea
            value={form.contextDescription}
            onChange={e => set('contextDescription', e.target.value)}
            rows={3}
            placeholder="e.g. This process governs the end-to-end handling of customer warranty claims, from initial claim registration through assessment, approval, and fulfilment. It is triggered when a customer raises a warranty claim within the 12-month warranty period..."
            className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none"
          />
        </div>

        {/* Section 3: Raw Process */}
        <div className="bg-white rounded-xl border border-audit-border p-6 shadow-card">
          <h2 className="text-xs font-bold uppercase tracking-widest text-navy-700 mb-2 border-b border-audit-border pb-2">
            Raw Process Description <span className="text-red-500">*</span>
          </h2>
          <p className="text-xs text-audit-muted mb-4">
            Describe the process in your own words — sentences, bullet points, or notes. Do not worry about completeness or format.
            AI will identify gaps and ask targeted questions. You can add more detail later.
          </p>
          <textarea
            value={form.rawInput}
            onChange={e => set('rawInput', e.target.value)}
            rows={12}
            placeholder={`Example:\nCustomer calls or emails to raise a warranty claim. Service desk checks if product is within warranty period. If yes, a claim ticket is created in SAP. The claim is assigned to a service engineer who inspects the product. If fault is confirmed, replacement/repair is approved. Accounts process a credit note. Customer is notified. Sometimes there's a delay because the engineer's report takes time...`}
            className="w-full px-3 py-2.5 text-sm border border-audit-border rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none font-mono leading-relaxed"
            required
          />
          <p className="text-xs text-audit-muted mt-2">{form.rawInput.length} characters</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-audit-muted hover:text-navy-700 px-4 py-2.5 rounded-lg border border-audit-border hover:bg-white transition-colors">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-navy-700 hover:bg-navy-600 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          >
            {loading ? (
              <><Spinner size="sm" /> Saving...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Create &amp; Analyse with AI <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
