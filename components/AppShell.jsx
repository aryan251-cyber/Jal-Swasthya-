'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Megaphone,
  FlaskConical,
  Droplets,
  BellRing,
  MapPin,
  CalendarCheck,
  BookOpen,
  PhoneCall,
  Menu,
  X,
  Sun,
  Moon,
  Languages,
  Waves,
  Database,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { isSupabaseConfigured } from '@/lib/supabase';

export function AppShell({ children }) {
  const pathname = usePathname();
  const { lang, toggleLang, darkMode, toggleDarkMode, t } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { href: '/', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/patients', label: t.nav.patients, icon: Users },
    { href: '/symptoms', label: t.nav.symptoms, icon: Stethoscope },
    { href: '/reports', label: t.nav.reports, icon: Megaphone },
    { href: '/water-testing', label: t.nav.waterTesting, icon: FlaskConical },
    { href: '/water-sources', label: t.nav.waterSources, icon: Droplets },
    { href: '/alerts', label: t.nav.alerts, icon: BellRing },
    { href: '/risk', label: t.nav.risk, icon: MapPin },
    { href: '/followups', label: t.nav.followups, icon: CalendarCheck },
    { href: '/awareness', label: t.nav.awareness, icon: BookOpen },
    { href: '/emergency', label: t.nav.emergency, icon: PhoneCall },
  ];

  const bottomNavItems = [
    navItems[0], // Dashboard
    navItems[1], // Patients
    navItems[4], // Water Testing
    navItems[6], // Alerts
    navItems[7], // Risk Map
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-sky-50/40 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      {/* Top Navbar */}
      <header className="glass-nav sticky top-0 z-40 border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-sky-600 text-white shadow-sm">
                <Waves className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-base font-bold leading-tight text-slate-900 dark:text-white">
                  {t.appName}
                </span>
                <span className="hidden text-[11px] font-medium text-teal-700 dark:text-teal-400 sm:block">
                  {t.appSubtitle}
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-teal-700"
              title="Switch Language"
            >
              <Languages className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              <span>{lang === 'en' ? 'हिंदी' : 'English'}</span>
            </button>

            <button
              onClick={toggleDarkMode}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-200/70 px-3 py-6 dark:border-slate-800/70 lg:block">
          <nav className="sticky top-22 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white/90 hover:text-teal-700 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-teal-300'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white p-4 shadow-xl dark:bg-slate-900">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Waves className="h-5 w-5 text-teal-600" />
                  <span className="font-bold text-slate-900 dark:text-white">
                    {t.appName}
                  </span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                        active
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-10">
          {!isSupabaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-xs text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/50 dark:text-teal-200">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
              <span>{t.demoBanner}</span>
            </div>
          )}
          <div className="page-enter">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="glass-nav fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t py-1.5 lg:hidden">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium ${
                active
                  ? 'text-teal-600 dark:text-teal-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="max-w-[64px] truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
