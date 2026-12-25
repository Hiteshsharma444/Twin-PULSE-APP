import type {
  ClinicalScores,
  InterventionsState,
  LabPanel,
  PatientProfile,
  SimulatedOutcome,
  TelemetryVitals,
} from '../types/clinical.js';

export function buildSepsisAnalysisFallback(
  patient: PatientProfile,
  vitals: TelemetryVitals,
  labs: LabPanel,
  scores: ClinicalScores
) {
  const pfRatio = Math.round(labs.pao2 / Math.max(0.21, labs.fio2));
  const shockState =
    vitals.map < 65
      ? 'Septic Shock (Vasodilatory / Distributive)'
      : 'Severe Sepsis with Organ Dysfunction';

  return {
    diagnosticSynthesis: `${patient.name} exhibits features of ${shockState}. Shock Index of ${scores.shockIndex} and elevated serum lactate (${labs.lactate} mmol/L) confirm significant systemic microvascular hypoperfusion.`,
    sepsisPhenotype: `Sepsis-3 Distributive Shock with ${
      scores.sofa >= 6 ? 'Multisystem Organ Dysfunction' : 'Compensated Perfusion'
    }`,
    sscCompliance: {
      lactateMeasured: true,
      bloodCulturesStatus:
        'Mandatory: Obtain 2 sets of peripheral blood cultures prior to antimicrobial infusion.',
      fluidResuscitationStatus: `Target 30 mL/kg crystalloids (~${
        patient.weightKg * 30
      } mL) within 3 hours. Assess fluid responsiveness via dynamic measures (SVV, passive leg raise).`,
      vasopressorStatus:
        vitals.map < 65
          ? 'Initiate Norepinephrine central line infusion immediately to maintain MAP >= 65 mmHg.'
          : 'MAP currently >= 65 mmHg; maintain close arterial line pressure monitoring.',
      repeatLactateStatus:
        'Schedule repeat blood gas / lactate measurement in 2 hours to evaluate lactate clearance kinetics (target >= 20% reduction).',
    },
    topDifferential: [
      {
        condition: patient.admissionDiagnosis || 'Bacterial Sepsis / Septic Shock',
        probability: 88,
        rationale: `Consistent with hyperthermia (${vitals.temperatureC}°C), tachycardia, tachypnea, and elevated procalcitonin (${labs.procalcitonin} ng/mL).`,
      },
      {
        condition: 'Acute Respiratory Distress Syndrome (ARDS) secondary to Sepsis',
        probability: pfRatio < 200 ? 75 : 30,
        rationale: `P/F ratio is ${pfRatio} with bilateral pulmonary infiltrates risk.`,
      },
      {
        condition: 'Septic Cardiomyopathy',
        probability: vitals.heartRate > 120 ? 45 : 15,
        rationale:
          'Myocardial depression common in endotoxemia with elevated troponin / low ejection fraction.',
      },
    ],
    organFailurePrognosis: [
      {
        organ: 'Cardiovascular',
        riskLevel: vitals.map < 65 ? 'Critical' : 'Moderate',
        predictedTrajectory:
          vitals.map < 65
            ? 'High risk of irreversible ischemic damage if vasopressor delayed'
            : 'Stable under current perfusion pressure',
      },
      {
        organ: 'Renal',
        riskLevel: labs.creatinine > 1.8 ? 'High' : 'Moderate',
        predictedTrajectory: `Creatinine ${labs.creatinine} mg/dL; acute tubular necrosis if renal perfusion pressure dips below 65 mmHg.`,
      },
      {
        organ: 'Pulmonary',
        riskLevel: pfRatio < 250 ? 'High' : 'Low',
        predictedTrajectory: `PaO2/FiO2 ratio of ${pfRatio} indicates moderate gas exchange impairment.`,
      },
    ],
    priorityInterventions: [
      'Initiate or titrate Norepinephrine to maintain MAP strictly >= 65 mmHg',
      'Administer broad-spectrum empiric IV antimicrobials within 1-hour window',
      'Evaluate fluid responsiveness using arterial line pulse pressure variation (PPV)',
      'Repeat point-of-care venous/arterial lactate in 120 minutes',
    ],
    clinicalSBAR: `Situation: ${patient.name} (${patient.age}yo) in Bed ${
      patient.bedNumber
    } exhibits ${scores.riskCategory.toUpperCase()} sepsis risk (${
      scores.sepsisRiskScore
    }%) with MAP ${vitals.map} mmHg and lactate ${
      labs.lactate
    } mmol/L. Background: Admitted for ${
      patient.admissionDiagnosis
    }. Assessment: Evolving septic shock with SOFA score of ${
      scores.sofa
    } and Shock Index ${
      scores.shockIndex
    }. Recommendation: Immediate fluid bolus completion, Norepinephrine central line titration to target MAP >= 65 mmHg, and empiric broad-spectrum antibiotic infusion.`,
  };
}

export function buildSimulationCritiqueFallback(
  interventions: InterventionsState,
  simulatedOutcome: SimulatedOutcome
) {
  const isUnderResuscitated = simulatedOutcome.predictedVitals.map < 65;
  const isFluidOverloaded = simulatedOutcome.fluidOverloadRisk === 'high';
  const missingAntibiotics = !interventions.antibioticsActive;

  return {
    safetyRating:
      missingAntibiotics || (isUnderResuscitated && isFluidOverloaded)
        ? 'Caution'
        : isFluidOverloaded
        ? 'Caution'
        : 'Optimal',
    pharmacodynamicCritique: `Simulated regimen produces a net MAP change of ${
      simulatedOutcome.deltaMap > 0 ? '+' : ''
    }${simulatedOutcome.deltaMap} mmHg. ${
      interventions.norepinephrineMcgKgMin > 0.25
        ? 'High alpha-1 adrenergic tone requires continuous peripheral extremity perfusion monitoring.'
        : 'Vasopressor dosing is within balanced physiological range.'
    }`,
    fluidBalanceEvaluation: isFluidOverloaded
      ? `Total crystalloids of ${interventions.crystalloidBolusMl} mL exceeds optimal vascular capacitance; high risk of pulmonary transudation with CVP ${simulatedOutcome.predictedVitals.cvp} mmHg.`
      : `Volume expansion of ${interventions.crystalloidBolusMl} mL appropriately restores effective arterial blood volume and improves stroke volume.`,
    guidelineAlignmentScore: missingAntibiotics ? 60 : isUnderResuscitated ? 75 : 95,
    bundleRecommendations: [
      missingAntibiotics
        ? 'CRITICAL: Include broad-spectrum IV antibiotics immediately.'
        : 'Maintain scheduled antibiotic infusion.',
      interventions.norepinephrineMcgKgMin > 0.3 && interventions.vasopressinUnitsMin === 0
        ? 'Consider adding Vasopressin 0.03 U/min as second-line agent to reduce Norepinephrine requirements.'
        : 'Continue arterial line blood pressure monitoring.',
      'Perform dynamic fluid responsiveness check (e.g. passive leg raise test) before administering further crystalloid boluses.',
    ],
    expectedTimeUntilStabilizationHours: isUnderResuscitated ? 6.0 : 2.5,
  };
}

export function buildSbarHandoverFallback(
  patient: PatientProfile,
  vitals: TelemetryVitals,
  labs: LabPanel,
  scores: ClinicalScores
) {
  const pfRatio = Math.round(labs.pao2 / Math.max(0.21, labs.fio2));
  return {
    situation: `${patient.name} (${patient.age}yo ${patient.gender}) in Bed ${
      patient.bedNumber
    } has ${scores.riskCategory.toUpperCase()} sepsis risk (${
      scores.sepsisRiskScore
    }%) with current MAP of ${vitals.map} mmHg and serum lactate ${labs.lactate} mmol/L.`,
    background: `Admitted for ${patient.admissionDiagnosis}. Medical history includes ${
      patient.history?.join(', ') || 'unremarkable'
    }. Hospital Day: ${patient.icuDay || 1}. Code Status: ${patient.codeStatus || 'FULL CODE'}.`,
    assessment: `Patient meets Sepsis-3 criteria with SOFA score of ${scores.sofa}/24. Shock Index is ${scores.shockIndex} indicating acute microcirculatory insufficiency. Respiration: PaO2/FiO2 ratio ${pfRatio}. Renal: Urine output ${vitals.urineOutputPerHour} mL/hr with Creatinine ${labs.creatinine} mg/dL.`,
    recommendation:
      '1. Maintain arterial line and central venous access.\n2. Titrate Norepinephrine infusion to guarantee MAP >= 65 mmHg.\n3. Ensure completion of Surviving Sepsis 1-hour antimicrobial and fluid resuscitation bundle.\n4. Re-check arterial blood gas, lactate, and coagulation panel in 2 hours.',
  };
}