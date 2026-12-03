'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { RefreshCw, ArrowRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

const WORKFLOW_STEPS = ['NEW', 'UNDER REVIEW', 'ACTION TAKEN', 'RESOLVED'];

export default function AlertsPage() {
  const { t, addToast } = useApp();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from('outbreak_alerts')
          .select('*')
          .order('created_at', { ascending: false });
        setAlerts(data || []);
      } else {
        setAlerts(DEMO_DATA.outbreak_alerts);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleRunCheck = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/outbreaks/check', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Check failed');
      if (data.alerts) {
        setAlerts(data.alerts);
      }
      addToast(
        data.createdCount > 0
          ? `${data.createdCount} new alert(s) generated`
          : 'Auto-check complete — all triggers up to date'
      );
    } catch (err) {
      addToast(err.message || 'Auto-check failed', 'error');
    } finally {
      setChecking(false);
    }
  };

  const moveStatus = async (alert, nextStatus) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('outbreak_alerts')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', alert.id);
      if (error) {
        addToast(error.message, 'error');
        return;
      }
    }
    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, status: nextStatus } : a))
    );
    addToast(`${alert.village} alert moved to ${nextStatus}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.alerts.title}
        subtitle={t.alerts.subtitle}
        action={
          <button onClick={handleRunCheck} disabled={checking} className="btn-primary">
            <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{t.alerts.runAutoCheck}</span>
          </button>
        }
      />

      {loading ? (
        <GlassCard>
          <SkeletonRows rows={4} />
        </GlassCard>
      ) : alerts.length === 0 ? (
        <GlassCard>
          <p className="py-8 text-center text-sm text-slate-500">{t.common.noData}</p>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const currentIndex = WORKFLOW_STEPS.indexOf(alert.status);
            const nextStatus =
              currentIndex >= 0 && currentIndex < WORKFLOW_STEPS.length - 1
                ? WORKFLOW_STEPS[currentIndex + 1]
                : null;

            return (
              <GlassCard key={alert.id} hover>
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {alert.village}
                      </h3>
                      <RiskBadge status={alert.severity} />
                      <RiskBadge status={alert.status} />
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {alert.trigger_reason}
                    </p>
                    <p className="text-xs text-slate-400">
                      Cases counted: {alert.case_count ?? 0} •{' '}
                      {new Date(alert.created_at || Date.now()).toLocaleDateString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {WORKFLOW_STEPS.map((step) => {
                      const active = alert.status === step;
                      return (
                        <button
                          key={step}
                          onClick={() => moveStatus(alert, step)}
                          disabled={active}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-teal-600 bg-teal-600 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {step}
                        </button>
                      );
                    })}

                    {nextStatus && (
                      <button
                        onClick={() => moveStatus(alert, nextStatus)}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        <span>Next</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
