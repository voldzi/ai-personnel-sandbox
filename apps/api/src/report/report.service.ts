import { Injectable } from '@nestjs/common';
import { AiGatewayService } from '../ai/ai-gateway.service';
import { AnalyticsService } from '../analytics/analytics.service';
import { SYNTHETIC_DATA_NOTICE } from '../common/constants';

@Injectable()
export class ReportService {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly aiGateway: AiGatewayService
  ) {}

  async generateManagementReport(userId?: string) {
    const [overview, vacancy, attrition, career, capability] = await Promise.all([
      this.analyticsService.getOverview(),
      this.analyticsService.getVacancyDashboard(),
      this.analyticsService.getAttritionDashboard(),
      this.analyticsService.getCareerRecommendations(),
      this.analyticsService.getCapabilityDashboard()
    ]);

    const aiNarrative = await this.aiGateway.generateManagementBriefing({
      question: 'Vytvoř stručný manažerský report se shrnutím rizik, příčin a doporučených kroků. Použij pouze agregovaná syntetická data.',
      userId,
      demoSession: 'management-report',
      syntheticData: true,
      demoMode: true
    });

    const topRisks = [
      `${overview.criticalVacancyCount} kritických neobsazených míst vyžaduje prioritizaci podle provozní kritičnosti.`,
      `${attrition.summary.highOrCriticalCount} syntetických zaměstnaneckých záznamů je ve vysokém nebo kritickém pásmu fluktuace.`,
      `Průměrný trainingGapScore u neobsazených míst je ${overview.avgTrainingGapScore}.`,
      `${capability.summary.criticalCapabilityRows} agregovaných vazeb schopností je v kritickém pásmu capability risk.`
    ];

    const rootCauses = vacancy.rootCauses
      .slice(0, 5)
      .map((cause: { cause: string; count: number }) => `${cause.cause}: ${cause.count} výskytů`);

    const recommendedActions = career.recommendations
      .slice(0, 5)
      .map((item: { recommendation: string; expectedEffect: string }) => `${item.recommendation} ${item.expectedEffect}`);

    return {
      generatedAt: new Date().toISOString(),
      provider: aiNarrative.provider,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE,
      executiveSummary: [
        SYNTHETIC_DATA_NOTICE,
        `Sandbox obsahuje ${overview.employeeCount} syntetických osob a ${overview.positionCount} služebních míst.`,
        `Aktuální míra neobsazenosti je ${overview.vacancyRate}; průměrné riziko fluktuace v horizontu 12 měsíců je ${overview.avgAttritionRisk12m}.`,
        `Nejvíce zatížená schopnost v agregaci: ${capability.byCapability[0]?.capability ?? 'není dostupné'}.`,
        'AI část reportu pracuje jen s agregovanými výstupy a slouží jako interpretační podpora.'
      ],
      aiNarrative: aiNarrative.answer.includes(SYNTHETIC_DATA_NOTICE)
        ? aiNarrative.answer
        : `${SYNTHETIC_DATA_NOTICE}\n\n${aiNarrative.answer}`,
      aiStructuredOutput: aiNarrative.structuredOutput,
      topRisks,
      rootCauses,
      capabilityImpact: capability.byCapability.slice(0, 6).map((item: { capability: string; avgRisk: number; vacancies: number }) =>
        `${item.capability}: průměrné riziko ${item.avgRisk}, neobsazených vazeb ${item.vacancies}`
      ),
      recommendedActions,
      scenarioVariants: [
        'Náborová varianta: zvýšit cílený nábor u odborností s vysokou obtížností náhrady.',
        'Výcviková varianta: navýšit kurzovou kapacitu a zkrátit čekání na certifikace.',
        'Retenční varianta: cílit opatření na syntetické skupiny s vysokým civilním tržním tahem.',
        'Prioritizační varianta: obsazovat nejdříve místa s přímým dopadem na schopnosti.'
      ],
      expectedImpact: [
        'Zacílení náboru na nejkritičtější regiony má v modelu největší dopad na pokles neobsazenosti.',
        'Navýšení kapacity kurzů snižuje trainingGapScore a podporuje interní mobilitu.',
        'Retenční program snižuje počet syntetických profilů ve vysokém rizikovém pásmu.',
        'Prioritizace obsazování snižuje capability risk u nejdůležitějších schopností.'
      ],
      limitations: [
        'Nejde o produkční ML model, pouze o transparentní scoring s dokumentovanými pravidly.',
        'Data jsou deterministická a syntetická; nepopisují žádné reálné osoby ani útvary.',
        'Výstupy nejsou automatizovaným rozhodnutím a vyžadují lidskou interpretaci.',
        'Externí AI nikdy nedostává kompletní osobní tabulky, pouze agregace.'
      ],
      sourceMetrics: {
        overview: {
          employeeCount: overview.employeeCount,
          positionCount: overview.positionCount,
          vacantPositions: overview.vacantPositions,
          vacancyRate: overview.vacancyRate,
          criticalVacancyCount: overview.criticalVacancyCount
        },
        attrition: attrition.summary,
        vacancy: vacancy.summary,
        capability: capability.summary
      }
    };
  }
}
