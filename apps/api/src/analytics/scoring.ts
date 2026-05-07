import { CareerHistoryEntry, Employee, PerformanceBand } from '../database/entities/employee.entity';
import { Position } from '../database/entities/position.entity';

export interface AttritionScore {
  risk12m: number;
  risk24m: number;
  riskBand: 'low' | 'medium' | 'high' | 'critical';
  factors: Record<string, number>;
}

export interface VacancyScore {
  criticalityScore: number;
  rootCauses: string[];
  daysVacant: number;
  trainingGapScore: number;
  recruitmentEffectivenessScore: number;
}

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const round2 = (value: number) => Math.round(value * 100) / 100;

export function trainingGapScore(completedCourseCodes: string[], requiredCourseCodes: string[]): number {
  if (requiredCourseCodes.length === 0) {
    return 0;
  }

  const completed = new Set(completedCourseCodes);
  const missing = requiredCourseCodes.filter((code) => !completed.has(code)).length;
  return round2(missing / requiredCourseCodes.length);
}

export function careerStagnationScore(careerHistory: CareerHistoryEntry[], currentRankLevel: number): number {
  const recentRanks = careerHistory.slice(-5).map((entry) => entry.rankLevel);
  const firstRank = recentRanks[0] ?? currentRankLevel;
  const rankGrowth = currentRankLevel - firstRank;
  const noGrowthPenalty = rankGrowth <= 0 ? 0.55 : rankGrowth === 1 ? 0.25 : 0.05;
  const roleVariety = new Set(careerHistory.map((entry) => entry.roleType)).size;
  const varietyPenalty = roleVariety <= 1 ? 0.25 : roleVariety === 2 ? 0.12 : 0.02;

  return round2(clamp(noGrowthPenalty + varietyPenalty));
}

function performancePenalty(performanceBand: PerformanceBand): number {
  switch (performanceBand) {
    case 'needs_support':
      return 0.14;
    case 'solid':
      return 0.07;
    case 'strong':
      return 0.02;
    case 'exceptional':
      return 0;
  }
}

export function calculateAttritionScore(
  employee: Employee,
  position: Pick<Position, 'requiredCourseCodes'> &
    Partial<Pick<Position, 'attritionRiskBaseline' | 'civilMarketAttractiveness' | 'replacementDifficulty'>>
): AttritionScore {
  const gap = trainingGapScore(employee.completedCourseCodes, position.requiredCourseCodes);
  const stagnation = careerStagnationScore(employee.careerHistory, employee.rankLevel);
  const tenureTransition = employee.tenureYears < 2 ? 0.13 : employee.tenureYears > 13 ? 0.08 : 0.02;
  const workload = clamp((Number(employee.workloadIndex) - 0.95) * 0.22, 0, 0.14);
  const mobility = employee.mobilityPreference === 'national' ? 0.02 : employee.mobilityPreference === 'regional' ? 0.04 : 0.07;
  const lateCareer = employee.ageBand === '56-65' ? 0.12 : employee.ageBand === '46-55' ? 0.04 : 0;
  const performance = performancePenalty(employee.performanceBand);
  const marketPull = clamp(Number(position.civilMarketAttractiveness ?? 0.5) * 0.08, 0.01, 0.08);
  const hardToReplacePressure = clamp(Number(position.replacementDifficulty ?? 0.5) * 0.04, 0.01, 0.04);
  const baseline = clamp(Number(position.attritionRiskBaseline ?? 0.32) * 0.12, 0.02, 0.09);

  const factors = {
    tenureTransition: round2(tenureTransition),
    careerStagnation: round2(stagnation * 0.2),
    trainingGap: round2(gap * 0.16),
    workload: round2(workload),
    mobilityConstraint: round2(mobility),
    lateCareer: round2(lateCareer),
    performanceSupport: round2(performance),
    civilMarketPull: round2(marketPull),
    hardToReplacePressure: round2(hardToReplacePressure)
  };

  const risk12m = round2(clamp(baseline + Object.values(factors).reduce((sum, value) => sum + value, 0), 0.02, 0.91));
  const risk24m = round2(clamp(risk12m * 1.48 + 0.04, 0.04, 0.96));
  const riskBand = risk12m >= 0.62 ? 'critical' : risk12m >= 0.42 ? 'high' : risk12m >= 0.22 ? 'medium' : 'low';

  return {
    risk12m,
    risk24m,
    riskBand,
    factors
  };
}

export function recruitmentEffectivenessScore(hires: number, applicants: number, retainedAfter12m: number): number {
  if (applicants <= 0 || hires <= 0) {
    return 0.05;
  }

  const conversion = hires / applicants;
  const retention = retainedAfter12m / hires;
  return round2(clamp(conversion * 1.8 + retention * 0.55, 0.05, 0.98));
}

export function calculateVacancyScore(input: {
  position: Pick<Position, 'criticality' | 'missionCritical'> &
    Partial<Pick<Position, 'replacementDifficulty' | 'capabilityImpact' | 'requiredPracticeYears'>>;
  daysVacant: number;
  trainingGap: number;
  recruitmentEffectiveness: number;
}): VacancyScore {
  const durationPressure = clamp(input.daysVacant / 365);
  const missionWeight = input.position.missionCritical ? 0.1 : 0;
  const replacementPressure = clamp(Number(input.position.replacementDifficulty ?? 0.5) * 0.08);
  const capabilityPressure = clamp(Number(input.position.capabilityImpact ?? 0.5) * 0.12);
  const practicePressure = clamp(Number(input.position.requiredPracticeYears ?? 1) / 10) * 0.06;
  const criticalityScore = round2(
    clamp(
      Number(input.position.criticality) * 0.34 +
        durationPressure * 0.24 +
        input.trainingGap * 0.14 +
        (1 - input.recruitmentEffectiveness) * 0.1 +
        replacementPressure +
        capabilityPressure +
        practicePressure +
        missionWeight
    )
  );

  const rootCauses: string[] = [];
  if (input.daysVacant > 180) {
    rootCauses.push('Dlouhá doba neobsazenosti');
  }
  if (input.trainingGap >= 0.55) {
    rootCauses.push('Nedostatek požadovaných kvalifikací');
  }
  if (input.recruitmentEffectiveness < 0.38) {
    rootCauses.push('Nízká efektivita náboru');
  }
  if (Number(input.position.criticality) > 0.8 || input.position.missionCritical) {
    rootCauses.push('Vysoká provozní kritičnost místa');
  }
  if (Number(input.position.replacementDifficulty ?? 0) > 0.85) {
    rootCauses.push('Obtížná nahraditelnost odbornosti');
  }
  if (Number(input.position.capabilityImpact ?? 0) > 0.9) {
    rootCauses.push('Přímý dopad na schopnost útvaru');
  }
  if (rootCauses.length === 0) {
    rootCauses.push('Běžná obměna kapacit');
  }

  return {
    criticalityScore,
    rootCauses,
    daysVacant: input.daysVacant,
    trainingGapScore: round2(input.trainingGap),
    recruitmentEffectivenessScore: round2(input.recruitmentEffectiveness)
  };
}
