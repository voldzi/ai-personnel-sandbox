import OpenAI from 'openai';
import { AiProvider, AiProviderStatus } from './ai-provider.interface';
import {
  AiProviderResult,
  AnalyticalQuestionOutput,
  AttritionExplanationOutput,
  ManagementBriefingOutput,
  PersonnelActionRecommendationOutput,
  ProviderOperationInput,
  ScenarioExplanationOutput,
  SyntheticDocumentExtractionOutput,
  VacancyDriverAnalysisOutput,
  withSyntheticNotice
} from './ai.types';

interface OpenAiProviderOptions {
  apiKey: string;
  model: string;
  timeoutMs: number;
}

export class OpenAiProvider implements AiProvider {
  private readonly client: OpenAI;
  private readonly timeoutMs: number;
  readonly status: AiProviderStatus;

  constructor(options: OpenAiProviderOptions) {
    this.client = new OpenAI({ apiKey: options.apiKey });
    this.timeoutMs = options.timeoutMs;
    this.status = {
      provider: 'openai',
      model: options.model,
      external: true,
      configured: true
    };
  }

  generateManagementBriefing(input: ProviderOperationInput): Promise<AiProviderResult<ManagementBriefingOutput>> {
    return this.callStructured<ManagementBriefingOutput>(input);
  }

  analyzeVacancyDrivers(input: ProviderOperationInput): Promise<AiProviderResult<VacancyDriverAnalysisOutput>> {
    return this.callStructured<VacancyDriverAnalysisOutput>(input);
  }

  explainAttritionRisk(input: ProviderOperationInput): Promise<AiProviderResult<AttritionExplanationOutput>> {
    return this.callStructured<AttritionExplanationOutput>(input);
  }

  recommendPersonnelActions(input: ProviderOperationInput): Promise<AiProviderResult<PersonnelActionRecommendationOutput>> {
    return this.callStructured<PersonnelActionRecommendationOutput>(input);
  }

  simulateScenarioExplanation(input: ProviderOperationInput): Promise<AiProviderResult<ScenarioExplanationOutput>> {
    return this.callStructured<ScenarioExplanationOutput>(input);
  }

  extractSyntheticDocumentData(input: ProviderOperationInput): Promise<AiProviderResult<SyntheticDocumentExtractionOutput>> {
    return this.callStructured<SyntheticDocumentExtractionOutput>(input);
  }

  answerAnalyticalQuestion(input: ProviderOperationInput): Promise<AiProviderResult<AnalyticalQuestionOutput>> {
    return this.callStructured<AnalyticalQuestionOutput>(input);
  }

  private async callStructured<TOutput extends { syntheticDataNotice?: string; limitations?: string[] }>(
    input: ProviderOperationInput
  ): Promise<AiProviderResult<TOutput & { syntheticDataNotice: string }>> {
    const serializedInput = JSON.stringify(
      {
        useCase: input.useCase,
        instruction: input.instruction,
        responseContract: input.responseContract,
        payload: input.payload
      },
      null,
      2
    );

    const requestPromise = this.client.responses.create({
      model: this.status.model,
      input: [
        { role: 'system', content: input.systemPrompt },
        {
          role: 'user',
          content: [
            'Dodrž responseContract a vrať pouze validní JSON bez Markdownu.',
            serializedInput
          ].join('\n\n')
        }
      ]
    });

    const response = await withTimeout(requestPromise, this.timeoutMs);
    const text = response.output_text;
    const parsed = parseJsonObject<TOutput>(text);
    const output = withSyntheticNotice(parsed);
    const tokenInputCount = response.usage?.input_tokens ?? estimateTokens(serializedInput);
    const tokenOutputCount = response.usage?.output_tokens ?? estimateTokens(JSON.stringify(output));

    return {
      provider: 'openai',
      model: this.status.model,
      output,
      tokenInputCount,
      tokenOutputCount,
      estimatedCost: estimateOpenAiCost(this.status.model, tokenInputCount, tokenOutputCount)
    };
  }
}

function parseJsonObject<TOutput>(text: string | undefined): TOutput {
  const raw = text?.trim();
  if (!raw) {
    throw new Error('OpenAI provider nevrátil žádný strukturovaný text.');
  }

  const jsonText = raw.startsWith('{') ? raw : raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
  try {
    return JSON.parse(jsonText) as TOutput;
  } catch {
    throw new Error('OpenAI provider nevrátil validní JSON výstup.');
  }
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`OpenAI požadavek překročil timeout ${timeoutMs} ms.`)), timeoutMs);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

function estimateOpenAiCost(_model: string, inputTokens: number, outputTokens: number): number {
  const estimatedUsd = (inputTokens / 1_000_000) * 0.4 + (outputTokens / 1_000_000) * 1.6;
  return Math.round(estimatedUsd * 1_000_000) / 1_000_000;
}

