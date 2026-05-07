import {
  AnalyticalQuestionOutput,
  AttritionExplanationOutput,
  ManagementBriefingOutput,
  PersonnelActionRecommendationOutput,
  ScenarioExplanationOutput,
  SyntheticDocumentExtractionOutput,
  VacancyDriverAnalysisOutput
} from './ai.types';

export function formatManagementBriefing(output: ManagementBriefingOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    `Executive summary: ${output.executiveSummary}`,
    '',
    'Top rizika:',
    ...output.topRisks.map((risk) => `- [${risk.severity}] ${risk.title} (${risk.affectedArea}): ${risk.explanation}`),
    '',
    'Příčiny:',
    ...output.rootCauses.map((cause) => `- ${cause.cause}: ${cause.evidence}`),
    '',
    'Doporučená opatření:',
    ...output.recommendedActions.map((action) => `- ${action.action}: ${action.expectedImpact} (${action.complexity}, ${action.timeframe})`),
    output.scenarioSummary ? `\nScénářové shrnutí: ${output.scenarioSummary}` : '',
    '',
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].filter(Boolean).join('\n');
}

export function formatVacancyDrivers(output: VacancyDriverAnalysisOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    `Analyzovaná oblast: ${output.analyzedArea}`,
    ...output.mainDrivers.map((driver) => `- [${driver.impact}] ${driver.driver}: ${driver.explanation}`),
    `Dotčené odbornosti: ${output.affectedSpecializations.join(', ') || 'není dostupné'}`,
    `Dotčené regiony: ${output.affectedRegions.join(', ') || 'není dostupné'}`,
    'Doporučení:',
    ...output.recommendedActions.map((action) => `- ${action}`),
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].join('\n');
}

export function formatAttritionExplanation(output: AttritionExplanationOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    `Riziková úroveň: ${output.riskLevel}`,
    output.explanation,
    'Hlavní faktory:',
    ...output.mainFactors.map((factor) => `- ${factor}`),
    'Navržené intervence:',
    ...output.suggestedInterventions.map((item) => `- ${item}`),
    output.humanOversightNotice,
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].join('\n');
}

export function formatPersonnelActions(output: PersonnelActionRecommendationOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    output.expectedPortfolioImpact,
    'Prioritní opatření:',
    ...output.priorityActions.map((action) => `- ${action.action}: ${action.expectedImpact} (${action.complexity}, ${action.timeframe})`),
    'Rizika a závislosti:',
    ...output.risksAndDependencies.map((item) => `- ${item}`),
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].join('\n');
}

export function formatScenarioExplanation(output: ScenarioExplanationOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    `Scénář: ${output.scenarioName}`,
    `Očekávaný dopad: ${output.expectedImpact}`,
    'Pozitivní efekty:',
    ...output.positiveEffects.map((item) => `- ${item}`),
    'Rizika a trade-offy:',
    ...output.risksAndTradeoffs.map((item) => `- ${item}`),
    `Doporučení: ${output.recommendedDecision}`,
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].join('\n');
}

export function formatSyntheticDocumentExtraction(output: SyntheticDocumentExtractionOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    `Typ dokumentu: ${output.documentType}`,
    'Vytěžené entity:',
    ...output.extractedEntities.map((entity) => `- ${entity.entityType}: ${entity.value} (${entity.confidence})`),
    'Zjištěné problémy:',
    ...output.identifiedProblems.map((item) => `- ${item}`),
    'Doporučený follow-up:',
    ...output.recommendedFollowUp.map((item) => `- ${item}`),
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].join('\n');
}

export function formatAnalyticalQuestion(output: AnalyticalQuestionOutput): string {
  return [
    output.syntheticDataNotice,
    '',
    output.answer,
    '',
    'Klíčová zjištění:',
    ...output.keyFindings.map((item) => `- ${item}`),
    'Doporučený follow-up:',
    ...output.recommendedFollowUp.map((item) => `- ${item}`),
    'Omezení:',
    ...output.limitations.map((limitation) => `- ${limitation}`)
  ].join('\n');
}

