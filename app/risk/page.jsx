'use client';

import React, { useEffect, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { RefreshCw } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, RiskBadge, SkeletonRows } from '@/components/UI';

const VillageRiskMap = dynamic(() => import('@/components/VillageRiskMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500 dark:bg-slate-800">
      Loading map...
    </div>
  ),
});

export default function RiskPage() {
  const { t, addToast } = useApp();
  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRisk = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/risk');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load risk data');
      setRisks(data.risks || []);
    } catch (err) {
      addToast(err.message || 'Could not compute village risk', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadRisk();
  }, [loadRisk]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.risk.title}
        subtitle={t.risk.subtitle}
        action={
          <button onClick={loadRisk} className="btn-secondary">
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        }
      />

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-400">Risk Levels:</span>
        <RiskBadge status="Low (0-29)" />
        <RiskBadge status="Moderate (30-59)" />
        <RiskBadge status="High (60-79)" />
        <RiskBadge status="Critical (80-100)" />
      </div>

      {/* Map Card */}
      <GlassCard>
        <VillageRiskMap villages={risks} />
      </GlassCard>

      {/* Score Breakdown Table */}
      <GlassCard>
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
          Village Score Breakdown
        </h2>
        {loading ? (
          <SkeletonRows rows={4} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-3">{t.common.village}</th>
                  <th className="px-3 py-3">{t.common.score}</th>
                  <th className="px-3 py-3">{t.common.level}</th>
                  <th className="px-3 py-3">Cases (40%)</th>
                  <th className="px-3 py-3">Unsafe Water (35%)</th>
                  <th className="pl-3 py-3">Contamination (25%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {risks.map((r) => (
                  <tr key={r.village}>
                    <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-white">
                      {r.village}
                    </td>
                    <td className="px-3 py-3 font-bold text-slate-800 dark:text-slate-200">
                      {r.score}
                    </td>
                    <td className="px-3 py-3">
                      <RiskBadge status={r.level} />
                    </td>
                    <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                      {r.breakdown?.cases ?? 0}%
                    </td>
                    <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                      {r.breakdown?.unsafeWater ?? 0}%
                    </td>
                    <td className="pl-3 py-3 text-slate-600 dark:text-slate-300">
                      {r.breakdown?.contamination ?? 0}%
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
