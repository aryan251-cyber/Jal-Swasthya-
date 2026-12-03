import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_DATA } from '@/lib/demoData';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    if (!isSupabaseConfigured || !supabase) {
      return NextResponse.json({
        checked: true,
        demoMode: true,
        createdCount: 0,
        newAlerts: [],
        alerts: DEMO_DATA.outbreak_alerts,
      });
    }

    const now = new Date();
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

    const [patientsRes, reportsRes, testsRes, alertsRes] = await Promise.all([
      supabase.from('patients').select('id, village, reported_date, status'),
      supabase.from('community_reports').select('id, village, people_affected, reported_at'),
      supabase
        .from('water_tests')
        .select('id, source_id, village, classification, test_date')
        .eq('classification', 'UNSAFE'),
      supabase.from('outbreak_alerts').select('*').order('created_at', { ascending: false }),
    ]);

    const patients = patientsRes.data || [];
    const reports = reportsRes.data || [];
    const unsafeTests = testsRes.data || [];
    const existingAlerts = alertsRes.data || [];

    const villageCases3d = new Map();

    patients.forEach((p) => {
      if (!p.village) return;
      const d = new Date(p.reported_date || now);
      if (d >= threeDaysAgo && p.status !== 'Recovered') {
        const key = p.village.trim();
        villageCases3d.set(key, (villageCases3d.get(key) || 0) + 1);
      }
    });

    reports.forEach((r) => {
      if (!r.village) return;
      const d = new Date(r.reported_at || now);
      if (d >= threeDaysAgo) {
        const key = r.village.trim();
        villageCases3d.set(
          key,
          (villageCases3d.get(key) || 0) + (Number(r.people_affected) || 1)
        );
      }
    });

    const villageUnsafeTest = new Map();
    unsafeTests.forEach((t) => {
      if (!t.village) return;
      const key = t.village.trim();
      if (!villageUnsafeTest.has(key)) {
        villageUnsafeTest.set(key, t);
      }
    });

    const candidateVillages = new Set([
      ...villageCases3d.keys(),
      ...villageUnsafeTest.keys(),
    ]);

    const toInsert = [];

    candidateVillages.forEach((village) => {
      const cases = villageCases3d.get(village) || 0;
      const unsafeTest = villageUnsafeTest.get(village);

      const hasCluster = cases >= 3;
      const hasUnsafeWater = Boolean(unsafeTest);

      if (!hasCluster && !hasUnsafeWater) return;

      const hasActiveAlert = existingAlerts.some(
        (a) =>
          (a.village || '').trim().toLowerCase() === village.toLowerCase() &&
          a.status !== 'RESOLVED'
      );

      if (hasActiveAlert) return;

      const reasons = [];
      if (hasCluster) {
        reasons.push(`${cases} cases reported within 3 days`);
      }
      if (hasUnsafeWater) {
        reasons.push(`Unsafe water test linked (${unsafeTest.source_id})`);
      }

      const severity =
        hasCluster && hasUnsafeWater
          ? 'Critical'
          : cases >= 5 || hasUnsafeWater
            ? 'High'
            : 'Moderate';

      toInsert.push({
        village,
        trigger_reason: reasons.join(' AND '),
        severity,
        status: 'NEW',
        case_count: cases,
      });
    });

    let newAlerts = [];
    if (toInsert.length > 0) {
      const { data: inserted, error } = await supabase
        .from('outbreak_alerts')
        .insert(toInsert)
        .select();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      newAlerts = inserted || [];
    }

    const { data: updatedAlerts } = await supabase
      .from('outbreak_alerts')
      .select('*')
      .order('created_at', { ascending: false });

    return NextResponse.json({
      checked: true,
      createdCount: newAlerts.length,
      newAlerts,
      alerts: updatedAlerts || existingAlerts,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Outbreak check failed' },
      { status: 500 }
    );
  }
}
