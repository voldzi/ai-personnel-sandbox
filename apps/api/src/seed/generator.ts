import { DataSource } from 'typeorm';
import { calculateAttritionScore, calculateVacancyScore, recruitmentEffectivenessScore } from '../analytics/scoring';
import {
  CAPABILITY_DEFINITIONS,
  REGIONS,
  SPECIALTIES,
  SPECIALTY_CAPABILITY_MAP,
  SPECIALTY_PROFILES
} from '../common/constants';
import {
  Capability,
  CapabilityRisk,
  AttritionRisk,
  Course,
  Employee,
  Position,
  RecruitmentCampaign,
  ScenarioSimulation,
  SpecialtyProfile,
  SyntheticDocument,
  Unit,
  UnitCapability,
  VacancyAnalysis
} from '../database/entities';
import { CareerHistoryEntry, MobilityPreference, PerformanceBand } from '../database/entities/employee.entity';

const DEMO_NOW = new Date('2026-05-07T00:00:00.000Z');
const DEMO_YEAR = 2026;

interface SeedOptions {
  reset?: boolean;
  seed?: number;
  log?: (message: string) => void;
}

interface RandomTools {
  next: () => number;
  int: (min: number, max: number) => number;
  float: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
}

function createRandom(seed: number): RandomTools {
  let state = seed >>> 0;
  const next = () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
    float: (min, max) => next() * (max - min) + min,
    pick: (items) => items[Math.floor(next() * items.length)]
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function yearsAgo(years: number): Date {
  const date = new Date(DEMO_NOW);
  date.setUTCFullYear(DEMO_NOW.getUTCFullYear() - Math.floor(years));
  date.setUTCMonth(Math.max(0, DEMO_NOW.getUTCMonth() - Math.floor((years % 1) * 12)));
  return date;
}

function shuffle<T>(items: T[], random: RandomTools): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = random.int(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildCareerHistory(input: {
  employeeIndex: number;
  unitId: number;
  specialty: string;
  currentRankLevel: number;
  completedCourseCodes: string[];
  random: RandomTools;
}): CareerHistoryEntry[] {
  const roleTypes = ['specialista', 'koordinátor', 'analytik', 'vedoucí směny', 'metodik'];
  const history: CareerHistoryEntry[] = [];
  const growth = input.random.next() > 0.58 ? 1 : input.random.next() > 0.86 ? 2 : 0;
  const startRank = Math.max(1, input.currentRankLevel - growth);

  for (let offset = 4; offset >= 0; offset -= 1) {
    const year = DEMO_YEAR - offset;
    const rankLevel = Math.min(input.currentRankLevel, startRank + Math.max(0, 4 - offset - 2));
    const courseSample = input.completedCourseCodes.slice(0, Math.min(input.completedCourseCodes.length, input.random.int(0, 2)));
    history.push({
      year,
      unitId: input.unitId,
      specialty: input.specialty,
      rankLevel,
      completedCourseCodes: courseSample,
      roleType: roleTypes[(input.employeeIndex + offset) % roleTypes.length]
    });
  }

  return history;
}

async function truncateAll(dataSource: DataSource): Promise<void> {
  await dataSource.query(`
    TRUNCATE TABLE
      scenario_simulations,
      synthetic_documents,
      ai_audit_log,
      capability_risks,
      unit_capabilities,
      vacancy_analyses,
      attrition_risks,
      employees,
      positions,
      recruitment_campaigns,
      courses,
      specialty_profiles,
      capabilities,
      units
    RESTART IDENTITY CASCADE
  `);
}

export async function seedDatabase(dataSource: DataSource, options: SeedOptions = {}): Promise<void> {
  const random = createRandom(options.seed ?? Number(process.env.SEED_VALUE ?? 20260507));
  const log = options.log ?? (() => undefined);

  if (options.reset ?? true) {
    await truncateAll(dataSource);
  }

  const unitRepo = dataSource.getRepository(Unit);
  const specialtyProfileRepo = dataSource.getRepository(SpecialtyProfile);
  const capabilityRepo = dataSource.getRepository(Capability);
  const unitCapabilityRepo = dataSource.getRepository(UnitCapability);
  const capabilityRiskRepo = dataSource.getRepository(CapabilityRisk);
  const courseRepo = dataSource.getRepository(Course);
  const positionRepo = dataSource.getRepository(Position);
  const employeeRepo = dataSource.getRepository(Employee);
  const recruitmentRepo = dataSource.getRepository(RecruitmentCampaign);
  const attritionRepo = dataSource.getRepository(AttritionRisk);
  const vacancyRepo = dataSource.getRepository(VacancyAnalysis);
  const scenarioRepo = dataSource.getRepository(ScenarioSimulation);
  const documentRepo = dataSource.getRepository(SyntheticDocument);

  const specialtyProfileDefinitionsByName = new Map(SPECIALTY_PROFILES.map((profile) => [profile.name, profile]));

  log(`Creating ${REGIONS.length * SPECIALTIES.length} synthetic army units from ${SPECIALTIES.length} specialties and 14 regions.`);
  const units = await unitRepo.save(
    REGIONS.flatMap((region, regionIndex) =>
      SPECIALTIES.map((specialty, specialtyIndex) =>
        unitRepo.create({
          name: `${region} / ${specialty}`,
          region,
          specialty,
          targetHeadcount: 18 + ((regionIndex * 7 + specialtyIndex * 3) % 34),
          strategicWeight: round2(0.55 + random.next() * 0.45)
        })
      )
    ),
    { chunk: 500 }
  );

  log('Creating synthetic army course catalogue.');
  const courses = await courseRepo.save(
    SPECIALTIES.flatMap((specialty, specialtyIndex) =>
      [1, 2, 3, 4].map((level) =>
        courseRepo.create({
          code: `CRS-${String(specialtyIndex + 1).padStart(2, '0')}-${level}`,
          title: `${specialty} - ${specialtyProfileDefinitionsByName.get(specialty)?.requiredCourseThemes[level - 1] ?? `L${level}`}`,
          specialty,
          level,
          durationHours: 16 + level * 12 + (specialtyIndex % 5) * 3,
          capacityPressure: round2(0.2 + random.next() * 0.5 + (specialtyProfileDefinitionsByName.get(specialty)?.replacementDifficulty ?? 0.5) * 0.2)
        })
      )
    )
  );
  const coursesBySpecialty = new Map<string, Course[]>();
  for (const course of courses) {
    coursesBySpecialty.set(course.specialty, [...(coursesBySpecialty.get(course.specialty) ?? []), course]);
  }

  log('Creating specialty profiles and capability catalogue.');
  await specialtyProfileRepo.save(
    SPECIALTY_PROFILES.map((profile) => {
      const requiredCourseCodes = (coursesBySpecialty.get(profile.name) ?? []).map((course) => course.code);
      return specialtyProfileRepo.create({
        ...profile,
        requiredCourseCodes,
        requiredCourseThemes: profile.requiredCourseThemes
      });
    }),
    { chunk: 200 }
  );

  const capabilities = await capabilityRepo.save(
    CAPABILITY_DEFINITIONS.map((capability) => capabilityRepo.create(capability)),
    { chunk: 100 }
  );
  const capabilityByCode = new Map(capabilities.map((capability) => [capability.code, capability]));

  log('Creating 12,500 synthetic positions.');
  const positions = await positionRepo.save(
    Array.from({ length: 12_500 }, (_, index) => {
      const unit = units[(index * 37 + random.int(0, units.length - 1)) % units.length];
      const profile = specialtyProfileDefinitionsByName.get(unit.specialty);
      const specialtyCourses = coursesBySpecialty.get(unit.specialty) ?? [];
      const requiredCount = random.int(1, 3);
      const requiredCourseCodes = shuffle(specialtyCourses, random)
        .slice(0, requiredCount)
        .map((course) => course.code);
      const criticality = round2(0.18 + random.next() * 0.48 + (profile?.capabilityImpact ?? 0.5) * 0.32);

      return positionRepo.create({
        code: `POS-${String(index + 1).padStart(5, '0')}`,
        unitId: unit.id,
        region: unit.region,
        specialty: unit.specialty,
        requiredRankLevel: random.int(1, 7),
        criticality,
        requiredPracticeYears: profile?.requiredPracticeYears ?? random.int(1, 4),
        replacementDifficulty: profile?.replacementDifficulty ?? round2(random.float(0.35, 0.85)),
        civilMarketAttractiveness: profile?.civilMarketAttractiveness ?? round2(random.float(0.3, 0.85)),
        capabilityImpact: profile?.capabilityImpact ?? round2(random.float(0.4, 0.9)),
        attritionRiskBaseline: profile?.attritionRiskBaseline ?? round2(random.float(0.25, 0.45)),
        status: 'vacant',
        occupantEmployeeId: null,
        vacancySince: yearsAgo(random.float(0.05, 1.8)),
        requiredCourseCodes,
        missionCritical: criticality > 0.78 && random.next() > 0.38
      });
    }),
    { chunk: 1000 }
  );

  log('Creating unit-to-capability links.');
  const unitCapabilities = await unitCapabilityRepo.save(
    units.flatMap((unit) => {
      const mappedCodes = SPECIALTY_CAPABILITY_MAP[unit.specialty] ?? ['CAP-ADMIN'];
      return mappedCodes.map((capabilityCode) => {
        const capability = capabilityByCode.get(capabilityCode) ?? capabilities[0];
        return unitCapabilityRepo.create({
          unitId: unit.id,
          capabilityId: capability.id,
          requiredPositions: 0,
          occupiedPositions: 0,
          readinessScore: 0,
          exposureScore: 0
        });
      });
    }),
    { chunk: 1000 }
  );

  log('Creating five years of synthetic recruitment campaigns.');
  const campaigns = await recruitmentRepo.save(
    Array.from({ length: 5 }).flatMap((_, yearOffset) => {
      const year = DEMO_YEAR - 4 + yearOffset;
      return REGIONS.flatMap((region, regionIndex) =>
        Array.from({ length: 6 }).map((__, specialtyOffset) => {
          const specialty = SPECIALTIES[(regionIndex * 3 + specialtyOffset * 5 + yearOffset) % SPECIALTIES.length];
          const leads = random.int(120, 780);
          const applicants = Math.max(18, Math.round(leads * random.float(0.18, 0.46)));
          const hires = Math.max(2, Math.round(applicants * random.float(0.08, 0.28)));
          const retainedAfter12m = Math.max(1, Math.round(hires * random.float(0.62, 0.94)));

          return recruitmentRepo.create({
            name: `Kampaň ${region} ${specialty} ${year}`,
            region,
            specialty,
            startDate: new Date(`${year}-02-01T00:00:00.000Z`),
            endDate: new Date(`${year}-11-30T00:00:00.000Z`),
            budgetCzk: round2(random.float(180_000, 1_450_000)),
            leads,
            applicants,
            hires,
            retainedAfter12m
          });
        })
      );
    }),
    { chunk: 500 }
  );

  const campaignEffectiveness = new Map<string, number>();
  for (const campaign of campaigns) {
    const key = `${campaign.region}|${campaign.specialty}`;
    const score = recruitmentEffectivenessScore(campaign.hires, campaign.applicants, campaign.retainedAfter12m);
    campaignEffectiveness.set(key, round2(((campaignEffectiveness.get(key) ?? score) + score) / 2));
  }

  log('Creating 10,000 synthetic employees with five-year career histories.');
  const occupiedPositions = shuffle(positions, random).slice(0, 10_000);
  const ageBands = ['18-25', '26-35', '36-45', '46-55', '56-65'];
  const performanceBands: PerformanceBand[] = ['needs_support', 'solid', 'strong', 'exceptional'];
  const mobilityPreferences: MobilityPreference[] = ['local', 'regional', 'national'];
  const unitById = new Map(units.map((unit) => [unit.id, unit]));

  const employees = await employeeRepo.save(
    occupiedPositions.map((position, index) => {
      const specialtyCourses = coursesBySpecialty.get(position.specialty) ?? [];
      const completedCount = random.int(1, Math.min(4, specialtyCourses.length));
      const completedCourseCodes = shuffle(specialtyCourses, random)
        .slice(0, completedCount)
        .map((course) => course.code);
      if (random.next() > 0.38) {
        completedCourseCodes.push(...position.requiredCourseCodes.filter((code) => random.next() > 0.35));
      }

      const uniqueCompleted = Array.from(new Set(completedCourseCodes));
      const rankLevel = Math.max(1, Math.min(7, position.requiredRankLevel + random.int(-1, 2)));
      const tenureYears = round2(random.float(0.3, 24));
      const lastPromotionYearsAgo = Math.min(tenureYears, random.float(0.2, 8.2));
      const unit = unitById.get(position.unitId);

      return employeeRepo.create({
        syntheticPersonId: `SYN-${String(index + 1).padStart(5, '0')}`,
        displayLabel: `Synthetic employee ${String(index + 1).padStart(5, '0')}`,
        unitId: position.unitId,
        positionId: position.id,
        region: position.region,
        specialty: position.specialty,
        rankLevel,
        ageBand: ageBands[Math.min(ageBands.length - 1, Math.floor(random.next() ** 0.82 * ageBands.length))],
        hireDate: yearsAgo(tenureYears),
        tenureYears,
        performanceBand: performanceBands[Math.min(performanceBands.length - 1, Math.floor(random.next() ** 0.52 * performanceBands.length))],
        mobilityPreference: mobilityPreferences[Math.floor(random.next() * mobilityPreferences.length)],
        lastPromotionDate: yearsAgo(lastPromotionYearsAgo),
        careerHistory: buildCareerHistory({
          employeeIndex: index,
          unitId: unit?.id ?? position.unitId,
          specialty: position.specialty,
          currentRankLevel: rankLevel,
          completedCourseCodes: uniqueCompleted,
          random
        }),
        completedCourseCodes: uniqueCompleted,
        workloadIndex: round2(random.float(0.72, 1.42))
      });
    }),
    { chunk: 1000 }
  );

  for (let index = 0; index < occupiedPositions.length; index += 1) {
    occupiedPositions[index].status = 'occupied';
    occupiedPositions[index].occupantEmployeeId = employees[index].id;
    occupiedPositions[index].vacancySince = null;
  }
  await positionRepo.save(occupiedPositions, { chunk: 1000 });

  log('Computing transparent attrition risk scores.');
  const positionById = new Map(positions.map((position) => [position.id, position]));
  await attritionRepo.save(
    employees.map((employee) => {
      const position = positionById.get(employee.positionId);
      const score = calculateAttritionScore(employee, position ?? { requiredCourseCodes: [] });
      return attritionRepo.create({
        employeeId: employee.id,
        risk12m: score.risk12m,
        risk24m: score.risk24m,
        riskBand: score.riskBand,
        factors: score.factors,
        computedAt: DEMO_NOW
      });
    }),
    { chunk: 1000 }
  );

  log('Computing vacancy criticality and cause analysis.');
  const vacantPositions = positions.filter((position) => position.status === 'vacant');
  await vacancyRepo.save(
    vacantPositions.map((position) => {
      const effectiveness = campaignEffectiveness.get(`${position.region}|${position.specialty}`) ?? round2(random.float(0.24, 0.68));
      const trainingGap = round2(random.float(0.25, 0.86));
      const vacancySince = position.vacancySince ?? yearsAgo(0.5);
      const daysVacant = Math.max(7, Math.round((DEMO_NOW.getTime() - vacancySince.getTime()) / 86_400_000));
      const score = calculateVacancyScore({
        position,
        daysVacant,
        trainingGap,
        recruitmentEffectiveness: effectiveness
      });

      return vacancyRepo.create({
        positionId: position.id,
        criticalityScore: score.criticalityScore,
        rootCauses: score.rootCauses,
        daysVacant: score.daysVacant,
        trainingGapScore: score.trainingGapScore,
        recruitmentEffectivenessScore: score.recruitmentEffectivenessScore
      });
    }),
    { chunk: 1000 }
  );

  log('Computing capability readiness and risk exposure.');
  await dataSource.query(`
    WITH unit_stats AS (
      SELECT
        p.unit_id,
        COUNT(*)::int AS total_positions,
        COUNT(*) FILTER (WHERE p.status = 'occupied')::int AS occupied_positions,
        COUNT(*) FILTER (WHERE p.status = 'vacant')::int AS vacancy_count,
        COUNT(*) FILTER (WHERE ar."riskBand" IN ('high', 'critical'))::int AS high_attrition_count,
        COALESCE(AVG(ar."risk12m") FILTER (WHERE ar.id IS NOT NULL), 0)::float AS avg_attrition
      FROM positions p
      LEFT JOIN employees e ON e.position_id = p.id
      LEFT JOIN attrition_risks ar ON ar.employee_id = e.id
      GROUP BY p.unit_id
    )
    UPDATE unit_capabilities uc
    SET
      "requiredPositions" = unit_stats.total_positions,
      "occupiedPositions" = unit_stats.occupied_positions,
      "readinessScore" = ROUND((LEAST(1, GREATEST(0, (unit_stats.occupied_positions::numeric / NULLIF(unit_stats.total_positions, 0)) * (1 - unit_stats.avg_attrition * 0.35))))::numeric, 2),
      "exposureScore" = ROUND((LEAST(1, GREATEST(0, (unit_stats.vacancy_count::numeric / NULLIF(unit_stats.total_positions, 0)) * 0.62 + unit_stats.avg_attrition * 0.38)))::numeric, 2)
    FROM unit_stats
    WHERE uc.unit_id = unit_stats.unit_id
  `);

  await capabilityRiskRepo.clear();
  await dataSource.query(`
    INSERT INTO capability_risks (
      capability_id,
      unit_id,
      "riskScore",
      "readinessScore",
      "vacancyCount",
      "highAttritionCount",
      drivers,
      "computedAt"
    )
    SELECT
      uc.capability_id,
      uc.unit_id,
      ROUND((LEAST(1, GREATEST(
        0,
        (1 - uc."readinessScore") * 0.62 +
        uc."exposureScore" * 0.25 +
        c."strategicImportance" * 0.17 +
        LEAST(1, GREATEST(0, (uc."requiredPositions" - uc."occupiedPositions")::numeric / 12)) * 0.16
      )))::numeric, 2) AS "riskScore",
      uc."readinessScore",
      GREATEST(0, uc."requiredPositions" - uc."occupiedPositions")::int AS "vacancyCount",
      COALESCE(high_risk.high_attrition_count, 0)::int AS "highAttritionCount",
      to_jsonb(array_remove(ARRAY[
        CASE WHEN GREATEST(0, uc."requiredPositions" - uc."occupiedPositions") >= 4 THEN 'Neobsazenost omezuje schopnost' END,
        CASE WHEN COALESCE(high_risk.high_attrition_count, 0) >= 4 THEN 'Vysoká koncentrace fluktuačního rizika' END,
        CASE WHEN uc."readinessScore" < 0.72 THEN 'Snížená personální připravenost' END,
        CASE WHEN c."strategicImportance" > 0.9 THEN 'Strategicky významná schopnost' END
      ], NULL)) AS drivers,
      $1::timestamp AS "computedAt"
    FROM unit_capabilities uc
    JOIN capabilities c ON c.id = uc.capability_id
    LEFT JOIN LATERAL (
      SELECT COUNT(*) FILTER (WHERE ar."riskBand" IN ('high', 'critical'))::int AS high_attrition_count
      FROM positions p
      LEFT JOIN employees e ON e.position_id = p.id
      LEFT JOIN attrition_risks ar ON ar.employee_id = e.id
      WHERE p.unit_id = uc.unit_id
    ) high_risk ON true
  `, [DEMO_NOW]);

  log('Creating synthetic source documents for document intelligence demo.');
  await documentRepo.save(buildSyntheticDocuments({ random, vacantPositions, campaigns }), { chunk: 250 });

  await scenarioRepo.save(
    scenarioRepo.create({
      name: 'Baseline demo scenario',
      parameters: {
        trainingCapacityIncreasePct: 0,
        recruitmentBudgetIncreasePct: 0,
        retentionProgramReachPct: 0,
        mobilityProgramReachPct: 0,
        priorityShiftPct: 0,
        targetSpecialty: 'všechny odbornosti'
      },
      results: {
        projectedVacancyRate: round2(vacantPositions.length / positions.length),
        projectedHighRiskEmployees: 0,
        expectedFilledPositions: 0,
        projectedCapabilityRiskReduction: 0
      }
    })
  );

  log('Synthetic seed completed.');
}

function buildSyntheticDocuments(input: {
  random: RandomTools;
  vacantPositions: Position[];
  campaigns: RecruitmentCampaign[];
}): SyntheticDocument[] {
  const documentRepoLike = { create: (document: Partial<SyntheticDocument>) => document as SyntheticDocument };
  const types = [
    'služební hodnocení',
    'hlášení útvaru',
    'požadavek na doplnění osob',
    'přehled kurzů',
    'náborový report'
  ];

  return Array.from({ length: 36 }, (_, index) => {
    const specialty = input.random.pick(SPECIALTIES);
    const profile = SPECIALTY_PROFILES.find((item) => item.name === specialty) ?? SPECIALTY_PROFILES[0];
    const region = input.random.pick(REGIONS);
    const type = types[index % types.length];
    const vacancy = input.vacantPositions[(index * 19) % input.vacantPositions.length];
    const campaign = input.campaigns[(index * 11) % input.campaigns.length];
    const issue = input.random.pick([
      'nedostatek certifikovaných specialistů',
      'dlouhá doba přípravy náhrady',
      'konkurence civilního trhu',
      'omezená kapacita kurzů',
      'regionální nerovnováha obsazení'
    ]);
    const measure = input.random.pick([
      'navýšit kapacitu kurzů',
      'přesměrovat náborovou kampaň',
      'spustit retenční rozhovory',
      'dočasně přesunout specialisty mezi regiony',
      'prioritizovat obsazení mission-critical míst'
    ]);

    return documentRepoLike.create({
      title: `SYN-DOC-${String(index + 1).padStart(3, '0')} ${type} ${region}`,
      documentType: type,
      content: [
        'Syntetický demonstrační dokument. Neobsahuje reálné osoby ani reálné útvary.',
        `Typ dokumentu: ${type}.`,
        `Region: ${region}. Odbornost: ${specialty}. Kategorie: ${profile.category}.`,
        `Zjištění: ${issue}. Požadovaná praxe ${profile.requiredPracticeYears} roky, obtížnost náhrady ${profile.replacementDifficulty}, dopad na schopnosti ${profile.capabilityImpact}.`,
        `Referenční syntetické místo: ${vacancy?.code ?? 'POS-SYN'}; náborová kampaň: ${campaign?.name ?? 'syntetická kampaň'}.`,
        `Navržené opatření: ${measure}.`
      ].join('\n'),
      extractedJson: null
    });
  });
}
