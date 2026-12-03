'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { PhoneCall, Clock, MapPin } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';
import { useApp } from '@/components/AppProvider';
import { GlassCard, PageHeader, SkeletonRows } from '@/components/UI';

const CATEGORIES = ['All', 'PHC', 'CHC', 'District Hospital', 'ASHA Worker', 'Ambulance'];

export default function EmergencyPage() {
  const { t } = useApp();
  const [contacts, setContacts] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from('emergency_contacts')
          .select('*')
          .order('category');
        setContacts(data || []);
      } else {
        setContacts(DEMO_DATA.emergency_contacts);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const filtered =
    category === 'All'
      ? contacts
      : contacts.filter((c) => c.category === category);

  return (
    <div className="space-y-6">
      <PageHeader title={t.emergency.title} subtitle={t.emergency.subtitle} />

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              category === cat
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <GlassCard>
          <SkeletonRows rows={4} />
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((contact) => (
            <GlassCard key={contact.id} hover>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="inline-block rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                    {contact.category}
                  </span>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {contact.name}
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{contact.village_or_area}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{contact.available_hours}</span>
                  </p>
                </div>

                <a
                  href={`tel:${contact.phone}`}
                  className="btn-primary shrink-0"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>{contact.phone}</span>
                </a>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
