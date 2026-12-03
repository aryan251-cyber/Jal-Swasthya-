'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck, UserCheck, Check } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { DEFAULT_VILLAGES } from '@/lib/villages';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

export default function FollowupsPage() {
  const { t, addToast } = useApp();
  const [followups, setFollowups] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [tab, setTab] = useState('Upcoming');
  const [loading, setLoading] = useState(true);
  const [savingFollowup, setSavingFollowup] = useState(false);
  const [savingWorker, setSavingWorker] = useState(false);

  const [followupForm, setFollowupForm] = useState({
    patient_name: '',
    village: DEFAULT_VILLAGES[0],
    asha_worker: '',
    next_followup_date: new Date().toISOString().split('T')[0],
    notes: '',
    status: 'Upcoming',
  });

  const [workerForm, setWorkerForm] = useState({
    name: '',
    contact: '',
    assigned_villages: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const [fRes, wRes] = await Promise.all([
          supabase.from('followups').select('*').order('next_followup_date', { ascending: true }),
          supabase.from('asha_workers').select('*').order('created_at', { ascending: false }),
        ]);
        setFollowups(fRes.data || []);
        const wList = wRes.data || [];
        setWorkers(wList);
        if (wList.length > 0) {
          setFollowupForm((prev) => ({
            ...prev,
            asha_worker: prev.asha_worker || wList[0].name,
          }));
        }
      } else {
        setFollowups(DEMO_DATA.followups);
        setWorkers(DEMO_DATA.asha_workers);
        setFollowupForm((prev) => ({
          ...prev,
          asha_worker: prev.asha_worker || DEMO_DATA.asha_workers[0].name,
        }));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddFollowup = async (e) => {
    e.preventDefault();
    if (!followupForm.patient_name.trim() || !followupForm.asha_worker.trim()) {
      addToast('Patient name and ASHA worker are required', 'error');
      return;
    }
    setSavingFollowup(true);
    try {
      const payload = {
        ...followupForm,
        patient_name: followupForm.patient_name.trim(),
        village: followupForm.village.trim(),
        asha_worker: followupForm.asha_worker.trim(),
      };
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('followups')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setFollowups((prev) => [data, ...prev]);
      } else {
        setFollowups((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
      }
      addToast('Follow-up scheduled');
      setFollowupForm((prev) => ({
        ...prev,
        patient_name: '',
        notes: '',
        status: 'Upcoming',
      }));
    } catch (err) {
      addToast(err.message || 'Could not add follow-up', 'error');
    } finally {
      setSavingFollowup(false);
    }
  };

  const handleCompleteFollowup = async (id) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('followups')
        .update({ status: 'Completed' })
        .eq('id', id);
      if (error) {
        addToast(error.message, 'error');
        return;
      }
    }
    setFollowups((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: 'Completed' } : f))
    );
    addToast('Follow-up marked Completed');
  };

  const handleAddWorker = async (e) => {
    e.preventDefault();
    if (!workerForm.name.trim() || !workerForm.contact.trim()) {
      addToast('Worker name and contact are required', 'error');
      return;
    }
    setSavingWorker(true);
    try {
      const villagesArr = workerForm.assigned_villages
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);

      const payload = {
        name: workerForm.name.trim(),
        contact: workerForm.contact.trim(),
        assigned_villages: villagesArr,
      };

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('asha_workers')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setWorkers((prev) => [data, ...prev]);
      } else {
        setWorkers((prev) => [{ id: `local-${Date.now()}`, ...payload }, ...prev]);
      }
      addToast(`ASHA worker ${payload.name} added`);
      setWorkerForm({ name: '', contact: '', assigned_villages: '' });
    } catch (err) {
      addToast(err.message || 'Could not add ASHA worker', 'error');
    } finally {
      setSavingWorker(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const getComputedStatus = (f) => {
    if (f.status === 'Completed') return 'Completed';
    if (f.next_followup_date < todayStr) return 'Overdue';
    return 'Upcoming';
  };

  const filteredFollowups = followups.filter((f) => getComputedStatus(f) === tab);

  return (
    <div className="space-y-6">
      <PageHeader title={t.followups.title} subtitle={t.followups.subtitle} />

      {/* Schedule Follow-up Form */}
      <GlassCard>
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <CalendarCheck className="h-4 w-4 text-teal-600" />
          <span>Schedule Patient Follow-up</span>
        </h2>

        <form onSubmit={handleAddFollowup} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.name} *
            </label>
            <input
              type="text"
              required
              value={followupForm.patient_name}
              onChange={(e) =>
                setFollowupForm({ ...followupForm, patient_name: e.target.value })
              }
              placeholder="Patient name"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.village}
            </label>
            <input
              type="text"
              list="followup-villages"
              value={followupForm.village}
              onChange={(e) =>
                setFollowupForm({ ...followupForm, village: e.target.value })
              }
              className="input-field"
            />
            <datalist id="followup-villages">
              {DEFAULT_VILLAGES.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.patients.ashaWorker} *
            </label>
            <input
              type="text"
              list="followup-workers"
              required
              value={followupForm.asha_worker}
              onChange={(e) =>
                setFollowupForm({ ...followupForm, asha_worker: e.target.value })
              }
              className="input-field"
            />
            <datalist id="followup-workers">
              {workers.map((w) => (
                <option key={w.id} value={w.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Next Follow-up Date *
            </label>
            <input
              type="date"
              required
              value={followupForm.next_followup_date}
              onChange={(e) =>
                setFollowupForm({ ...followupForm, next_followup_date: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.common.notes}
            </label>
            <input
              type="text"
              value={followupForm.notes}
              onChange={(e) => setFollowupForm({ ...followupForm, notes: e.target.value })}
              placeholder="e.g. Check ORS hydration and fever"
              className="input-field"
            />
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={savingFollowup} className="btn-primary">
              {savingFollowup ? t.common.saving : t.common.save}
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Follow-up Tabs & List */}
      <GlassCard>
        <div className="mb-4 flex flex-wrap gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-800">
          {[
            { key: 'Upcoming', label: t.followups.upcoming },
            { key: 'Overdue', label: t.followups.overdue },
            { key: 'Completed', label: t.followups.completed },
          ].map((item) => {
            const count = followups.filter((f) => getComputedStatus(f) === item.key).length;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {item.label} ({count})
              </button>
            );
          })}
        </div>

        {loading ? (
          <SkeletonRows rows={3} />
        ) : filteredFollowups.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="space-y-3">
            {filteredFollowups.map((f) => {
              const status = getComputedStatus(f);
              return (
                <div
                  key={f.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center dark:border-slate-800"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {f.patient_name}
                      </span>
                      <span className="text-xs text-slate-500">({f.village})</span>
                      <RiskBadge status={status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Date: {f.next_followup_date} • ASHA: {f.asha_worker}
                    </p>
                    {f.notes && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{f.notes}</p>
                    )}
                  </div>

                  {status !== 'Completed' && (
                    <button
                      onClick={() => handleCompleteFollowup(f.id)}
                      className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Mark Completed</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* ASHA Workers Form & List */}
      <GlassCard>
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <UserCheck className="h-4 w-4 text-teal-600" />
          <span>ASHA Workers Directory</span>
        </h2>

        <form onSubmit={handleAddWorker} className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <input
            type="text"
            required
            value={workerForm.name}
            onChange={(e) => setWorkerForm({ ...workerForm, name: e.target.value })}
            placeholder="Worker Name *"
            className="input-field"
          />
          <input
            type="tel"
            required
            value={workerForm.contact}
            onChange={(e) => setWorkerForm({ ...workerForm, contact: e.target.value })}
            placeholder="Contact Number *"
            className="input-field"
          />
          <input
            type="text"
            value={workerForm.assigned_villages}
            onChange={(e) =>
              setWorkerForm({ ...workerForm, assigned_villages: e.target.value })
            }
            placeholder="Villages (comma separated)"
            className="input-field"
          />
          <div className="md:col-span-3">
            <button type="submit" disabled={savingWorker} className="btn-primary">
              {savingWorker ? t.common.saving : 'Add ASHA Worker'}
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {workers.map((w) => (
            <div
              key={w.id}
              className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"
            >
              <div className="font-semibold text-slate-900 dark:text-white">{w.name}</div>
              <a
                href={`tel:${w.contact}`}
                className="mt-1 inline-block text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
              >
                {w.contact}
              </a>
              <div className="mt-2 flex flex-wrap gap-1">
                {(w.assigned_villages || []).map((v) => (
                  <span
                    key={v}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
