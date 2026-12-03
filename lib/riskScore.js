// Village Risk Score calculation:
// 0-100 using: cases 40%, unsafe water 35%, contamination 25%
// Levels: Low 0-29, Moderate 30-59, High 60-79, Critical 80-100

export function getRiskLevel(score) {
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 30) return 'Moderate';
  return 'Low';
}

export function calculateVillageRisks({
  patients = [],
  communityReports = [],
  waterSources = [],
  waterTests = [],
  villageCoordinates = {},
}) {
  const villageSet = new Set();

  patients.forEach((p) => p.village && villageSet.add(p.village.trim()));
  communityReports.forEach((r) => r.village && villageSet.add(r.village.trim()));
  waterSources.forEach((s) => s.village && villageSet.add(s.village.trim()));
  waterTests.forEach((t) => t.village && villageSet.add(t.village.trim()));

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const results = Array.from(villageSet).map((village) => {
    const vPatients = patients.filter(
      (p) => (p.village || '').trim().toLowerCase() === village.toLowerCase()
    );
    const activeCases = vPatients.filter((p) => p.status !== 'Recovered').length;

    const recentReportsPeople = communityReports
      .filter(
        (r) =>
          (r.village || '').trim().toLowerCase() === village.toLowerCase() &&
          new Date(r.reported_at || now) >= sevenDaysAgo
      )
      .reduce((sum, r) => sum + (Number(r.people_affected) || 0), 0);

    // Effective case load (patients + weighted community reports)
    const effectiveCases = activeCases + Math.ceil(recentReportsPeople * 0.5);
    const casesComponent = Math.min(100, effectiveCases * 20);

    // Unsafe water sources % (35%)
    const vSources = waterSources.filter(
      (s) => (s.village || '').trim().toLowerCase() === village.toLowerCase()
    );
    let unsafeWaterComponent = 0;
    let unsafeSourcesCount = 0;
    if (vSources.length > 0) {
      const weighted = vSources.reduce((acc, s) => {
        if (s.condition === 'Unsafe' || s.restricted) {
          unsafeSourcesCount += 1;
          return acc + 1;
        }
        if (s.condition === 'Needs Attention' || s.condition === 'Damaged') {
          return acc + 0.45;
        }
        return acc;
      }, 0);
      unsafeWaterComponent = Math.min(100, Math.round((weighted / vSources.length) * 100));
    }

    // Contamination % from recent water tests (25%)
    const vTests = waterTests.filter(
      (t) => (t.village || '').trim().toLowerCase() === village.toLowerCase()
    );
    let contaminationComponent = 0;
    if (vTests.length > 0) {
      const sorted = [...vTests].sort(
        (a, b) => new Date(b.test_date || b.created_at) - new Date(a.test_date || a.created_at)
      );
      const latestPerSource = new Map();
      sorted.forEach((t) => {
        if (!latestPerSource.has(t.source_id)) {
          latestPerSource.set(t.source_id, t);
        }
      });
      const latestTests = Array.from(latestPerSource.values());
      const contamSum = latestTests.reduce((acc, t) => {
        if (t.classification === 'UNSAFE' || t.bacterial_result === 'Positive') return acc + 100;
        if (t.classification === 'NEEDS ATTENTION') return acc + 50;
        return acc;
      }, 0);
      contaminationComponent = Math.round(contamSum / latestTests.length);
    }

    const score = Math.min(
      100,
      Math.round(
        casesComponent * 0.4 +
          unsafeWaterComponent * 0.35 +
          contaminationComponent * 0.25
      )
    );

    const level = getRiskLevel(score);

    // Pick coordinates from waterSources or fallback map
    const sourceWithCoords = vSources.find((s) => s.latitude && s.longitude);
    const coords = sourceWithCoords
      ? { lat: Number(sourceWithCoords.latitude), lng: Number(sourceWithCoords.longitude) }
      : villageCoordinates[village] || getFallbackCoords(village);

    return {
      village,
      score,
      level,
      activeCases,
      totalPatients: vPatients.length,
      recentReportsPeople,
      unsafeSourcesCount,
      totalSourcesCount: vSources.length,
      breakdown: {
        cases: casesComponent,
        unsafeWater: unsafeWaterComponent,
        contamination: contaminationComponent,
      },
      lat: coords.lat,
      lng: coords.lng,
    };
  });

  return results.sort((a, b) => b.score - a.score);
}

export function getFallbackCoords(villageName = '') {
  let hash = 0;
  for (let i = 0; i < villageName.length; i += 1) {
    hash = (hash * 31 + villageName.charCodeAt(i)) % 1000;
  }
  // Centered around rural Lucknow block (26.85, 80.95)
  const lat = 26.82 + (hash % 60) * 0.0012;
  const lng = 80.92 + ((hash >> 3) % 60) * 0.0012;
  return { lat, lng };
}
