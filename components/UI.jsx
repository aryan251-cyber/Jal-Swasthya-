'use client';

import React, { useEffect, useState } from 'react';

export function GlassCard({ children, className = '', hover = false }) {
  return (
    <div
      className={`glass-card p-5 sm:p-6 ${
        hover ? 'hover:-translate-y-0.5 hover:shadow-md' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/**
 * Green / Amber / Red used strictly for risk & safety status indicators.
 */
export function RiskBadge({ status }) {
  const normalized = (status || '').toString().toUpperCase();

  let classes =
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  if (
    normalized === 'LOW' ||
    normalized === 'WITHIN SCREENING LIMITS' ||
    normalized === 'GOOD' ||
    normalized === 'RECOVERED' ||
    normalized === 'COMPLETED' ||
    normalized === 'RESOLVED' ||
    normalized === 'NEGATIVE'
  ) {
    classes =
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60';
  } else if (
    normalized === 'MODERATE' ||
    normalized === 'MEDIUM' ||
    normalized === 'NEEDS ATTENTION' ||
    normalized === 'RECOVERING' ||
    normalized === 'UNDER REVIEW' ||
    normalized === 'ACTION TAKEN' ||
    normalized === 'UPCOMING' ||
    normalized === 'NOT TESTED'
  ) {
    classes =
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60';
  } else if (
    normalized === 'HIGH' ||
    normalized === 'CRITICAL' ||
    normalized === 'UNSAFE' ||
    normalized === 'POSITIVE' ||
    normalized === 'NEW' ||
    normalized === 'OVERDUE' ||
    normalized === 'ACTIVE' ||
    normalized === 'DAMAGED'
  ) {
    classes =
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/60';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${classes}`}
    >
      {status}
    </span>
  );
}

export function CountUpNumber({ value, duration = 650 }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return <span>{display}</span>;
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="glass-card animate-pulse space-y-3 p-5"
        >
          <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-8 w-16 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-3 w-32 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-12 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70"
        />
      ))}
    </div>
  );
}
