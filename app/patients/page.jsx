'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { UserPlus, Search } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { DEFAULT_VILLAGES, SYMPTOM_OPTIONS } from '@/lib/villages';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

function generatePatientCode() {
  return `JS-${Math.floor(1000 + Math.random() * 9000)}`;
}

export default function PatientsPage() {
  const { t, addToast } = useApp();
  const [patients, setPatients] = useState([]);
  const [ashaWorkers, setAshaWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const [form, setForm] = useState({
    patient_code: generatePatientCode(),
    name: '',
    age: '',
    gender: 'Female',
    village: DEFAULT_VILLAGES[0],
    household_no: '',
    mobile: '',
    symptoms: [],
    reported_date: new Date().toISOString().split('T')[0],
    asha_worker: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const [pRes, aRes] = await Promise.all([
          supabase.from('patients').select('*').order('created_at', { ascending: false }),
          supabase.from('asha_workers').select('*').order('name'),
        ]);
        setPatients(pRes.data || []);
        const workers = aRes.data || [];
        setAshaWorkers(workers);
        if (workers.length > 0) {
          setForm((prev) => ({ ...prev, asha_worker: prev.asha_worker || workers[0].name }));
        }
      } else {
        setPatients(DEMO_DATA.patients);
        setAshaWorkers(DEMO_DATA.asha_workers);
        setForm((prev) => ({
          ...prev,
          asha_worker: prev.asha_worker || DEMO_DATA.asha_workers[0].name,
        }));
      }
    } catch {
      addToast('Failed to load patients', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
    if (!form.name.trim() || !form.age || !form.village.trim()) {
      addToast('Please fill name, age, and village', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        status: 'Active',
      };

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('patients')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setPatients((prev) => [data, ...prev]);
        // Trigger outbreak auto-check silently
        fetch('/api/outbreaks/check', { method: 'POST' }).catch(() => {});
      } else {
        setPatients((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
      }

      addToast(`Patient ${payload.name} (${payload.patient_code}) registered`);
      setForm({
        patient_code: generatePatientCode(),
        name: '',
        age: '',
        gender: 'Female',
        village: DEFAULT_VILLAGES[0],
        household_no: '',
        mobile: '',
        symptoms: [],
        reported_date: new Date().toISOString().split('T')[0],
        asha_worker: ashaWorkers[0]?.name || '',
      });
    } catch (err) {
      addToast(err.message || 'Could not save patient', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('patients')
        .update({ status: nextStatus })
        .eq('id', id);
      if (error) {
        addToast(error.message, 'error');
        return;
      }
    }
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: nextStatus } : p))
    );
    addToast(`Status updated to ${nextStatus}`);
  };

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.patient_code || '').toLowerCase().includes(q) ||
      (p.village || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader title={t.patients.title} subtitle={t.patients.subtitle} />

      {/* Registration Form Card */}
      <GlassCard>
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <UserPlus className="h-4 w-4 text-teal-600" />
          <span>{t.patients.registerHeading}</span>
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.patientId}
            </label>
            <input
              type="text"
              value={form.patient_code}
              readOnly
              className="input-field bg-slate-100/80 font-mono text-xs dark:bg-slate-800/60"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.name} *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ramesh Yadav"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.age} *
            </label>
            <input
              type="number"
              min="0"
              max="120"
              required
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="34"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.gender}
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="input-field"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.village} *
            </label>
            <input
              type="text"
              list="village-list"
              required
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="input-field"
            />
            <datalist id="village-list">
              {DEFAULT_VILLAGES.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.household}
            </label>
            <input
              type="text"
              value={form.household_no}
              onChange={(e) => setForm({ ...form, household_no: e.target.value })}
              placeholder="e.g. H-12"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.mobile}
            </label>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="10-digit mobile"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.date}
            </label>
            <input
              type="date"
              value={form.reported_date}
              onChange={(e) => setForm({ ...form, reported_date: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.ashaWorker}
            </label>
            <input
              type="text"
              list="asha-list"
              value={form.asha_worker}
              onChange={(e) => setForm({ ...form, asha_worker: e.target.value })}
              placeholder="ASHA worker name"
              className="input-field"
            />
            <datalist id="asha-list">
              {ashaWorkers.map((w) => (
                <option key={w.id} value={w.name} />
              ))}
            </datalist>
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
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? t.common.saving : t.common.save}
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Patient List & Search */}
      <GlassCard>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.patients.listHeading} ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.patients.searchPlaceholder}
              className="input-field pl-9"
            />
          </div>
        </div>

        {loading ? (
          <SkeletonRows rows={5} />
        ) : filtered.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-3">ID</th>
                  <th className="px-3 py-3">{t.patients.name}</th>
                  <th className="px-3 py-3">{t.common.village}</th>
                  <th className="px-3 py-3">{t.patients.symptoms}</th>
                  <th className="px-3 py-3">{t.common.date}</th>
                  <th className="pl-3 py-3">{t.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-3 font-mono text-xs text-slate-500">
                      {p.patient_code}
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-slate-900 dark:text-white">{p.name}</div>
                      <div className="text-xs text-slate-500">
                        {p.age}y • {p.gender} {p.household_no ? `• ${p.household_no}` : ''}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-700 dark:text-slate-300">
                      <div>{p.village}</div>
                      {p.asha_worker && (
                        <div className="text-xs text-slate-400">ASHA: {p.asha_worker}</div>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(p.symptoms || []).map((s) => (
                          <span
                            key={s}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-500">{p.reported_date}</td>
                    <td className="pl-3 py-3">
                      <div className="flex items-center gap-2">
                        <RiskBadge status={p.status} />
                        <select
                          value={p.status}
                          onChange={(e) => handleStatusChange(p.id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-transparent px-1.5 py-1 text-xs dark:border-slate-700"
                          aria-label="Update patient status"
                        >
                          <option value="Active">Active</option>
                          <option value="Recovering">Recovering</option>
                          <option value="Recovered">Recovered</option>
                        </select>
                      </div>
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
