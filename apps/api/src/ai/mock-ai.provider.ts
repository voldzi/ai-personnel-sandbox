import { SYNTHETIC_DATA_NOTICE } from '../common/constants';
import { AiProvider, AiProviderStatus } from './ai-provider.interface';
import {
  AiProviderResult,
  AnalyticalQuestionOutput,
  AttritionExplanationOutput,
  DEFAULT_SYNTHETIC_LIMITATION,
  ManagementBriefingOutput,
  PersonnelActionRecommendationOutput,
  ProviderOperationInput,
  ScenarioExplanationOutput,
  SyntheticDocumentExtractionOutput,
  VacancyDriverAnalysisOutput,
  withSyntheticNotice
} from './ai.types';

type AggregateContext = {
  overview?: {
    employeeCount?: number;
    positionCount?: number;
    vacantPositions?: number;
    vacancyRate?: number;
    avgAttritionRisk12m?: number;
    criticalVacancyCount?: number;
  };
  vacancy?: {
    rootCauses?: Array<{ cause: string; count: number }>;
    topRegions?: Array<{ region: string; vacancies: number }>;
    topSpecialties?: Array<{ specialty: string; vacancies: number; avgCriticality?: number }>;
  };
  attrition?: {
    summary?: { highOrCriticalCount?: number; avgRisk12m?: number };
    topFactors?: Array<{ factor: string; score: number }>;
  };
  career?: {
    recommendations?: Array<{ specialty: string; recommendation: string; expectedEffect?: string }>;
    topSkillGaps?: Array<{ specialty: string; vacancies: number; avgTrainingGap?: number }>;
  };
  capabilities?: {
    topCapabilityRisks?: Array<{ name: string; unit: string; region: string; riskScore: number }>;
    threatenedCapabilities?: Array<{ capability: string; avgRisk: number; vacancies?: number }>;
  };
};

export class MockAiProvider implements AiProvider {
  readonly status: AiProviderStatus;

  constructor(fallbackReason?: string) {
    this.status = {
      provider: 'mock',
      model: 'mock-ai-gateway-v1',
      external: false,
      configured: true,
      fallbackReason
    };
  }

  async generateManagementBriefing(input: ProviderOperationInput): Promise<AiProviderResult<ManagementBriefingOutput>> {
    const context = getContext(input);
    const topSpecialty = context.vacancy?.topSpecialties?.[0]?.specialty ?? context.career?.topSkillGaps?.[0]?.specialty ?? 'kritické odbornosti';
    const capability = context.capabilities?.threatenedCapabilities?.[0]?.capability ?? 'velení, spojení a logistická udržitelnost';
    const rootCause = context.vacancy?.rootCauses?.[0]?.cause ?? 'kombinace dlouhé přípravy, kurzových kapacit a civilního trhu';

    return this.wrap(
      withSyntheticNotice({
        executiveSummary: `V syntetickém sandboxu je největší tlak u ${context.overview?.vacantPositions ?? 'N/A'} neobsazených míst a u schopnosti ${capability}. Nejrizikovější oblast pro briefing je ${topSpecialty}.`,
        topRisks: [
          {
            title: 'Kritická neobsazenost služebních míst',
            severity: 'high',
            affectedArea: topSpecialty,
            explanation: `${context.overview?.criticalVacancyCount ?? 'N/A'} míst je v kritickém pásmu podle transparentního demo scoringu.`
          },
          {
            title: 'Dopad na schopnosti útvarů',
            severity: 'high',
            affectedArea: capability,
            explanation: 'Agregovaný capability risk ukazuje, že personální mezery se promítají do připravenosti vybraných schopností.'
          },
          {
            title: 'Fluktuační tlak',
            severity: 'medium',
            affectedArea: 'syntetické skupiny s vysokou tržní atraktivitou',
            explanation: `${context.attrition?.summary?.highOrCriticalCount ?? 'N/A'} syntetických profilů je ve vysokém nebo kritickém rizikovém pásmu.`
          }
        ],
        rootCauses: [
          { cause: rootCause, evidence: 'Nejčastější agregovaná příčina v analýze neobsazenosti.', affectedSpecializations: [topSpecialty] },
          {
            cause: 'Omezená kurzová kapacita',
            evidence: 'Top skill gaps ukazují na odbornostní mezery a tlak na certifikační přípravu.',
            affectedSpecializations: context.career?.topSkillGaps?.slice(0, 3).map((item) => item.specialty) ?? [topSpecialty]
          }
        ],
        recommendedActions: [
          { action: `Prioritizovat obsazení odbornosti ${topSpecialty}`, expectedImpact: 'Rychlejší snížení neobsazenosti v kritických vazbách.', complexity: 'medium', timeframe: '0-6 měsíců' },
          { action: 'Navýšit kapacitu kurzů pro odbornosti s dlouhou přípravou', expectedImpact: 'Snížení training gap a rychlejší interní mobilita.', complexity: 'high', timeframe: '6-12 měsíců' },
          { action: 'Cílit retenční opatření na agregované rizikové skupiny', expectedImpact: 'Pokles vysokého fluktuačního rizika v demo modelu.', complexity: 'medium', timeframe: '0-9 měsíců' }
        ],
        scenarioSummary: 'Nejlepší demo kombinace je cílený nábor, navýšení kurzů a retenční opatření u nejkritičtějších odborností.',
        limitations: [DEFAULT_SYNTHETIC_LIMITATION]
      })
    );
  }

  async analyzeVacancyDrivers(input: ProviderOperationInput): Promise<AiProviderResult<VacancyDriverAnalysisOutput>> {
    const context = getContext(input);
    const rootCauses = context.vacancy?.rootCauses?.slice(0, 3) ?? [];
    const specialties = context.vacancy?.topSpecialties?.slice(0, 4).map((item) => item.specialty) ?? [];
    const regions = context.vacancy?.topRegions?.slice(0, 4).map((item) => item.region) ?? [];
    return this.wrap(
      withSyntheticNotice({
        analyzedArea: specialties[0] ?? 'agregovaná neobsazenost',
        mainDrivers: rootCauses.map((item, index) => ({
          driver: item.cause,
          impact: index === 0 ? 'high' : 'medium',
          explanation: `Příčina se v syntetických agregacích objevuje ${item.count}x.`
        })),
        affectedSpecializations: specialties,
        affectedRegions: regions,
        recommendedActions: ['Zacílit nábor na postižené odbornosti.', 'Navýšit kapacitu kurzů.', 'Prioritizovat místa s vysokým capability impact.'],
        limitations: [DEFAULT_SYNTHETIC_LIMITATION]
      })
    );
  }

  async explainAttritionRisk(input: ProviderOperationInput): Promise<AiProviderResult<AttritionExplanationOutput>> {
    const context = getContext(input);
    const factors = context.attrition?.topFactors?.slice(0, 4).map((item) => item.factor) ?? ['kariérní stagnace'];
    const avgRisk = context.attrition?.summary?.avgRisk12m ?? context.overview?.avgAttritionRisk12m ?? 0;
    return this.wrap(
      withSyntheticNotice({
        riskLevel: avgRisk >= 0.7 ? 'critical' : avgRisk >= 0.55 ? 'high' : avgRisk >= 0.35 ? 'medium' : 'low',
        explanation: `Agregované 12měsíční fluktuační riziko je ${avgRisk}. V demo modelu ho vysvětlují hlavně faktory: ${factors.join(', ')}.`,
        mainFactors: factors,
        suggestedInterventions: ['Retenční rozhovory nad agregovanými skupinami.', 'Kariérní a vzdělávací nabídka pro stagnující odbornosti.', 'Prioritní práce s odborností s vysokou civilní atraktivitou.'],
        humanOversightNotice: 'Výstup není rozhodnutím o osobě a vyžaduje lidské posouzení v kontextu demo scénáře.',
        limitations: [DEFAULT_SYNTHETIC_LIMITATION]
      })
    );
  }

  async recommendPersonnelActions(input: ProviderOperationInput): Promise<AiProviderResult<PersonnelActionRecommendationOutput>> {
    const context = getContext(input);
    const recommendations = context.career?.recommendations?.slice(0, 3) ?? [];
    return this.wrap(
      withSyntheticNotice({
        priorityActions: recommendations.map((item) => ({
          action: item.recommendation,
          expectedImpact: item.expectedEffect ?? 'Snížení personálního rizika v agregovaném demo modelu.',
          complexity: 'medium',
          timeframe: '0-12 měsíců'
        })),
        expectedPortfolioImpact: 'Kombinace náboru, kurzů a retence má nejvyšší dopad, pokud je řízena podle capability risk a obtížnosti náhrady.',
        risksAndDependencies: ['Kurzová opatření závisí na kapacitě instruktorů.', 'Přesuny mezi regiony mohou vytvářet dočasná rizika ve zdrojových regionech.'],
        limitations: [DEFAULT_SYNTHETIC_LIMITATION]
      })
    );
  }

  async simulateScenarioExplanation(input: ProviderOperationInput): Promise<AiProviderResult<ScenarioExplanationOutput>> {
    const scenario = (input.payload as { scenario?: Record<string, unknown> }).scenario ?? {};
    const results = (scenario.results as Record<string, unknown> | undefined) ?? {};
    return this.wrap(
      withSyntheticNotice({
        scenarioName: String((scenario.parameters as { targetSpecialty?: string } | undefined)?.targetSpecialty ?? 'What-if scénář'),
        expectedImpact: `Scénář odhaduje obsazení ${results.expectedFilledPositions ?? 'N/A'} míst a snížení capability risk o ${results.capabilityRiskReductionPct ?? 'N/A'} %.`,
        positiveEffects: ['Nižší neobsazenost v cílových odbornostech.', 'Nižší počet profilů ve vysokém fluktuačním pásmu.', 'Lepší připravenost vybraných schopností.'],
        risksAndTradeoffs: Array.isArray(results.sideEffects) ? (results.sideEffects as string[]) : ['Dopad je lineární demo odhad a závisí na vstupních parametrech.'],
        recommendedDecision: 'Použít jako briefingový scénář pro porovnání variant, ne jako automatické rozhodnutí.',
        limitations: [DEFAULT_SYNTHETIC_LIMITATION]
      })
    );
  }

  async extractSyntheticDocumentData(input: ProviderOperationInput): Promise<AiProviderResult<SyntheticDocumentExtractionOutput>> {
    const document = (input.payload as { document?: { title?: string; documentType?: string; content?: string } }).document ?? {};
    const content = (document.content ?? '').toLocaleLowerCase('cs-CZ');
    const specialties = extractMentioned(content, ['Kybernetická ochrana', 'Řidiči těžké techniky', 'Logistika munice a materiálu', 'Pilotní příprava', 'Řízení letového provozu', 'Spojovací systémy']);
    const problems = extractMentioned(content, ['neobsazenost', 'fluktuační riziko', 'omezená kapacita kurzů', 'konkurence civilního trhu', 'dlouhá doba přípravy']);
    return this.wrap(
      withSyntheticNotice({
        documentType: document.documentType || 'syntetický dokument',
        extractedEntities: [
          ...specialties.map((value) => ({ entityType: 'odbornost', value, confidence: 'high' as const })),
          ...problems.map((value) => ({ entityType: 'problém', value, confidence: 'medium' as const }))
        ],
        identifiedProblems: problems.length > 0 ? problems : ['Dokument neobsahuje explicitní problém nebo je formulován obecně.'],
        affectedSpecializations: specialties,
        recommendedFollowUp: ['Porovnat nález s agregovaným vacancy dashboardem.', 'Ověřit vazbu na capability risk.', 'Zařadit zjištění do briefingového reportu.'],
        limitations: [DEFAULT_SYNTHETIC_LIMITATION, 'Vytěžení pracuje pouze se syntetickým dokumentem.']
      })
    );
  }

  async answerAnalyticalQuestion(input: ProviderOperationInput): Promise<AiProviderResult<AnalyticalQuestionOutput>> {
    const context = getContext(input);
    const question = (input.payload as { question?: string }).question ?? 'Shrň aktuální personální rizika.';
    const topRegion = context.vacancy?.topRegions?.[0]?.region ?? 'nejrizikovější region';
    const topSpecialty = context.vacancy?.topSpecialties?.[0]?.specialty ?? 'kritická odbornost';
    return this.wrap(
      withSyntheticNotice({
        answer: `K dotazu "${question}" vychází z agregovaných syntetických dat největší tlak v regionu ${topRegion} a u odbornosti ${topSpecialty}. Důležité je kombinovat neobsazenost, kurzové mezery, fluktuační riziko a dopad na schopnosti.`,
        keyFindings: [
          `${context.overview?.vacantPositions ?? 'N/A'} syntetických míst je neobsazených.`,
          `Nejčastější příčina: ${context.vacancy?.rootCauses?.[0]?.cause ?? 'nedostupná příčina'}.`,
          `Ohrožená schopnost: ${context.capabilities?.threatenedCapabilities?.[0]?.capability ?? 'není dostupná'}.`
        ],
        recommendedFollowUp: ['Ukázat vacancy dashboard.', 'Porovnat what-if varianty.', 'Doplnit briefing pro vedení.'],
        limitations: [DEFAULT_SYNTHETIC_LIMITATION]
      })
    );
  }

  private wrap<TOutput>(output: TOutput): AiProviderResult<TOutput> {
    return {
      provider: 'mock',
      model: this.status.model,
      output,
      tokenInputCount: null,
      tokenOutputCount: null,
      estimatedCost: 0
    };
  }
}

function getContext(input: ProviderOperationInput): AggregateContext {
  return ((input.payload as { aggregateContext?: AggregateContext }).aggregateContext ?? {}) as AggregateContext;
}

function extractMentioned(content: string, values: string[]): string[] {
  return values.filter((value) => content.includes(value.toLocaleLowerCase('cs-CZ')));
}

