'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translations } from '@/lib/translations';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useState('en');
  const [darkMode, setDarkMode] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('jal_lang');
      if (savedLang === 'en' || savedLang === 'hi') {
        setLang(savedLang);
      }
      const savedTheme = localStorage.getItem('jal_theme');
      if (savedTheme === 'dark') {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'en' ? 'hi' : 'en';
      try {
        localStorage.setItem('jal_lang', next);
      } catch {}
      return next;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('jal_theme', next ? 'dark' : 'light');
      } catch {}
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const t = translations[lang] || translations.en;

  return (
    <AppContext.Provider
      value={{
        lang,
        toggleLang,
        darkMode,
        toggleDarkMode,
        t,
        addToast,
      }}
    >
      {children}

      {/* Toast Container */}
      <div
        aria-live="polite"
        className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 sm:bottom-5"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.type === 'error'
              ? AlertCircle
              : toast.type === 'info'
                ? Info
                : CheckCircle2;
          const colors =
            toast.type === 'error'
              ? 'border-red-200 bg-red-50/95 text-red-800 dark:border-red-900/60 dark:bg-red-950/90 dark:text-red-200'
              : toast.type === 'info'
                ? 'border-teal-200 bg-teal-50/95 text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/90 dark:text-teal-100'
                : 'border-emerald-200 bg-emerald-50/95 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/90 dark:text-emerald-200';
          return (
            <div
              key={toast.id}
              className={`flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-all ${colors}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="rounded p-0.5 opacity-70 hover:opacity-100"
                aria-label="Close notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
