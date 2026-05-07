import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SYNTHETIC_DATA_NOTICE } from '../common/constants';
import { ScenarioSimulation } from '../database/entities';

export interface ScenarioParameters {
  trainingCapacityIncreasePct?: number;
  courseCapacityIncreasePct?: number;
  specialtyRecruitmentIncreasePct?: number;
  recruitmentBudgetIncreasePct?: number;
  retentionProgramReachPct?: number;
  mobilityProgramReachPct?: number;
  priorityShiftPct?: number;
  targetSpecialty?: string;
}

const toNumber = (value: unknown): number => Number(value ?? 0);
const round2 = (value: number): number => Math.round(value * 100) / 100;
const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));

@Injectable()
export class AnalyticsService {
  constructor(private readonly dataSource: DataSource) {}

  async getOverview() {
    const [counts] = await this.dataSource.query(`
      SELECT
        (SELECT COUNT(*) FROM employees)::int AS "employeeCount",
        (SELECT COUNT(*) FROM positions)::int AS "positionCount",
        (SELECT COUNT(*) FROM positions WHERE status = 'vacant')::int AS "vacantPositions",
        (SELECT COUNT(*) FROM units)::int AS "unitCount",
        (SELECT COUNT(*) FROM courses)::int AS "courseCount",
        COALESCE((SELECT ROUND(AVG("risk12m")::numeric, 2) FROM attrition_risks), 0)::float AS "avgAttritionRisk12m",
        COALESCE((SELECT ROUND(AVG("risk24m")::numeric, 2) FROM attrition_risks), 0)::float AS "avgAttritionRisk24m",
        (SELECT COUNT(*) FROM vacancy_analyses WHERE "criticalityScore" >= 0.7)::int AS "criticalVacancyCount",
        COALESCE((SELECT ROUND(AVG("trainingGapScore")::numeric, 2) FROM vacancy_analyses), 0)::float AS "avgTrainingGapScore"
    `);

    const regionSummary = await this.dataSource.query(`
      SELECT
        region,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'vacant')::int AS vacant,
        ROUND((COUNT(*) FILTER (WHERE status = 'vacant')::numeric / NULLIF(COUNT(*), 0)), 2)::float AS "vacancyRate"
      FROM positions
      GROUP BY region
      ORDER BY vacant DESC, region ASC
    `);

    const specialtySummary = await this.dataSource.query(`
      SELECT
        specialty,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'vacant')::int AS vacant,
        ROUND((COUNT(*) FILTER (WHERE status = 'vacant')::numeric / NULLIF(COUNT(*), 0)), 2)::float AS "vacancyRate"
      FROM positions
      GROUP BY specialty
      ORDER BY vacant DESC, specialty ASC
      LIMIT 10
    `);

    const vacancyRate = round2(toNumber(counts.vacantPositions) / Math.max(1, toNumber(counts.positionCount)));

    return {
      ...counts,
      vacancyRate,
      regionSummary,
      specialtySummary,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getVacancyDashboard() {
    const [summary] = await this.dataSource.query(`
      SELECT
        COUNT(*)::int AS "vacantPositions",
        COALESCE(ROUND(AVG("criticalityScore")::numeric, 2), 0)::float AS "avgCriticalityScore",
        COALESCE(ROUND(AVG("daysVacant")::numeric, 0), 0)::int AS "avgDaysVacant",
        COALESCE(ROUND(AVG("recruitmentEffectivenessScore")::numeric, 2), 0)::float AS "avgRecruitmentEffectiveness"
      FROM vacancy_analyses
    `);

    const byRegion = await this.dataSource.query(`
      SELECT
        p.region,
        COUNT(*)::int AS vacancies,
        ROUND(AVG(v."criticalityScore")::numeric, 2)::float AS "avgCriticality",
        ROUND(AVG(v."daysVacant")::numeric, 0)::int AS "avgDaysVacant"
      FROM vacancy_analyses v
      JOIN positions p ON p.id = v.position_id
      GROUP BY p.region
      ORDER BY vacancies DESC, "avgCriticality" DESC
    `);

    const bySpecialty = await this.dataSource.query(`
      SELECT
        p.specialty,
        COUNT(*)::int AS vacancies,
        ROUND(AVG(v."criticalityScore")::numeric, 2)::float AS "avgCriticality",
        ROUND(AVG(v."trainingGapScore")::numeric, 2)::float AS "avgTrainingGap"
      FROM vacancy_analyses v
      JOIN positions p ON p.id = v.position_id
      GROUP BY p.specialty
      ORDER BY "avgCriticality" DESC, vacancies DESC
      LIMIT 12
    `);

    const topCriticalVacancies = await this.dataSource.query(`
      SELECT
        p.code,
        p.region,
        p.specialty,
        p."requiredRankLevel",
        p."missionCritical",
        v."criticalityScore",
        v."daysVacant",
        v."rootCauses"
      FROM vacancy_analyses v
      JOIN positions p ON p.id = v.position_id
      ORDER BY v."criticalityScore" DESC, v."daysVacant" DESC
      LIMIT 20
    `);

    const rootCauses = await this.getRootCauseCounts();

    return {
      summary,
      byRegion,
      bySpecialty,
      rootCauses,
      topCriticalVacancies,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getAttritionDashboard() {
    const [summary] = await this.dataSource.query(`
      SELECT
        COUNT(*)::int AS employees,
        COUNT(*) FILTER (WHERE "riskBand" IN ('high', 'critical'))::int AS "highOrCriticalCount",
        COALESCE(ROUND(AVG("risk12m")::numeric, 2), 0)::float AS "avgRisk12m",
        COALESCE(ROUND(AVG("risk24m")::numeric, 2), 0)::float AS "avgRisk24m"
      FROM attrition_risks
    `);

    const riskBands = await this.dataSource.query(`
      SELECT "riskBand" AS band, COUNT(*)::int AS count
      FROM attrition_risks
      GROUP BY "riskBand"
      ORDER BY CASE "riskBand" WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END
    `);

    const byRegion = await this.dataSource.query(`
      SELECT
        e.region,
        COUNT(*)::int AS employees,
        COUNT(*) FILTER (WHERE ar."riskBand" IN ('high', 'critical'))::int AS "highOrCritical",
        ROUND(AVG(ar."risk12m")::numeric, 2)::float AS "avgRisk12m"
      FROM attrition_risks ar
      JOIN employees e ON e.id = ar.employee_id
      GROUP BY e.region
      ORDER BY "highOrCritical" DESC, "avgRisk12m" DESC
    `);

    const bySpecialty = await this.dataSource.query(`
      SELECT
        e.specialty,
        COUNT(*)::int AS employees,
        COUNT(*) FILTER (WHERE ar."riskBand" IN ('high', 'critical'))::int AS "highOrCritical",
        ROUND(AVG(ar."risk12m")::numeric, 2)::float AS "avgRisk12m"
      FROM attrition_risks ar
      JOIN employees e ON e.id = ar.employee_id
      GROUP BY e.specialty
      ORDER BY "avgRisk12m" DESC, "highOrCritical" DESC
      LIMIT 12
    `);

    const topFactors = await this.dataSource.query(`
      SELECT factor, ROUND(AVG(value::numeric)::numeric, 2)::float AS score
      FROM attrition_risks ar,
      LATERAL jsonb_each_text(ar.factors) AS factors(factor, value)
      GROUP BY factor
      ORDER BY score DESC
    `);

    const syntheticSample = await this.dataSource.query(`
      SELECT
        e."syntheticPersonId",
        e.region,
        e.specialty,
        e."rankLevel",
        ar."risk12m",
        ar."risk24m",
        ar."riskBand",
        ar.factors
      FROM attrition_risks ar
      JOIN employees e ON e.id = ar.employee_id
      ORDER BY ar."risk12m" DESC
      LIMIT 15
    `);

    return {
      summary,
      riskBands,
      byRegion,
      bySpecialty,
      topFactors,
      syntheticSample,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getCareerRecommendations() {
    const topSkillGaps = await this.dataSource.query(`
      SELECT
        p.specialty,
        COUNT(*)::int AS vacancies,
        ROUND(AVG(v."trainingGapScore")::numeric, 2)::float AS "avgTrainingGap",
        ROUND(AVG(v."criticalityScore")::numeric, 2)::float AS "avgVacancyCriticality"
      FROM vacancy_analyses v
      JOIN positions p ON p.id = v.position_id
      GROUP BY p.specialty
      ORDER BY "avgTrainingGap" DESC, "avgVacancyCriticality" DESC
      LIMIT 10
    `);

    const stagnation = await this.dataSource.query(`
      SELECT
        e.specialty,
        COUNT(*)::int AS employees,
        ROUND(AVG((ar.factors ->> 'careerStagnation')::numeric)::numeric, 2)::float AS "avgCareerStagnationFactor",
        COUNT(*) FILTER (WHERE (ar.factors ->> 'careerStagnation')::numeric >= 0.11)::int AS "stagnatingEmployees"
      FROM attrition_risks ar
      JOIN employees e ON e.id = ar.employee_id
      GROUP BY e.specialty
      ORDER BY "stagnatingEmployees" DESC, "avgCareerStagnationFactor" DESC
      LIMIT 10
    `);

    const recommendedCourses = await this.dataSource.query(`
      WITH gap_specialties AS (
        SELECT p.specialty, AVG(v."trainingGapScore") AS gap
        FROM vacancy_analyses v
        JOIN positions p ON p.id = v.position_id
        GROUP BY p.specialty
      )
      SELECT
        c.code,
        c.title,
        c.specialty,
        c.level,
        c."durationHours",
        ROUND(gs.gap::numeric, 2)::float AS "gapScore",
        c."capacityPressure"
      FROM courses c
      JOIN gap_specialties gs ON gs.specialty = c.specialty
      ORDER BY gs.gap DESC, c."capacityPressure" DESC, c.level DESC
      LIMIT 15
    `);

    const recommendations = topSkillGaps.slice(0, 6).map((item: Record<string, unknown>) => ({
      specialty: item.specialty,
      recommendation: `Navýšit kapacitu kurzů a interní mobilitu pro odbornost ${item.specialty}.`,
      expectedEffect: 'Snížení trainingGapScore a rychlejší obsazení kritických míst.',
      priorityScore: round2(toNumber(item.avgTrainingGap) * 0.58 + toNumber(item.avgVacancyCriticality) * 0.42)
    }));

    return {
      topSkillGaps,
      stagnation,
      recommendedCourses,
      recommendations,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getCapabilityDashboard() {
    const [summary] = await this.dataSource.query(`
      SELECT
        COUNT(*)::int AS "capabilityRiskRows",
        COALESCE(ROUND(AVG("riskScore")::numeric, 2), 0)::float AS "avgCapabilityRisk",
        COUNT(*) FILTER (WHERE "riskScore" >= 0.7)::int AS "criticalCapabilityRows",
        COALESCE(ROUND(AVG("readinessScore")::numeric, 2), 0)::float AS "avgReadiness"
      FROM capability_risks
    `);

    const topCapabilityRisks = await this.dataSource.query(`
      SELECT
        c.code,
        c.name,
        c.domain,
        u.name AS unit,
        u.region,
        u.specialty,
        cr."riskScore",
        cr."readinessScore",
        cr."vacancyCount",
        cr."highAttritionCount",
        cr.drivers
      FROM capability_risks cr
      JOIN capabilities c ON c.id = cr.capability_id
      JOIN units u ON u.id = cr.unit_id
      ORDER BY cr."riskScore" DESC, cr."vacancyCount" DESC
      LIMIT 20
    `);

    const byCapability = await this.dataSource.query(`
      SELECT
        c.name AS capability,
        c.domain,
        ROUND(AVG(cr."riskScore")::numeric, 2)::float AS "avgRisk",
        ROUND(AVG(cr."readinessScore")::numeric, 2)::float AS "avgReadiness",
        SUM(cr."vacancyCount")::int AS vacancies,
        SUM(cr."highAttritionCount")::int AS "highAttrition"
      FROM capability_risks cr
      JOIN capabilities c ON c.id = cr.capability_id
      GROUP BY c.name, c.domain
      ORDER BY "avgRisk" DESC, vacancies DESC
    `);

    const byRegion = await this.dataSource.query(`
      SELECT
        u.region,
        ROUND(AVG(cr."riskScore")::numeric, 2)::float AS "avgRisk",
        SUM(cr."vacancyCount")::int AS vacancies,
        SUM(cr."highAttritionCount")::int AS "highAttrition"
      FROM capability_risks cr
      JOIN units u ON u.id = cr.unit_id
      GROUP BY u.region
      ORDER BY "avgRisk" DESC, vacancies DESC
    `);

    return {
      summary,
      topCapabilityRisks,
      byCapability,
      byRegion,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getGeneralBriefing() {
    const [overview, vacancy, attrition, career, capabilities] = await Promise.all([
      this.getOverview(),
      this.getVacancyDashboard(),
      this.getAttritionDashboard(),
      this.getCareerRecommendations(),
      this.getCapabilityDashboard()
    ]);

    const riskySpecialties = await this.dataSource.query(`
      SELECT
        p.specialty,
        sp.category,
        COUNT(*) FILTER (WHERE p.status = 'vacant')::int AS vacancies,
        ROUND(AVG(ar."risk12m")::numeric, 2)::float AS "avgAttritionRisk",
        ROUND(AVG(p."replacementDifficulty")::numeric, 2)::float AS "replacementDifficulty",
        ROUND(AVG(p."capabilityImpact")::numeric, 2)::float AS "capabilityImpact",
        ROUND((
          (COUNT(*) FILTER (WHERE p.status = 'vacant')::numeric / NULLIF(COUNT(*), 0)) * 0.28 +
          COALESCE(AVG(ar."risk12m"), 0) * 0.24 +
          AVG(p."replacementDifficulty") * 0.2 +
          AVG(p."capabilityImpact") * 0.28
        )::numeric, 2)::float AS "riskScore"
      FROM positions p
      JOIN specialty_profiles sp ON sp.name = p.specialty
      LEFT JOIN employees e ON e.position_id = p.id
      LEFT JOIN attrition_risks ar ON ar.employee_id = e.id
      GROUP BY p.specialty, sp.category
      ORDER BY "riskScore" DESC, vacancies DESC
      LIMIT 8
    `);

    const riskyRegions = await this.dataSource.query(`
      WITH position_region AS (
        SELECT
          p.region,
          COUNT(*) FILTER (WHERE p.status = 'vacant')::int AS vacancies,
          COUNT(*) FILTER (WHERE ar."riskBand" IN ('high', 'critical'))::int AS "highAttrition",
          (COUNT(*) FILTER (WHERE p.status = 'vacant')::numeric / NULLIF(COUNT(*), 0)) AS vacancy_rate,
          (COUNT(*) FILTER (WHERE ar."riskBand" IN ('high', 'critical') )::numeric / NULLIF(COUNT(ar.id), 0)) AS attrition_rate
        FROM positions p
        LEFT JOIN employees e ON e.position_id = p.id
        LEFT JOIN attrition_risks ar ON ar.employee_id = e.id
        GROUP BY p.region
      ),
      capability_region AS (
        SELECT
          u.region,
          ROUND(AVG(cr."riskScore")::numeric, 2)::float AS "avgCapabilityRisk"
        FROM capability_risks cr
        JOIN units u ON u.id = cr.unit_id
        GROUP BY u.region
      )
      SELECT
        pr.region,
        pr.vacancies,
        pr."highAttrition",
        cr."avgCapabilityRisk",
        ROUND((
          COALESCE(pr.vacancy_rate, 0) * 0.35 +
          COALESCE(pr.attrition_rate, 0) * 0.25 +
          COALESCE(cr."avgCapabilityRisk", 0) * 0.4
        )::numeric, 2)::float AS "riskScore"
      FROM position_region pr
      LEFT JOIN capability_region cr ON cr.region = pr.region
      ORDER BY "riskScore" DESC, vacancies DESC
    `);

    const topPersonnelRisks = [
      `${overview.criticalVacancyCount} kritických neobsazených míst s přímým dopadem na schopnosti.`,
      `${attrition.summary.highOrCriticalCount} syntetických profilů ve vysokém nebo kritickém fluktuačním pásmu.`,
      `Nejčastější příčina neobsazenosti: ${vacancy.rootCauses[0]?.cause ?? 'nedostatek kvalifikace'}.`,
      `Nejrizikovější odbornost: ${riskySpecialties[0]?.specialty ?? 'není dostupné'}.`,
      `Nejvíce ohrožená schopnost: ${capabilities.byCapability[0]?.capability ?? 'není dostupné'}.`
    ];

    const recommendedMeasures = [
      `Prioritizovat obsazení odbornosti ${riskySpecialties[0]?.specialty ?? 'kritické odbornosti'} v regionech s nejvyšším capability risk.`,
      'Navýšit kapacitu kurzů pro odbornosti s vysokou obtížností náhrady.',
      'Spustit retenční rozhovory u syntetických skupin s vysokým civilním tržním tahem.',
      'Dočasně přesunout specialisty mezi regiony tam, kde to sníží capability risk.',
      'Přesměrovat náborový rozpočet na odbornosti s přímým dopadem na velení, spojení, kyber a letectvo.'
    ];

    const simulatedImpact = {
      expectedFilledPositions: Math.round(toNumber(overview.vacantPositions) * 0.13),
      highRiskReduction: Math.round(toNumber(attrition.summary.highOrCriticalCount) * 0.09),
      capabilityRiskReductionPct: 7,
      caveat: 'Simulovaný dopad vychází z transparentního lineárního demo modelu, ne z produkční predikce.'
    };

    return {
      generatedAt: new Date().toISOString(),
      overview,
      topPersonnelRisks,
      topCapabilityRisks: capabilities.topCapabilityRisks.slice(0, 5),
      threatenedCapabilities: capabilities.byCapability.slice(0, 5),
      riskySpecialties,
      riskyRegions,
      recommendedMeasures,
      simulatedImpact,
      careerRecommendations: career.recommendations.slice(0, 5),
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async runScenario(parameters: ScenarioParameters = {}) {
    const overview = await this.getOverview();
    const attrition = await this.getAttritionDashboard();
    const capability = await this.getCapabilityDashboard();

    const training = clamp(toNumber(parameters.trainingCapacityIncreasePct ?? parameters.courseCapacityIncreasePct) / 100, 0, 1);
    const specialtyRecruitment = clamp(toNumber(parameters.specialtyRecruitmentIncreasePct) / 100, 0, 1);
    const recruitment = clamp(toNumber(parameters.recruitmentBudgetIncreasePct) / 100, 0, 1);
    const retention = clamp(toNumber(parameters.retentionProgramReachPct) / 100, 0, 1);
    const mobility = clamp(toNumber(parameters.mobilityProgramReachPct) / 100, 0, 1);
    const priority = clamp(toNumber(parameters.priorityShiftPct) / 100, 0, 1);
    const targetSpecialty = parameters.targetSpecialty?.trim() || 'všechny odbornosti';

    const currentVacancyRate = toNumber(overview.vacancyRate);
    const currentVacancies = toNumber(overview.vacantPositions);
    const currentHighRisk = toNumber(attrition.summary.highOrCriticalCount);
    const currentCapabilityRisk = toNumber(capability.summary.avgCapabilityRisk);

    const vacancyReduction = clamp(recruitment * 0.22 + specialtyRecruitment * 0.18 + training * 0.14 + mobility * 0.12 + priority * 0.1, 0, 0.52);
    const attritionReduction = clamp(retention * 0.32 + training * 0.08 + mobility * 0.08 + priority * 0.04, 0, 0.42);
    const capabilityRiskReduction = clamp(priority * 0.22 + mobility * 0.16 + training * 0.1 + specialtyRecruitment * 0.08, 0, 0.34);
    const filledPositions = Math.round(currentVacancies * vacancyReduction);

    const results = {
      projectedVacancyRate: round2(currentVacancyRate * (1 - vacancyReduction)),
      projectedVacancies: Math.max(0, currentVacancies - filledPositions),
      expectedFilledPositions: filledPositions,
      projectedHighRiskEmployees: Math.round(currentHighRisk * (1 - attritionReduction)),
      highRiskEmployeesReducedBy: Math.round(currentHighRisk * attritionReduction),
      projectedCapabilityRisk: round2(currentCapabilityRisk * (1 - capabilityRiskReduction)),
      capabilityRiskReductionPct: Math.round(capabilityRiskReduction * 100),
      targetSpecialty,
      sideEffects: [
        mobility > 0.35 ? 'Vyšší přesuny osob mohou dočasně snížit stabilitu zdrojových regionů.' : 'Přesuny osob jsou v modelu v kontrolovaném rozsahu.',
        priority > 0.4 ? 'Silná priorita obsazování může odložit méně kritické požadavky.' : 'Priorita obsazování drží vyvážené portfolio rizik.',
        training > 0.45 ? 'Navýšení kurzů vyžaduje instruktory a může zatížit výcviková centra.' : 'Kurzová kapacita je navýšena bez extrémního tlaku na instruktory.'
      ],
      assumptions: 'Transparentní demo scoring: dopady jsou lineární a používají pouze agregovaná syntetická data.'
    };

    const saved = await this.dataSource.getRepository(ScenarioSimulation).save({
      name: `Scenario ${new Date().toISOString()}`,
      parameters: {
        trainingCapacityIncreasePct: Math.round(training * 100),
        specialtyRecruitmentIncreasePct: Math.round(specialtyRecruitment * 100),
        recruitmentBudgetIncreasePct: Math.round(recruitment * 100),
        retentionProgramReachPct: Math.round(retention * 100),
        mobilityProgramReachPct: Math.round(mobility * 100),
        priorityShiftPct: Math.round(priority * 100),
        targetSpecialty
      },
      results
    });

    return {
      id: saved.id,
      parameters: saved.parameters,
      results,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getScenarioHistory() {
    const history = await this.dataSource.getRepository(ScenarioSimulation).find({
      order: { createdAt: 'DESC' },
      take: 10
    });

    return {
      history,
      syntheticDataNotice: SYNTHETIC_DATA_NOTICE
    };
  }

  async getAggregatedAiContext() {
    const [overview, vacancy, attrition, career, capability] = await Promise.all([
      this.getOverview(),
      this.getVacancyDashboard(),
      this.getAttritionDashboard(),
      this.getCareerRecommendations(),
      this.getCapabilityDashboard()
    ]);

    return {
      notice: SYNTHETIC_DATA_NOTICE,
      overview: {
        employeeCount: overview.employeeCount,
        positionCount: overview.positionCount,
        vacantPositions: overview.vacantPositions,
        vacancyRate: overview.vacancyRate,
        avgAttritionRisk12m: overview.avgAttritionRisk12m,
        avgAttritionRisk24m: overview.avgAttritionRisk24m,
        criticalVacancyCount: overview.criticalVacancyCount
      },
      vacancy: {
        summary: vacancy.summary,
        topRegions: vacancy.byRegion.slice(0, 5),
        topSpecialties: vacancy.bySpecialty.slice(0, 5),
        rootCauses: vacancy.rootCauses.slice(0, 6)
      },
      attrition: {
        summary: attrition.summary,
        riskBands: attrition.riskBands,
        topFactors: attrition.topFactors.slice(0, 6),
        topRegions: attrition.byRegion.slice(0, 5)
      },
      career: {
        topSkillGaps: career.topSkillGaps.slice(0, 5),
        recommendations: career.recommendations.slice(0, 5)
      },
      capabilities: {
        summary: capability.summary,
        topCapabilityRisks: capability.topCapabilityRisks.slice(0, 8),
        threatenedCapabilities: capability.byCapability.slice(0, 8),
        topRegions: capability.byRegion.slice(0, 5)
      }
    };
  }

  private async getRootCauseCounts() {
    return this.dataSource.query(`
      SELECT cause, COUNT(*)::int AS count
      FROM vacancy_analyses v,
      LATERAL jsonb_array_elements_text(v."rootCauses") AS causes(cause)
      GROUP BY cause
      ORDER BY count DESC, cause ASC
    `);
  }
}
