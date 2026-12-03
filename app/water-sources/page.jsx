'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Droplets, Plus } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { DEFAULT_VILLAGES, VILLAGE_COORDINATES } from '@/lib/villages';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

export default function WaterSourcesPage() {
  const { t, addToast } = useApp();
  const [sources, setSources] = useState([]);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    source_code: '',
    source_type: 'Hand Pump',
    village: DEFAULT_VILLAGES[0],
    condition: 'Good',
    restricted: false,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const [sRes, tRes] = await Promise.all([
          supabase.from('water_sources').select('*').order('created_at', { ascending: false }),
          supabase.from('water_tests').select('*').order('test_date', { ascending: true }),
        ]);
        setSources(sRes.data || []);
        setTests(tRes.data || []);
      } else {
        setSources(DEMO_DATA.water_sources);
        setTests(DEMO_DATA.water_tests);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddSource = async (e) => {
    e.preventDefault();
    if (!form.source_code.trim() || !form.village.trim()) {
      addToast('Source ID and village are required', 'error');
      return;
    }
    setSaving(true);
    try {
      const coords = VILLAGE_COORDINATES[form.village.trim()] || { lat: 26.85, lng: 80.95 };
      const payload = {
        source_code: form.source_code.trim().toUpperCase(),
        source_type: form.source_type,
        village: form.village.trim(),
        condition: form.condition,
        restricted: form.restricted || form.condition === 'Unsafe',
        latitude: coords.lat,
        longitude: coords.lng,
      };

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('water_sources')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setSources((prev) => [data, ...prev]);
      } else {
        setSources((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
      }
      addToast(`Water source ${payload.source_code} added`);
      setForm({
        source_code: '',
        source_type: 'Hand Pump',
        village: DEFAULT_VILLAGES[0],
        condition: 'Good',
        restricted: false,
      });
    } catch (err) {
      addToast(err.message || 'Could not add water source', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleRestricted = async (source) => {
    const nextRestricted = !source.restricted;
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('water_sources')
        .update({ restricted: nextRestricted })
        .eq('id', source.id);
      if (error) {
        addToast(error.message, 'error');
        return;
      }
    }
    setSources((prev) =>
      prev.map((s) => (s.id === source.id ? { ...s, restricted: nextRestricted } : s))
    );
    addToast(
      nextRestricted
        ? `${source.source_code} marked RESTRICTED`
        : `${source.source_code} restriction removed`
    );
  };

  // Monthly trend data from water_tests
  const monthMap = new Map();
  tests.forEach((test) => {
    const d = new Date(test.test_date || test.created_at || Date.now());
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    if (!monthMap.has(key)) {
      monthMap.set(key, {
        month: label,
        turbiditySum: 0,
        turbidityCount: 0,
        unsafeCount: 0,
      });
    }
    const entry = monthMap.get(key);
    if (test.turbidity !== null && test.turbidity !== undefined) {
      entry.turbiditySum += Number(test.turbidity);
      entry.turbidityCount += 1;
    }
    if (test.classification === 'UNSAFE') {
      entry.unsafeCount += 1;
    }
  });

  const monthlyTrendData = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, val]) => ({
      month: val.month,
      avgTurbidity: val.turbidityCount
        ? Number((val.turbiditySum / val.turbidityCount).toFixed(2))
        : 0,
      unsafeTests: val.unsafeCount,
    }));

  // Village-wise comparison
  const villageCompMap = new Map();
  tests.forEach((test) => {
    const v = test.village || 'Unknown';
    if (!villageCompMap.has(v)) {
      villageCompMap.set(v, { village: v, safe: 0, attention: 0, unsafe: 0 });
    }
    const row = villageCompMap.get(v);
    if (test.classification === 'UNSAFE') row.unsafe += 1;
    else if (test.classification === 'NEEDS ATTENTION') row.attention += 1;
    else row.safe += 1;
  });
  const villageComparisonData = Array.from(villageCompMap.values());

  return (
    <div className="space-y-6">
      <PageHeader title={t.waterSources.title} subtitle={t.waterSources.subtitle} />

      {/* Add Source Card */}
      <GlassCard>
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <Plus className="h-4 w-4 text-teal-600" />
          <span>{t.waterSources.addSource}</span>
        </h2>

        <form onSubmit={handleAddSource} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Source ID *
            </label>
            <input
              type="text"
              required
              value={form.source_code}
              onChange={(e) => setForm({ ...form, source_code: e.target.value })}
              placeholder="e.g. WS-RMP-03"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Source Type
            </label>
            <select
              value={form.source_type}
              onChange={(e) => setForm({ ...form, source_type: e.target.value })}
              className="input-field"
            >
              <option value="Hand Pump">Hand Pump</option>
              <option value="Well">Well</option>
              <option value="Tap">Tap</option>
              <option value="River">River</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.village} *
            </label>
            <input
              type="text"
              list="source-villages"
              required
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="input-field"
            />
            <datalist id="source-villages">
              {DEFAULT_VILLAGES.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Condition
            </label>
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="input-field"
            >
              <option value="Good">Good</option>
              <option value="Needs Attention">Needs Attention</option>
              <option value="Unsafe">Unsafe</option>
              <option value="Damaged">Damaged</option>
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-2">
            <input
              id="restricted-check"
              type="checkbox"
              checked={form.restricted}
              onChange={(e) => setForm({ ...form, restricted: e.target.checked })}
              className="h-4 w-4 rounded accent-teal-600"
            />
            <label
              htmlFor="restricted-check"
              className="text-sm text-slate-700 dark:text-slate-300"
            >
              Restrict public drinking use
            </label>
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Droplets className="h-4 w-4" />
              <span>{saving ? t.common.saving : t.waterSources.addSource}</span>
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Sources Table */}
      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          Registered Water Sources ({sources.length})
        </h2>
        {loading ? (
          <SkeletonRows rows={4} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-3">ID</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">{t.common.village}</th>
                  <th className="px-3 py-3">Condition</th>
                  <th className="px-3 py-3">Last Tested</th>
                  <th className="pl-3 py-3">{t.waterSources.restricted}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {sources.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {s.source_code}
                    </td>
                    <td className="px-3 py-3 text-slate-700 dark:text-slate-300">
                      {s.source_type}
                    </td>
                    <td className="px-3 py-3 text-slate-700 dark:text-slate-300">{s.village}</td>
                    <td className="px-3 py-3">
                      <RiskBadge status={s.condition} />
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-500">
                      {s.last_tested || 'Not tested'}
                    </td>
                    <td className="pl-3 py-3">
                      <button
                        onClick={() => toggleRestricted(s)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          s.restricted
                            ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-950 dark:text-red-300'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {s.restricted ? 'Yes (Tap to lift)' : 'No'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Monthly Trends Chart */}
      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          {t.waterSources.monthlyTrends}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyTrendData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="avgTurbidity"
                name="Avg Turbidity (NTU)"
                stroke="#0d9488"
                strokeWidth={2.5}
              />
              <Line
                type="monotone"
                dataKey="unsafeTests"
                name="Unsafe Tests"
                stroke="#ef4444"
                strokeWidth={2.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Village-wise Comparison Chart */}
      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          {t.waterSources.villageComparison}
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={villageComparisonData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
              <XAxis dataKey="village" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip />
              <Legend />
              <Bar dataKey="safe" name="Within Limits" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="attention" name="Needs Attention" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="unsafe" name="Unsafe" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
