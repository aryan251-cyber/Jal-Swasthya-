'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Megaphone } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { DEFAULT_VILLAGES, SYMPTOM_OPTIONS } from '@/lib/villages';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, SkeletonRows } from '@/components/UI';

const WATER_SOURCE_TYPES = ['well', 'hand pump', 'river', 'tap', 'other'];

export default function ReportsPage() {
  const { t, addToast } = useApp();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    village: DEFAULT_VILLAGES[0],
    symptoms: [],
    people_affected: 1,
    water_source: 'hand pump',
    notes: '',
  });

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from('community_reports')
          .select('*')
          .order('reported_at', { ascending: false });
        setReports(data || []);
      } else {
        setReports(DEMO_DATA.community_reports);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const toggleSymptom = (sym) => {
    setForm((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(sym)
        ? prev.symptoms.filter((s) => s !== sym)
        : [...prev.symptoms, sym],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.village.trim()) {
      addToast('Village is required', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        village: form.village.trim(),
        symptoms: form.symptoms,
        people_affected: Math.max(1, Number(form.people_affected) || 1),
        water_source: form.water_source,
        notes: form.notes.trim(),
      };

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('community_reports')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setReports((prev) => [data, ...prev]);
        fetch('/api/outbreaks/check', { method: 'POST' }).catch(() => {});
      } else {
        setReports((prev) => [
          { id: `local-${Date.now()}`, ...payload, reported_at: new Date().toISOString() },
          ...prev,
        ]);
      }

      addToast('Community report submitted');
      setForm({
        village: DEFAULT_VILLAGES[0],
        symptoms: [],
        people_affected: 1,
        water_source: 'hand pump',
        notes: '',
      });
    } catch (err) {
      addToast(err.message || 'Could not submit report', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t.reports.title} subtitle={t.reports.subtitle} />

      <GlassCard>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.village} *
            </label>
            <input
              type="text"
              list="report-villages"
              required
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="input-field"
            />
            <datalist id="report-villages">
              {DEFAULT_VILLAGES.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.reports.peopleAffected} *
            </label>
            <input
              type="number"
              min="1"
              required
              value={form.people_affected}
              onChange={(e) => setForm({ ...form, people_affected: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.reports.waterSource}
            </label>
            <select
              value={form.water_source}
              onChange={(e) => setForm({ ...form, water_source: e.target.value })}
              className="input-field"
            >
              {WATER_SOURCE_TYPES.map((ws) => (
                <option key={ws} value={ws} className="capitalize">
                  {ws.charAt(0).toUpperCase() + ws.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.symptoms}
            </label>
            <div className="flex flex-wrap gap-2">
              {SYMPTOM_OPTIONS.map((sym) => {
                const checked = form.symptoms.includes(sym);
                return (
                  <button
                    type="button"
                    key={sym}
                    onClick={() => toggleSymptom(sym)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      checked
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.notes}
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any observations about water odor, color, or locality..."
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={saving} className="btn-primary">
              <Megaphone className="h-4 w-4" />
              <span>{saving ? t.common.saving : t.reports.submitReport}</span>
            </button>
          </div>
        </form>
      </GlassCard>

      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          {t.reports.recentReports}
        </h2>
        {loading ? (
          <SkeletonRows rows={3} />
        ) : reports.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {r.village}{' '}
                    <span className="text-xs font-normal text-teal-600 dark:text-teal-400">
                      • Source: {r.water_source}
                    </span>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {r.people_affected} affected
                  </span>
                </div>
                {r.symptoms?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.symptoms.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                {r.notes && (
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{r.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
