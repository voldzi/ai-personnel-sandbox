import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { DataSource } from 'typeorm';
import { RateLimitService } from '../auth/rate-limit.service';
import { SYNTHETIC_DATA_NOTICE } from '../common/constants';
import { AnalyticsService } from '../analytics/analytics.service';
import { AiAuditLog } from '../database/entities';
import { AI_PROVIDER, AiProvider, AiProviderStatus } from './ai-provider.interface';
import { validateAiGatewayInput } from './ai-guardrails';
import {
  formatAnalyticalQuestion,
  formatAttritionExplanation,
  formatManagementBriefing,
  formatPersonnelActions,
  formatScenarioExplanation,
  formatSyntheticDocumentExtraction,
  formatVacancyDrivers
} from './ai-output-format';
import {
  AI_SYSTEM_PROMPT,
  ANALYTICAL_QUESTION_CONTRACT,
  ATTRITION_EXPLANATION_CONTRACT,
  AiGatewayBaseInput,
  AiProviderResult,
  AiStructuredOutput,
  AiUseCase,
  AnalyticalQuestionOutput,
  AttritionExplanationOutput,
  MANAGEMENT_BRIEFING_CONTRACT,
  ManagementBriefingOutput,
  PERSONNEL_ACTIONS_CONTRACT,
  PersonnelActionRecommendationOutput,
  ProviderOperationInput,
  SCENARIO_EXPLANATION_CONTRACT,
  SYNTHETIC_DOCUMENT_EXTRACTION_CONTRACT,
  ScenarioExplanationOutput,
  SyntheticDocumentExtractionOutput,
  VACANCY_DRIVER_CONTRACT,
  VacancyDriverAnalysisOutput
} from './ai.types';

export interface AiGatewayResponse<TOutput extends AiStructuredOutput = AiStructuredOutput> {
  answer: string;
  structuredOutput: TOutput;
  provider: string;
  model: string;
  useCase: AiUseCase;
  usedData: string;
  syntheticDataNotice: string;
}

interface AnalyticalGatewayInput extends AiGatewayBaseInput {
  question: string;
  useCase?: AiUseCase;
}

interface ScenarioGatewayInput extends AiGatewayBaseInput {
  scenario: unknown;
}

interface SyntheticDocumentGatewayInput extends AiGatewayBaseInput {
  document: {
    title?: string;
    documentType?: string;
    content: string;
  };
}

@Injectable()
export class AiGatewayService {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly dataSource: DataSource,
    private readonly rateLimit: RateLimitService,
    @Inject(AI_PROVIDER) private readonly provider: AiProvider
  ) {}

  getRuntimeStatus() {
    return {
      externalAiActive: this.provider.status.external,
      provider: this.provider.status.provider === 'openai' ? 'OpenAI' : 'Mock',
      message: this.provider.status.external
        ? 'Externí AI je aktivní přes backendovou AI Gateway.'
        : 'Externí AI není aktivní. Aplikace používá mock AI provider.',
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  getAdminStatus() {
    return {
      requestedProvider: process.env.AI_PROVIDER ?? 'mock',
      provider: this.provider.status.provider,
      model: this.provider.status.model,
      external: this.provider.status.external,
      configured: this.provider.status.configured,
      fallbackReason: this.provider.status.fallbackReason ?? null,
      auditEnabled: process.env.AI_AUDIT_ENABLED !== 'false',
      syntheticOnly: process.env.AI_SYNTHETIC_ONLY !== 'false',
      requestTimeoutMs: getNumberEnv('AI_REQUEST_TIMEOUT_MS', 30000),
      maxPromptChars: this.maxPromptChars(),
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async generateManagementBriefing(input: AiGatewayBaseInput): Promise<AiGatewayResponse<ManagementBriefingOutput>> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    return this.execute({
      input,
      useCase: 'management-briefing',
      instruction: 'Vytvoř strukturovaný briefing pro vedení nad agregovanými syntetickými personálními daty.',
      payload: { aggregateContext },
      responseContract: MANAGEMENT_BRIEFING_CONTRACT,
      callProvider: (operation) => this.provider.generateManagementBriefing(operation),
      formatOutput: formatManagementBriefing,
      inspectionText: JSON.stringify({ question: input.question, aggregateContext })
    });
  }

  async analyzeVacancyDrivers(input: AnalyticalGatewayInput): Promise<AiGatewayResponse<VacancyDriverAnalysisOutput>> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    return this.execute({
      input,
      useCase: 'vacancy-drivers',
      instruction: 'Vysvětli hlavní příčiny neobsazenosti služebních míst pomocí agregovaných syntetických dat.',
      payload: { question: input.question, aggregateContext },
      responseContract: VACANCY_DRIVER_CONTRACT,
      callProvider: (operation) => this.provider.analyzeVacancyDrivers(operation),
      formatOutput: formatVacancyDrivers,
      inspectionText: JSON.stringify({ question: input.question })
    });
  }

  async explainAttritionRisk(input: AnalyticalGatewayInput): Promise<AiGatewayResponse<AttritionExplanationOutput>> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    return this.execute({
      input,
      useCase: 'attrition-risk',
      instruction: 'Vysvětli fluktuační riziko v agregovaném demo modelu a navrhni podpůrné intervence.',
      payload: { question: input.question, aggregateContext },
      responseContract: ATTRITION_EXPLANATION_CONTRACT,
      callProvider: (operation) => this.provider.explainAttritionRisk(operation),
      formatOutput: formatAttritionExplanation,
      inspectionText: JSON.stringify({ question: input.question })
    });
  }

  async recommendPersonnelActions(input: AnalyticalGatewayInput): Promise<AiGatewayResponse<PersonnelActionRecommendationOutput>> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    return this.execute({
      input,
      useCase: 'personnel-actions',
      instruction: 'Doporuč personální, náborová, výcviková a retenční opatření s dopadem, složitostí a omezeními.',
      payload: { question: input.question, aggregateContext },
      responseContract: PERSONNEL_ACTIONS_CONTRACT,
      callProvider: (operation) => this.provider.recommendPersonnelActions(operation),
      formatOutput: formatPersonnelActions,
      inspectionText: JSON.stringify({ question: input.question })
    });
  }

  async simulateScenarioExplanation(input: ScenarioGatewayInput): Promise<AiGatewayResponse<ScenarioExplanationOutput>> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    return this.execute({
      input,
      useCase: 'scenario-explanation',
      instruction: 'Vysvětli dopad what-if scénáře, pozitivní efekty, rizika a trade-offy.',
      payload: { scenario: input.scenario, aggregateContext },
      responseContract: SCENARIO_EXPLANATION_CONTRACT,
      callProvider: (operation) => this.provider.simulateScenarioExplanation(operation),
      formatOutput: formatScenarioExplanation,
      inspectionText: JSON.stringify({ question: input.question, scenario: input.scenario })
    });
  }

  async extractSyntheticDocumentData(input: SyntheticDocumentGatewayInput): Promise<AiGatewayResponse<SyntheticDocumentExtractionOutput>> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    return this.execute({
      input,
      useCase: 'synthetic-document-extraction',
      instruction: 'Vytěž pouze syntetický dokument do strukturovaného JSON a navaž nálezy na agregovanou analytiku.',
      payload: { document: input.document, aggregateContext },
      responseContract: SYNTHETIC_DOCUMENT_EXTRACTION_CONTRACT,
      callProvider: (operation) => this.provider.extractSyntheticDocumentData(operation),
      formatOutput: formatSyntheticDocumentExtraction,
      inspectionText: JSON.stringify({ title: input.document.title, documentType: input.document.documentType, content: input.document.content })
    });
  }

  async answerAnalyticalQuestion(input: AnalyticalGatewayInput): Promise<AiGatewayResponse> {
    const aggregateContext = await this.analyticsService.getAggregatedAiContext();
    const useCase = input.useCase && input.useCase !== 'analytical-question' ? input.useCase : inferUseCase(input.question);
    if (useCase === 'vacancy-drivers') return this.analyzeVacancyDrivers({ ...input, useCase });
    if (useCase === 'attrition-risk') return this.explainAttritionRisk({ ...input, useCase });
    if (useCase === 'personnel-actions') return this.recommendPersonnelActions({ ...input, useCase });
    if (useCase === 'management-briefing') return this.generateManagementBriefing(input);

    return this.execute({
      input,
      useCase: 'analytical-question',
      instruction: 'Odpověz na přirozený analytický dotaz nad agregovanými syntetickými daty.',
      payload: { question: input.question, aggregateContext },
      responseContract: ANALYTICAL_QUESTION_CONTRACT,
      callProvider: (operation) => this.provider.answerAnalyticalQuestion(operation),
      formatOutput: formatAnalyticalQuestion,
      inspectionText: JSON.stringify({ question: input.question })
    });
  }

  async getAuditLog() {
    const entries = await this.dataSource.getRepository(AiAuditLog).find({
      order: { createdAt: 'DESC' },
      take: 50
    });

    return {
      entries,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  private async execute<TOutput extends AiStructuredOutput>(options: {
    input: AiGatewayBaseInput;
    useCase: AiUseCase;
    instruction: string;
    payload: unknown;
    responseContract: string;
    callProvider: (operation: ProviderOperationInput) => Promise<AiProviderResult<TOutput>>;
    formatOutput: (output: TOutput) => string;
    inspectionText: string;
  }): Promise<AiGatewayResponse<TOutput>> {
    const demoSession = options.input.demoSession || 'live-demo';
    const promptHashSource = JSON.stringify({ useCase: options.useCase, instruction: options.instruction, payload: options.payload });
    const promptHash = hashPrompt(`${AI_SYSTEM_PROMPT}\n${promptHashSource}`);
    const inputSummary = summarizeInput(options.useCase, options.input.question, options.payload);

    try {
      if (options.input.userId) {
        this.rateLimit.assertAllowed(`ai:${options.input.userId}`, 30, 60 * 60 * 1000);
      }

      validateAiGatewayInput(options.input, options.inspectionText, this.maxPromptChars());

      const operation: ProviderOperationInput = {
        systemPrompt: AI_SYSTEM_PROMPT,
        useCase: options.useCase,
        instruction: options.instruction,
        payload: options.payload,
        responseContract: options.responseContract
      };
      const result = await options.callProvider(operation);
      const finalOutput = ensureNotice(result.output);
      const answer = options.formatOutput(finalOutput);

      await this.audit({
        userId: options.input.userId ?? null,
        demoSession,
        provider: result.provider,
        model: result.model,
        useCase: options.useCase,
        promptHash,
        inputSummary,
        syntheticDataFlag: true,
        demoModeFlag: true,
        responseStatus: 'success',
        tokenInputCount: result.tokenInputCount ?? null,
        tokenOutputCount: result.tokenOutputCount ?? null,
        estimatedCost: result.estimatedCost ?? null,
        errorMessage: null
      });

      return {
        answer,
        structuredOutput: finalOutput,
        provider: result.provider,
        model: result.model,
        useCase: options.useCase,
        usedData: 'Pouze agregované syntetické analytické výstupy, syntetické dokumenty nebo výsledky demo modelu z backendu.',
        syntheticDataNotice: SYNTHETIC_DATA_NOTICE
      };
    } catch (error) {
      const status = error instanceof BadRequestException ? 'rejected' : 'error';
      await this.audit({
        userId: options.input.userId ?? null,
        demoSession,
        provider: status === 'rejected' ? 'gateway' : this.provider.status.provider,
        model: status === 'rejected' ? 'guardrails' : this.provider.status.model,
        useCase: options.useCase,
        promptHash,
        inputSummary,
        syntheticDataFlag: options.input.syntheticData === true,
        demoModeFlag: options.input.demoMode === true,
        responseStatus: status,
        tokenInputCount: null,
        tokenOutputCount: null,
        estimatedCost: null,
        errorMessage: error instanceof Error ? error.message : 'AI gateway error'
      });
      throw error;
    }
  }

  private maxPromptChars(): number {
    return getNumberEnv('AI_MAX_PROMPT_CHARS', 24000);
  }

  private async audit(entry: {
    userId: string | null;
    demoSession: string;
    provider: string;
    model: string;
    useCase: AiUseCase;
    promptHash: string;
    inputSummary: string;
    syntheticDataFlag: boolean;
    demoModeFlag: boolean;
    responseStatus: string;
    tokenInputCount: number | null;
    tokenOutputCount: number | null;
    estimatedCost: number | null;
    errorMessage: string | null;
  }) {
    if (process.env.AI_AUDIT_ENABLED === 'false') {
      return;
    }

    await this.dataSource.getRepository(AiAuditLog).save({
      ...entry,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    });
  }
}

function inferUseCase(question: string): AiUseCase {
  const lower = question.toLocaleLowerCase('cs-CZ');
  if (lower.includes('briefing') || lower.includes('velení')) return 'management-briefing';
  if (lower.includes('proč') || lower.includes('příčin') || lower.includes('neobsazen')) return 'vacancy-drivers';
  if (lower.includes('fluktu') || lower.includes('odchod')) return 'attrition-risk';
  if (lower.includes('opatřen') || lower.includes('doporuč')) return 'personnel-actions';
  if (lower.includes('scénář') || lower.includes('co se stane') || lower.includes('navýšíme')) return 'scenario-explanation';
  return 'analytical-question';
}

function hashPrompt(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function summarizeInput(useCase: AiUseCase, question: string | undefined, payload: unknown): string {
  const serialized = JSON.stringify(payload);
  const keys = payload && typeof payload === 'object' ? Object.keys(payload as Record<string, unknown>).join(', ') : 'none';
  const summary = `useCase=${useCase}; question=${question?.slice(0, 180) ?? 'none'}; payloadKeys=${keys}; payloadChars=${serialized.length}`;
  return summary.slice(0, 1000);
}

function ensureNotice<TOutput extends AiStructuredOutput>(output: TOutput): TOutput {
  return {
    ...output,
    syntheticDataNotice: SYNTHETIC_DATA_NOTICE
  };
}

function getNumberEnv(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}
