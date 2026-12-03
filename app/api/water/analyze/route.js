import { NextResponse } from 'next/server';
import { analyzeWater } from '@/lib/analyzeWater';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      source_id,
      village,
      test_date,
      ph,
      turbidity,
      tds,
      residual_chlorine,
      bacterial_result,
      thresholds,
      save = false,
    } = body || {};

    const analysis = analyzeWater(
      { ph, turbidity, tds, residual_chlorine, bacterial_result },
      thresholds
    );

    if (!save || !isSupabaseConfigured || !supabase) {
      return NextResponse.json({
        analysis,
        saved: false,
        demoMode: !isSupabaseConfigured,
      });
    }

    const toNumOrNull = (v) =>
      v === '' || v === null || v === undefined || Number.isNaN(Number(v))
        ? null
        : Number(v);

    const payload = {
      source_id: (source_id || '').trim() || 'UNKNOWN',
      village: (village || '').trim() || 'Unknown',
      test_date: test_date || new Date().toISOString().split('T')[0],
      ph: toNumOrNull(ph),
      turbidity: toNumOrNull(turbidity),
      tds: toNumOrNull(tds),
      residual_chlorine: toNumOrNull(residual_chlorine),
      bacterial_result: bacterial_result || 'Not tested',
      classification: analysis.classification,
      reasons: analysis.reasons,
    };

    const { data: insertedTest, error: insertError } = await supabase
      .from('water_tests')
      .insert(payload)
      .select()
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message, analysis },
        { status: 400 }
      );
    }

    // Update water_sources condition and last_tested if source exists
    const conditionMap = {
      UNSAFE: 'Unsafe',
      'NEEDS ATTENTION': 'Needs Attention',
      'WITHIN SCREENING LIMITS': 'Good',
    };

    if (payload.source_id !== 'UNKNOWN') {
      await supabase
        .from('water_sources')
        .update({
          last_tested: payload.test_date,
          condition: conditionMap[analysis.classification] || 'Needs Attention',
          restricted: analysis.classification === 'UNSAFE',
        })
        .eq('source_code', payload.source_id);
    }

    // Trigger outbreak alert immediately if UNSAFE
    if (analysis.classification === 'UNSAFE' && payload.village !== 'Unknown') {
      const { data: existingAlerts } = await supabase
        .from('outbreak_alerts')
        .select('id, status')
        .eq('village', payload.village)
        .neq('status', 'RESOLVED');

      if (!existingAlerts || existingAlerts.length === 0) {
        await supabase.from('outbreak_alerts').insert({
          village: payload.village,
          trigger_reason: `Unsafe water test linked to village (${payload.source_id}: ${analysis.reasons[0] || 'Failed safety limits'})`,
          severity: 'High',
          status: 'NEW',
          case_count: 0,
        });
      }
    }

    return NextResponse.json({
      analysis,
      saved: true,
      record: insertedTest,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Failed to analyze water sample' },
      { status: 500 }
    );
  }
}
