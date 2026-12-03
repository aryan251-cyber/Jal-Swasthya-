'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { FlaskConical } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { DEFAULT_VILLAGES } from '@/lib/villages';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

export default function WaterTestingPage() {
  const { t, addToast } = useApp();
  const [tests, setTests] = useState([]);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [latestResult, setLatestResult] = useState(null);

  const [form, setForm] = useState({
    source_id: 'WS-RMP-01',
    village: DEFAULT_VILLAGES[0],
    test_date: new Date().toISOString().split('T')[0],
    ph: '',
    turbidity: '',
    tds: '',
    residual_chlorine: '',
    bacterial_result: 'Negative',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const [tRes, sRes] = await Promise.all([
          supabase.from('water_tests').select('*').order('test_date', { ascending: false }),
          supabase.from('water_sources').select('source_code, village'),
        ]);
        setTests(tRes.data || []);
        setSources(sRes.data || []);
      } else {
        setTests(DEMO_DATA.water_tests);
        setSources(DEMO_DATA.water_sources);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSourceChange = (code) => {
    const match = sources.find((s) => s.source_code === code);
    setForm((prev) => ({
      ...prev,
      source_id: code,
      village: match ? match.village : prev.village,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.source_id.trim() || !form.village.trim()) {
      addToast('Source ID and Village are required', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/water/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          save: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setLatestResult(data.analysis);

      if (data.record) {
        setTests((prev) => [data.record, ...prev]);
      } else {
        setTests((prev) => [
          {
            id: `local-${Date.now()}`,
            ...form,
            classification: data.analysis.classification,
            reasons: data.analysis.reasons,
          },
          ...prev,
        ]);
      }

      addToast(`Classified as ${data.analysis.classification}`);
    } catch (err) {
      addToast(err.message || 'Could not save water test', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t.waterTesting.title} subtitle={t.waterTesting.subtitle} />

      <GlassCard>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.waterTesting.sourceId} *
            </label>
            <input
              type="text"
              list="water-source-ids"
              required
              value={form.source_id}
              onChange={(e) => handleSourceChange(e.target.value)}
              placeholder="e.g. WS-RMP-01"
              className="input-field"
            />
            <datalist id="water-source-ids">
              {sources.map((s) => (
                <option key={s.source_code} value={s.source_code}>
                  {s.village}
                </option>
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.village} *
            </label>
            <input
              type="text"
              list="test-villages"
              required
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="input-field"
            />
            <datalist id="test-villages">
              {DEFAULT_VILLAGES.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.date}
            </label>
            <input
              type="date"
              value={form.test_date}
              onChange={(e) => setForm({ ...form, test_date: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.waterTesting.bacterial}
            </label>
            <select
              value={form.bacterial_result}
              onChange={(e) => setForm({ ...form, bacterial_result: e.target.value })}
              className="input-field"
            >
              <option value="Negative">Negative</option>
              <option value="Positive">Positive</option>
              <option value="Not tested">Not tested</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.waterTesting.ph}
            </label>
            <input
              type="number"
              step="0.1"
              value={form.ph}
              onChange={(e) => setForm({ ...form, ph: e.target.value })}
              placeholder="e.g. 7.2 (leave blank if missing)"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.waterTesting.turbidity}
            </label>
            <input
              type="number"
              step="0.1"
              value={form.turbidity}
              onChange={(e) => setForm({ ...form, turbidity: e.target.value })}
              placeholder="e.g. 0.8"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.waterTesting.tds}
            </label>
            <input
              type="number"
              step="1"
              value={form.tds}
              onChange={(e) => setForm({ ...form, tds: e.target.value })}
              placeholder="e.g. 340"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.waterTesting.chlorine}
            </label>
            <input
              type="number"
              step="0.01"
              value={form.residual_chlorine}
              onChange={(e) => setForm({ ...form, residual_chlorine: e.target.value })}
              placeholder="e.g. 0.30"
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <FlaskConical className="h-4 w-4" />
              <span>{saving ? t.common.saving : t.waterTesting.analyzeSave}</span>
            </button>
          </div>
        </form>

        {latestResult && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                BIS / WHO Screening Classification
              </span>
              <RiskBadge status={latestResult.classification} />
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
              {(latestResult.reasons || []).map((reason, idx) => (
                <li key={idx}>{reason}</li>
              ))}
            </ul>
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          {t.waterTesting.recentTests}
        </h2>
        {loading ? (
          <SkeletonRows rows={4} />
        ) : tests.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-3">Source</th>
                  <th className="px-3 py-3">{t.common.village}</th>
                  <th className="px-3 py-3">pH / NTU / TDS / Cl₂</th>
                  <th className="px-3 py-3">Bacteria</th>
                  <th className="pl-3 py-3">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {tests.map((test) => (
                  <tr key={test.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {test.source_id}
                      <div className="font-sans font-normal text-slate-400">{test.test_date}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-700 dark:text-slate-300">{test.village}</td>
                    <td className="px-3 py-3 text-xs text-slate-600 dark:text-slate-300">
                      pH: {test.ph ?? '—'} • NTU: {test.turbidity ?? '—'} • TDS: {test.tds ?? '—'} • Cl₂:{' '}
                      {test.residual_chlorine ?? '—'}
                    </td>
                    <td className="px-3 py-3">
                      <RiskBadge status={test.bacterial_result} />
                    </td>
                    <td className="pl-3 py-3">
                      <RiskBadge status={test.classification} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
