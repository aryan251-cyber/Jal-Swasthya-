import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { calculateVillageRisks } from '@/lib/riskScore';
import { VILLAGE_COORDINATES } from '@/lib/villages';
import { DEMO_DATA } from '@/lib/demoData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (!isSupabaseConfigured || !supabase) {
      const risks = calculateVillageRisks({
        patients: DEMO_DATA.patients,
        communityReports: DEMO_DATA.community_reports,
        waterSources: DEMO_DATA.water_sources,
        waterTests: DEMO_DATA.water_tests,
        villageCoordinates: VILLAGE_COORDINATES,
      });
      return NextResponse.json({ risks, demoMode: true });
    }

    const [patientsRes, reportsRes, sourcesRes, testsRes] = await Promise.all([
      supabase.from('patients').select('id, village, status, reported_date'),
      supabase.from('community_reports').select('id, village, people_affected, reported_at'),
      supabase
        .from('water_sources')
        .select('id, source_code, village, condition, restricted, latitude, longitude'),
      supabase
        .from('water_tests')
        .select('id, source_id, village, classification, bacterial_result, test_date, created_at'),
    ]);

    const risks = calculateVillageRisks({
      patients: patientsRes.data || [],
      communityReports: reportsRes.data || [],
      waterSources: sourcesRes.data || [],
      waterTests: testsRes.data || [],
      villageCoordinates: VILLAGE_COORDINATES,
    });

    return NextResponse.json({ risks, demoMode: false });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to compute village risk scores' },
      { status: 500 }
    );
  }
}
