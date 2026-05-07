import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ROLES_KEY } from '../auth/roles.decorator';
import { UserRole } from '../database/entities';
import { AnalyticsController } from '../analytics/analytics.controller';
import { RateLimitService } from '../auth/rate-limit.service';
import { AiController } from './ai.controller';
import { AiGatewayService } from './ai-gateway.service';
import { AI_SYSTEM_PROMPT, MANAGEMENT_BRIEFING_CONTRACT, ProviderOperationInput } from './ai.types';
import { MockAiProvider } from './mock-ai.provider';
import { OpenAiProvider } from './openai.provider';

const aggregateContext = {
  notice: 'synthetic',
  overview: {
    employeeCount: 10000,
    positionCount: 12500,
    vacantPositions: 1850,
    vacancyRate: 0.15,
    avgAttritionRisk12m: 0.41,
    criticalVacancyCount: 260
  },
  vacancy: {
    rootCauses: [{ cause: 'omezená kapacita kurzů', count: 120 }],
    topRegions: [{ region: 'Jihomoravský kraj', vacancies: 200 }],
    topSpecialties: [{ specialty: 'Kybernetická ochrana', vacancies: 90, avgCriticality: 0.72 }]
  },
  attrition: {
    summary: { highOrCriticalCount: 740, avgRisk12m: 0.41 },
    topFactors: [{ factor: 'civilní tržní atraktivita', score: 0.42 }]
  },
  career: {
    recommendations: [{ specialty: 'Kybernetická ochrana', recommendation: 'Navýšit kapacitu kurzů.', expectedEffect: 'Snížení training gap.' }],
    topSkillGaps: [{ specialty: 'Kybernetická ochrana', vacancies: 90, avgTrainingGap: 0.6 }]
  },
  capabilities: {
    threatenedCapabilities: [{ capability: 'Kybernetická obrana', avgRisk: 0.71, vacancies: 30 }],
    topCapabilityRisks: [{ name: 'Kybernetická obrana', unit: 'SYN-UNIT-1', region: 'Praha', riskScore: 0.76 }]
  }
};

class FakeRepository {
  saves: Array<Record<string, unknown>> = [];

  async save(entry: Record<string, unknown>) {
    const saved = { id: this.saves.length + 1, createdAt: new Date(), ...entry };
    this.saves.push(saved);
    return saved;
  }

  async find() {
    return [...this.saves].reverse();
  }
}

class FakeDataSource {
  repository = new FakeRepository();

  getRepository() {
    return this.repository;
  }
}

function createGateway(provider = new MockAiProvider()) {
  process.env.AI_AUDIT_ENABLED = 'true';
  process.env.AI_SYNTHETIC_ONLY = 'true';
  process.env.AI_MAX_PROMPT_CHARS = '24000';
  const dataSource = new FakeDataSource();
  const analytics = {
    getAggregatedAiContext: async () => aggregateContext
  };
  const gateway = new AiGatewayService(analytics as never, dataSource as never, new RateLimitService(), provider);
  return { gateway, dataSource };
}

describe('AI Gateway guardrails and provider abstraction', () => {
  it('odmítne požadavek bez syntheticData: true', async () => {
    const { gateway, dataSource } = createGateway();

    await assert.rejects(
      () => gateway.answerAnalyticalQuestion({ question: 'Kde hrozí riziko?', demoMode: true, userId: '00000000-0000-4000-8000-000000000001' }),
      /syntheticData/
    );

    assert.equal(dataSource.repository.saves.at(-1)?.responseStatus, 'rejected');
  });

  it('odmítne podezřelý vstup indikující reálná nebo neveřejná data', async () => {
    const { gateway, dataSource } = createGateway();

    await assert.rejects(
      () =>
        gateway.answerAnalyticalQuestion({
          question: 'Vyhodnoť ISSP export a rodné číslo skutečná osoba.',
          syntheticData: true,
          demoMode: true,
          userId: '00000000-0000-4000-8000-000000000002'
        }),
      /odmítla požadavek/
    );

    assert.equal(dataSource.repository.saves.at(-1)?.responseStatus, 'rejected');
    assert.equal(dataSource.repository.saves.at(-1)?.syntheticDataFlag, true);
  });

  it('Mock provider vrací validní strukturovaný briefing', async () => {
    const provider = new MockAiProvider();
    const operation: ProviderOperationInput = {
      systemPrompt: AI_SYSTEM_PROMPT,
      useCase: 'management-briefing',
      instruction: 'Briefing',
      payload: { aggregateContext },
      responseContract: MANAGEMENT_BRIEFING_CONTRACT
    };

    const result = await provider.generateManagementBriefing(operation);

    assert.equal(result.provider, 'mock');
    assert.equal(result.output.syntheticDataNotice.includes('syntetická'), true);
    assert.ok(result.output.topRisks.length >= 1);
    assert.ok(result.output.recommendedActions.length >= 1);
  });

  it('OpenAI provider používá server-side konfiguraci a nepublikuje API key ve statusu', () => {
    const provider = new OpenAiProvider({ apiKey: 'sk-secret-test-key', model: 'gpt-4.1-mini', timeoutMs: 1 });
    const status = JSON.stringify(provider.status);

    assert.equal(provider.status.provider, 'openai');
    assert.equal(provider.status.model, 'gpt-4.1-mini');
    assert.equal(status.includes('sk-secret-test-key'), false);
  });

  it('admin status nikdy nevrací OPENAI_API_KEY', () => {
    process.env.OPENAI_API_KEY = 'sk-secret-status-key';
    const { gateway } = createGateway();
    const status = JSON.stringify(gateway.getAdminStatus());

    assert.equal(status.includes('sk-secret-status-key'), false);
  });

  it('vytvoří auditní záznam pro úspěšné AI volání', async () => {
    const { gateway, dataSource } = createGateway();

    const response = await gateway.generateManagementBriefing({
      syntheticData: true,
      demoMode: true,
      userId: '00000000-0000-4000-8000-000000000003',
      demoSession: 'unit-test'
    });

    assert.equal(response.syntheticDataNotice.includes('syntetická'), true);
    const audit = dataSource.repository.saves.at(-1);
    assert.equal(audit?.responseStatus, 'success');
    assert.equal(audit?.useCase, 'management-briefing');
    assert.equal(typeof audit?.promptHash, 'string');
    assert.equal(String(audit?.promptHash).length, 64);
  });
});

describe('AI endpoint role metadata', () => {
  it('AI endpointy nejsou public a vyžadují ADMIN nebo DEMO_USER', () => {
    const askRoles = Reflect.getMetadata(ROLES_KEY, AiController.prototype.ask) as UserRole[];
    const briefingRoles = Reflect.getMetadata(ROLES_KEY, AiController.prototype.briefing) as UserRole[];

    assert.deepEqual(askRoles, [UserRole.ADMIN, UserRole.DEMO_USER]);
    assert.deepEqual(briefingRoles, [UserRole.ADMIN, UserRole.DEMO_USER]);
    assert.equal(askRoles.includes(UserRole.VIEWER), false);
  });

  it('VIEWER nemůže spouštět what-if scénáře podle role metadata', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AnalyticsController.prototype.runScenario) as UserRole[];

    assert.deepEqual(roles, [UserRole.ADMIN, UserRole.DEMO_USER]);
    assert.equal(roles.includes(UserRole.VIEWER), false);
  });

  it('ADMIN status endpoint je dostupný jen administrátorovi', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AiController.prototype.status) as UserRole[];

    assert.deepEqual(roles, [UserRole.ADMIN]);
  });
});
