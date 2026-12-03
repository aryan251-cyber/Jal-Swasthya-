'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  Activity,
  Droplets,
  BellRing,
  MapPin,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { useApp } from '@/components/AppProvider';
import {
  GlassCard,
  RiskBadge,
  CountUpNumber,
  SkeletonCards,
  SkeletonRows,
} from '@/components/UI';

export default function DashboardPage() {
  const { t, addToast } = useApp();
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeCases: 0,
    unsafeSources: 0,
    activeAlerts: 0,
  });
  const [chartData, setChartData] = useState([]);
  const [villageRisks, setVillageRisks] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      let patients = DEMO_DATA.patients;
      let reports = DEMO_DATA.community_reports;
      let sources = DEMO_DATA.water_sources;
      let alerts = DEMO_DATA.outbreak_alerts;

      if (isSupabaseConfigured && supabase) {
        const [pRes, rRes, sRes, aRes] = await Promise.all([
          supabase.from('patients').select('*'),
          supabase.from('community_reports').select('*'),
          supabase.from('water_sources').select('*'),
          supabase.from('outbreak_alerts').select('*'),
        ]);
        patients = pRes.data || [];
        reports = rRes.data || [];
        sources = sRes.data || [];
        alerts = aRes.data || [];
      }

      const activeCases = patients.filter((p) => p.status !== 'Recovered').length;
      const unsafeSources = sources.filter(
        (s) => s.condition === 'Unsafe' || s.restricted
      ).length;
      const activeAlerts = alerts.filter((a) => a.status !== 'RESOLVED').length;

      setStats({
        totalPatients: patients.length,
        activeCases,
        unsafeSources,
        activeAlerts,
      });

      // Build last 7 days cases-per-day series
      const dayMap = new Map();
      const today = new Date();
      for (let i = 6; i >= 0; i -= 1) {
        const d = new Date(today.getTime() - i * 86400000);
        const key = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString('en-IN', {
          month: 'short',
          day: 'numeric',
        });
        dayMap.set(key, { date: label, cases: 0 });
      }

      patients.forEach((p) => {
        const key = (p.reported_date || '').split('T')[0];
        if (dayMap.has(key)) {
          dayMap.get(key).cases += 1;
        }
      });

      reports.forEach((r) => {
        const key = (r.reported_at || '').split('T')[0];
        if (dayMap.has(key)) {
          dayMap.get(key).cases += Number(r.people_affected) || 1;
        }
      });

      setChartData(Array.from(dayMap.values()));

      // Fetch village risk scores from /api/risk
      const riskRes = await fetch('/api/risk');
      if (riskRes.ok) {
        const riskJson = await riskRes.json();
        setVillageRisks(riskJson.risks || []);
      }
    } catch {
      addToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleRunOutbreakCheck = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/outbreaks/check', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        addToast(
          data.createdCount > 0
            ? `Created ${data.createdCount} new outbreak alert(s)`
            : 'Outbreak check complete — no new alerts triggered',
          data.createdCount > 0 ? 'info' : 'success'
        );
        await loadDashboard();
      } else {
        addToast(data.error || 'Check failed', 'error');
      }
    } catch {
      addToast('Error running outbreak check', 'error');
    } finally {
      setChecking(false);
    }
  };

  const summaryCards = [
    {
      label: t.dashboard.totalPatients,
      value: stats.totalPatients,
      icon: Users,
      accent: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-400',
    },
    {
      label: t.dashboard.activeCases,
      value: stats.activeCases,
      icon: Activity,
      accent: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400',
    },
    {
      label: t.dashboard.unsafeSources,
      value: stats.unsafeSources,
      icon: Droplets,
      accent:
        stats.unsafeSources > 0
          ? 'text-red-600 bg-red-50 dark:bg-red-950/60 dark:text-red-400'
          : 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      label: t.dashboard.activeAlerts,
      value: stats.activeAlerts,
      icon: BellRing,
      accent:
        stats.activeAlerts > 0
          ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400'
          : 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Subtle Water-Wave Gradient Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-600 via-teal-700 to-sky-700 p-6 text-white shadow-md sm:p-8">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-sm">
              SIH25001 • Early Warning MVP
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {t.dashboard.heroTitle}
            </h1>
            <p className="mt-2 text-sm text-teal-50/90">
              {t.dashboard.heroDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleRunOutbreakCheck}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
              <span>{t.dashboard.runCheck}</span>
            </button>
            <Link
              href="/risk"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-700 shadow-sm transition hover:bg-teal-50"
            >
              <MapPin className="h-4 w-4" />
              <span>{t.dashboard.viewRiskMap}</span>
            </Link>
          </div>
        </div>

        {/* Subtle SVG Water Wave */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-12 w-full opacity-20"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,40 C200,95 400,0 600,50 C800,100 1000,15 1200,60 L1200,120 L0,120 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Summary Cards */}
      {loading ? (
        <SkeletonCards count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <GlassCard key={card.label} hover>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {card.label}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                      <CountUpNumber value={card.value} />
                    </p>
                  </div>
                  <div className={`rounded-xl p-2.5 ${card.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Cases Per Day Line Chart */}
      <GlassCard>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.dashboard.casesPerDay}
          </h2>
          <Link
            href="/patients"
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            <span>{t.nav.patients}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <SkeletonRows rows={4} />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.3)',
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    color: '#0f172a',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="cases"
                  stroke="#0d9488"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0d9488' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </GlassCard>

      {/* Village Risk Table */}
      <GlassCard>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.dashboard.villageRiskTable}
          </h2>
          <Link
            href="/risk"
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
          >
            <span>{t.dashboard.viewRiskMap}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <SkeletonRows rows={4} />
        ) : villageRisks.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">{t.common.noData}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-3 pr-4">{t.common.village}</th>
                  <th className="px-4 py-3">{t.common.score}</th>
                  <th className="px-4 py-3">{t.common.level}</th>
                  <th className="px-4 py-3">{t.common.cases}</th>
                  <th className="pl-4 py-3">{t.common.unsafeWater}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {villageRisks.map((v) => (
                  <tr
                    key={v.village}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                      {v.village}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {v.score} / 100
                    </td>
                    <td className="px-4 py-3">
                      <RiskBadge status={v.level} />
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {v.activeCases}
                    </td>
                    <td className="pl-4 py-3 text-slate-600 dark:text-slate-300">
                      {v.unsafeSourcesCount} / {v.totalSourcesCount}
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
