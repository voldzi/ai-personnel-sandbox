import { SYNTHETIC_DATA_NOTICE } from '../common/constants';

export type AiProviderName = 'mock' | 'openai';

export type AiUseCase =
  | 'management-briefing'
  | 'vacancy-drivers'
  | 'attrition-risk'
  | 'personnel-actions'
  | 'scenario-explanation'
  | 'synthetic-document-extraction'
  | 'analytical-question';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type ImpactLevel = 'low' | 'medium' | 'high';
export type ComplexityLevel = 'low' | 'medium' | 'high';
export type ConfidenceLevel = 'low' | 'medium' | 'high';

export const AI_SYSTEM_PROMPT = `Jsi analytický asistent demonstrační aplikace AI Personnel Sandbox.

Pracuješ výhradně se syntetickými armádními personálními daty.
Nesmíš tvrdit, že jde o reálné osoby, reálné útvary, reálná služební místa ani reálné údaje Ministerstva obrany.

Tvým úkolem je podporovat manažerskou a analytickou demonstraci:
- vysvětlovat agregované personální trendy,
- identifikovat hlavní příčiny neobsazenosti,
- vysvětlovat rizika fluktuace,
- navrhovat personální, náborová, vzdělávací a retenční opatření,
- porovnávat scénáře,
- generovat briefingy pro vedení,
- vytěžovat pouze syntetické dokumenty.

Nesmíš prezentovat výstupy jako automatizované rozhodnutí o osobě.
Nesmíš doporučovat diskriminační nebo právně problematická opatření.
Nesmíš vyvozovat závěry o skutečných osobách.
Každý výstup musí jasně uvádět, že jde o demonstrační výstup nad syntetickými daty.

Odpovídej profesionálně, stručně, manažersky a v češtině.
Pokud nejsou vstupní data dostatečná, uveď omezení interpretace.`;

export interface AiGatewayBaseInput {
  syntheticData?: boolean;
  demoMode?: boolean;
  userId?: string | null;
  demoSession?: string;
  question?: string;
}

export interface ProviderOperationInput<TPayload = unknown> {
  systemPrompt: string;
  useCase: AiUseCase;
  instruction: string;
  payload: TPayload;
  responseContract: string;
}

export interface AiProviderResult<TOutput> {
  provider: AiProviderName;
  model: string;
  output: TOutput;
  tokenInputCount?: number | null;
  tokenOutputCount?: number | null;
  estimatedCost?: number | null;
}

export interface ManagementBriefingOutput {
  syntheticDataNotice: string;
  executiveSummary: string;
  topRisks: Array<{
    title: string;
    severity: RiskLevel;
    affectedArea: string;
    explanation: string;
  }>;
  rootCauses: Array<{
    cause: string;
    evidence: string;
    affectedSpecializations: string[];
  }>;
  recommendedActions: Array<{
    action: string;
    expectedImpact: string;
    complexity: ComplexityLevel;
    timeframe: string;
  }>;
  scenarioSummary?: string;
  limitations: string[];
}

export interface VacancyDriverAnalysisOutput {
  syntheticDataNotice: string;
  analyzedArea: string;
  mainDrivers: Array<{
    driver: string;
    impact: ImpactLevel;
    explanation: string;
  }>;
  affectedSpecializations: string[];
  affectedRegions: string[];
  recommendedActions: string[];
  limitations: string[];
}

export interface AttritionExplanationOutput {
  syntheticDataNotice: string;
  riskLevel: RiskLevel;
  explanation: string;
  mainFactors: string[];
  suggestedInterventions: string[];
  humanOversightNotice: string;
  limitations: string[];
}

export interface PersonnelActionRecommendationOutput {
  syntheticDataNotice: string;
  priorityActions: Array<{
    action: string;
    expectedImpact: string;
    complexity: ComplexityLevel;
    timeframe: string;
  }>;
  expectedPortfolioImpact: string;
  risksAndDependencies: string[];
  limitations: string[];
}

export interface ScenarioExplanationOutput {
  syntheticDataNotice: string;
  scenarioName: string;
  expectedImpact: string;
  positiveEffects: string[];
  risksAndTradeoffs: string[];
  recommendedDecision: string;
  limitations: string[];
}

export interface SyntheticDocumentExtractionOutput {
  syntheticDataNotice: string;
  documentType: string;
  extractedEntities: Array<{
    entityType: string;
    value: string;
    confidence: ConfidenceLevel;
  }>;
  identifiedProblems: string[];
  affectedSpecializations: string[];
  recommendedFollowUp: string[];
  limitations: string[];
}

export interface AnalyticalQuestionOutput {
  syntheticDataNotice: string;
  answer: string;
  keyFindings: string[];
  recommendedFollowUp: string[];
  limitations: string[];
}

export type AiStructuredOutput =
  | ManagementBriefingOutput
  | VacancyDriverAnalysisOutput
  | AttritionExplanationOutput
  | PersonnelActionRecommendationOutput
  | ScenarioExplanationOutput
  | SyntheticDocumentExtractionOutput
  | AnalyticalQuestionOutput;

export const MANAGEMENT_BRIEFING_CONTRACT = `Vrať pouze validní JSON objekt typu ManagementBriefingOutput:
{
  "syntheticDataNotice": string,
  "executiveSummary": string,
  "topRisks": [{"title": string, "severity": "low"|"medium"|"high"|"critical", "affectedArea": string, "explanation": string}],
  "rootCauses": [{"cause": string, "evidence": string, "affectedSpecializations": string[]}],
  "recommendedActions": [{"action": string, "expectedImpact": string, "complexity": "low"|"medium"|"high", "timeframe": string}],
  "scenarioSummary": string,
  "limitations": string[]
}`;

export const VACANCY_DRIVER_CONTRACT = `Vrať pouze validní JSON objekt typu VacancyDriverAnalysisOutput:
{
  "syntheticDataNotice": string,
  "analyzedArea": string,
  "mainDrivers": [{"driver": string, "impact": "low"|"medium"|"high", "explanation": string}],
  "affectedSpecializations": string[],
  "affectedRegions": string[],
  "recommendedActions": string[],
  "limitations": string[]
}`;

export const ATTRITION_EXPLANATION_CONTRACT = `Vrať pouze validní JSON objekt typu AttritionExplanationOutput:
{
  "syntheticDataNotice": string,
  "riskLevel": "low"|"medium"|"high"|"critical",
  "explanation": string,
  "mainFactors": string[],
  "suggestedInterventions": string[],
  "humanOversightNotice": string,
  "limitations": string[]
}`;

export const PERSONNEL_ACTIONS_CONTRACT = `Vrať pouze validní JSON objekt typu PersonnelActionRecommendationOutput:
{
  "syntheticDataNotice": string,
  "priorityActions": [{"action": string, "expectedImpact": string, "complexity": "low"|"medium"|"high", "timeframe": string}],
  "expectedPortfolioImpact": string,
  "risksAndDependencies": string[],
  "limitations": string[]
}`;

export const SCENARIO_EXPLANATION_CONTRACT = `Vrať pouze validní JSON objekt typu ScenarioExplanationOutput:
{
  "syntheticDataNotice": string,
  "scenarioName": string,
  "expectedImpact": string,
  "positiveEffects": string[],
  "risksAndTradeoffs": string[],
  "recommendedDecision": string,
  "limitations": string[]
}`;

export const SYNTHETIC_DOCUMENT_EXTRACTION_CONTRACT = `Vrať pouze validní JSON objekt typu SyntheticDocumentExtractionOutput:
{
  "syntheticDataNotice": string,
  "documentType": string,
  "extractedEntities": [{"entityType": string, "value": string, "confidence": "low"|"medium"|"high"}],
  "identifiedProblems": string[],
  "affectedSpecializations": string[],
  "recommendedFollowUp": string[],
  "limitations": string[]
}`;

export const ANALYTICAL_QUESTION_CONTRACT = `Vrať pouze validní JSON objekt typu AnalyticalQuestionOutput:
{
  "syntheticDataNotice": string,
  "answer": string,
  "keyFindings": string[],
  "recommendedFollowUp": string[],
  "limitations": string[]
}`;

export const DEFAULT_SYNTHETIC_LIMITATION = 'Výstup je interpretační podpora demo aplikace nad agregovanými syntetickými daty, nikoliv produkční HR rozhodnutí.';

export function withSyntheticNotice<T extends { syntheticDataNotice?: string; limitations?: string[] }>(output: T): T & { syntheticDataNotice: string } {
  const limitations = output.limitations ?? [];
  return {
    ...output,
    syntheticDataNotice: SYNTHETIC_DATA_NOTICE,
    limitations: limitations.length > 0 ? limitations : [DEFAULT_SYNTHETIC_LIMITATION]
  };
}
