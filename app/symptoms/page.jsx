'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Stethoscope } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { DEFAULT_VILLAGES } from '@/lib/villages';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

function evaluateSymptoms({ fever, diarrhea, vomiting, abdominal_pain, dehydration }) {
  const count = [fever, diarrhea, vomiting, abdominal_pain, dehydration].filter(Boolean).length;

  // Priority rules:
  // High: Dehydration present OR (Diarrhea + Vomiting) OR 4+ symptoms
  if (dehydration || (diarrhea && vomiting) || count >= 4) {
    return {
      risk_level: 'High',
      recommendation:
        'High priority: Start ORS immediately and visit nearest PHC / CHC or contact ASHA worker.',
    };
  }

  // Medium: Diarrhea or Vomiting or 2-3 symptoms
  if (diarrhea || vomiting || count >= 2) {
    return {
      risk_level: 'Medium',
      recommendation:
        'Moderate risk: Give boiled/chlorinated water, ORS solution, and monitor closely for 24 hours.',
    };
  }

  // Low: 0-1 mild symptom
  return {
    risk_level: 'Low',
    recommendation:
      'Low risk: Rest, drink safe boiled water, and maintain hand hygiene. Re-check if symptoms worsen.',
  };
}

export default function SymptomsPage() {
  const { t, addToast } = useApp();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    patient_name: '',
    village: DEFAULT_VILLAGES[0],
    fever: false,
    diarrhea: false,
    vomiting: false,
    abdominal_pain: false,
    dehydration: false,
  });

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from('symptoms')
          .select('*')
          .order('checked_at', { ascending: false })
          .limit(20);
        setHistory(data || []);
      } else {
        setHistory(DEMO_DATA.symptoms);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleCheckAndSave = async (e) => {
    e.preventDefault();
    const anyChecked =
      form.fever || form.diarrhea || form.vomiting || form.abdominal_pain || form.dehydration;
    if (!anyChecked) {
      addToast('Select at least one symptom to evaluate', 'error');
      return;
    }

    const evaluation = evaluateSymptoms(form);
    setResult(evaluation);
    setSaving(true);

    try {
      const payload = {
        patient_name: form.patient_name.trim() || 'Anonymous',
        village: form.village.trim() || 'Unknown',
        fever: form.fever,
        diarrhea: form.diarrhea,
        vomiting: form.vomiting,
        abdominal_pain: form.abdominal_pain,
        dehydration: form.dehydration,
        risk_level: evaluation.risk_level,
        recommendation: evaluation.recommendation,
      };

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('symptoms')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setHistory((prev) => [data, ...prev]);
      } else {
        setHistory((prev) => [
          { id: `local-${Date.now()}`, ...payload, checked_at: new Date().toISOString() },
          ...prev,
        ]);
      }
      addToast(`Symptom assessment saved (${evaluation.risk_level} Risk)`);
    } catch (err) {
      addToast(err.message || 'Could not save assessment', 'error');
    } finally {
      setSaving(false);
    }
  };

  const symptomItems = [
    { key: 'fever', label: t.symptoms.fever },
    { key: 'diarrhea', label: t.symptoms.diarrhea },
    { key: 'vomiting', label: t.symptoms.vomiting },
    { key: 'abdominal_pain', label: t.symptoms.abdominalPain },
    { key: 'dehydration', label: t.symptoms.dehydration },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={t.symptoms.title} subtitle={t.symptoms.subtitle} />

      <GlassCard>
        <form onSubmit={handleCheckAndSave} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.patients.name} (Optional)
              </label>
              <input
                type="text"
                value={form.patient_name}
                onChange={(e) => setForm({ ...form, patient_name: e.target.value })}
                placeholder="Patient name or leave blank"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.common.village}
              </label>
              <input
                type="text"
                list="symptom-villages"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="input-field"
              />
              <datalist id="symptom-villages">
                {DEFAULT_VILLAGES.map((v) => (
                  <option key={v} value={v} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="space-y-2.5">
            {symptomItems.map((item) => (
              <label
                key={item.key}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                  form[item.key]
                    ? 'border-teal-500 bg-teal-50/70 dark:border-teal-700 dark:bg-teal-950/40'
                    : 'border-slate-200 bg-white/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={form[item.key]}
                  onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                  className="h-4 w-4 rounded accent-teal-600"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {item.label}
                </span>
              </label>
            ))}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <Stethoscope className="h-4 w-4" />
            <span>{saving ? t.common.saving : t.symptoms.checkRisk}</span>
          </button>
        </form>

        {result && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {t.symptoms.resultTitle}
              </span>
              <RiskBadge status={result.risk_level} />
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {result.recommendation}
            </p>
          </div>
        )}
      </GlassCard>

      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          {t.symptoms.recentChecks}
        </h2>
        {loading ? (
          <SkeletonRows rows={3} />
        ) : history.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-100 p-3.5 sm:flex-row sm:items-center dark:border-slate-800"
              >
                <div>
                  <div className="font-medium text-slate-900 dark:text-white">
                    {item.patient_name || 'Anonymous'}{' '}
                    <span className="text-xs font-normal text-slate-500">({item.village})</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{item.recommendation}</p>
                </div>
                <RiskBadge status={item.risk_level} />
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
