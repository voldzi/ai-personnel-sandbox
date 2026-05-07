import {
  AiProviderName,
  AiProviderResult,
  AnalyticalQuestionOutput,
  AttritionExplanationOutput,
  ManagementBriefingOutput,
  PersonnelActionRecommendationOutput,
  ProviderOperationInput,
  ScenarioExplanationOutput,
  SyntheticDocumentExtractionOutput,
  VacancyDriverAnalysisOutput
} from './ai.types';

export interface AiProviderStatus {
  provider: AiProviderName;
  model: string;
  external: boolean;
  configured: boolean;
  fallbackReason?: string;
}

export interface AiProvider {
  readonly status: AiProviderStatus;

  generateManagementBriefing(input: ProviderOperationInput): Promise<AiProviderResult<ManagementBriefingOutput>>;
  analyzeVacancyDrivers(input: ProviderOperationInput): Promise<AiProviderResult<VacancyDriverAnalysisOutput>>;
  explainAttritionRisk(input: ProviderOperationInput): Promise<AiProviderResult<AttritionExplanationOutput>>;
  recommendPersonnelActions(input: ProviderOperationInput): Promise<AiProviderResult<PersonnelActionRecommendationOutput>>;
  simulateScenarioExplanation(input: ProviderOperationInput): Promise<AiProviderResult<ScenarioExplanationOutput>>;
  extractSyntheticDocumentData(input: ProviderOperationInput): Promise<AiProviderResult<SyntheticDocumentExtractionOutput>>;
  answerAnalyticalQuestion(input: ProviderOperationInput): Promise<AiProviderResult<AnalyticalQuestionOutput>>;
}

export const AI_PROVIDER = Symbol('AI_PROVIDER');
