// Configurable BIS (IS 10500:2012) & WHO Drinking Water Screening Thresholds
export const DEFAULT_WATER_THRESHOLDS = {
  ph: { min: 6.5, max: 8.5 },
  turbidity: { acceptableMax: 1.0, permissibleMax: 5.0 }, // NTU
  tds: { acceptableMax: 500, permissibleMax: 2000 }, // mg/L
  residual_chlorine: { min: 0.2, max: 1.0 }, // mg/L
};

function parseNumeric(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Classifies a water sample as 'UNSAFE', 'NEEDS ATTENTION', or 'WITHIN SCREENING LIMITS'.
 * Missing values must NEVER count as safe.
 */
export function analyzeWater(sample = {}, customThresholds = {}) {
  const thresholds = {
    ph: { ...DEFAULT_WATER_THRESHOLDS.ph, ...(customThresholds.ph || {}) },
    turbidity: { ...DEFAULT_WATER_THRESHOLDS.turbidity, ...(customThresholds.turbidity || {}) },
    tds: { ...DEFAULT_WATER_THRESHOLDS.tds, ...(customThresholds.tds || {}) },
    residual_chlorine: {
      ...DEFAULT_WATER_THRESHOLDS.residual_chlorine,
      ...(customThresholds.residual_chlorine || {}),
    },
  };

  const ph = parseNumeric(sample.ph);
  const turbidity = parseNumeric(sample.turbidity);
  const tds = parseNumeric(sample.tds);
  const chlorine = parseNumeric(sample.residual_chlorine);
  const bacterial = sample.bacterial_result || 'Not tested';

  const unsafeReasons = [];
  const attentionReasons = [];
  const missingFields = [];

  // 1. Bacterial test (highest priority)
  if (bacterial === 'Positive') {
    unsafeReasons.push('Bacterial contamination detected (Positive)');
  } else if (bacterial !== 'Negative') {
    missingFields.push('bacterial_result');
    attentionReasons.push('Bacterial test not performed (missing verification)');
  }

  // 2. pH check
  if (ph === null) {
    missingFields.push('ph');
    attentionReasons.push('pH value is missing');
  } else if (ph < thresholds.ph.min) {
    unsafeReasons.push(`pH ${ph} is below safe limit (${thresholds.ph.min})`);
  } else if (ph > thresholds.ph.max) {
    unsafeReasons.push(`pH ${ph} exceeds safe limit (${thresholds.ph.max})`);
  }

  // 3. Turbidity (NTU)
  if (turbidity === null) {
    missingFields.push('turbidity');
    attentionReasons.push('Turbidity (NTU) value is missing');
  } else if (turbidity > thresholds.turbidity.permissibleMax) {
    unsafeReasons.push(
      `Turbidity ${turbidity} NTU exceeds permissible limit (${thresholds.turbidity.permissibleMax} NTU)`
    );
  } else if (turbidity > thresholds.turbidity.acceptableMax) {
    attentionReasons.push(
      `Turbidity ${turbidity} NTU is above acceptable limit (${thresholds.turbidity.acceptableMax} NTU)`
    );
  }

  // 4. TDS (mg/L)
  if (tds === null) {
    missingFields.push('tds');
    attentionReasons.push('TDS (mg/L) value is missing');
  } else if (tds > thresholds.tds.permissibleMax) {
    unsafeReasons.push(
      `TDS ${tds} mg/L exceeds permissible limit (${thresholds.tds.permissibleMax} mg/L)`
    );
  } else if (tds > thresholds.tds.acceptableMax) {
    attentionReasons.push(
      `TDS ${tds} mg/L is above acceptable limit (${thresholds.tds.acceptableMax} mg/L)`
    );
  }

  // 5. Residual Chlorine (mg/L)
  if (chlorine === null) {
    missingFields.push('residual_chlorine');
    attentionReasons.push('Residual chlorine value is missing');
  } else if (chlorine < thresholds.residual_chlorine.min) {
    attentionReasons.push(
      `Residual chlorine ${chlorine} mg/L is below minimum disinfection level (${thresholds.residual_chlorine.min} mg/L)`
    );
  } else if (chlorine > thresholds.residual_chlorine.max) {
    attentionReasons.push(
      `Residual chlorine ${chlorine} mg/L exceeds upper limit (${thresholds.residual_chlorine.max} mg/L)`
    );
  }

  let classification = 'WITHIN SCREENING LIMITS';
  let reasons = ['All tested parameters within BIS/WHO screening limits'];

  if (unsafeReasons.length > 0) {
    classification = 'UNSAFE';
    reasons = [...unsafeReasons, ...attentionReasons];
  } else if (attentionReasons.length > 0 || missingFields.length > 0) {
    classification = 'NEEDS ATTENTION';
    reasons = attentionReasons;
  }

  return {
    classification,
    reasons,
    missingFields,
    thresholds,
  };
}
