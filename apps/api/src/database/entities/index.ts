export * from './attrition-risk.entity';
export * from './ai-audit-log.entity';
export * from './auth-audit-log.entity';
export * from './capability.entity';
export * from './capability-risk.entity';
export * from './course.entity';
export * from './employee.entity';
export * from './position.entity';
export * from './recruitment-campaign.entity';
export * from './scenario-simulation.entity';
export * from './specialty-profile.entity';
export * from './synthetic-document.entity';
export * from './unit.entity';
export * from './unit-capability.entity';
export * from './user.entity';
export * from './vacancy-analysis.entity';

import { AiAuditLog } from './ai-audit-log.entity';
import { AttritionRisk } from './attrition-risk.entity';
import { AuthAuditLog } from './auth-audit-log.entity';
import { Capability } from './capability.entity';
import { CapabilityRisk } from './capability-risk.entity';
import { Course } from './course.entity';
import { Employee } from './employee.entity';
import { Position } from './position.entity';
import { RecruitmentCampaign } from './recruitment-campaign.entity';
import { ScenarioSimulation } from './scenario-simulation.entity';
import { SpecialtyProfile } from './specialty-profile.entity';
import { SyntheticDocument } from './synthetic-document.entity';
import { Unit } from './unit.entity';
import { UnitCapability } from './unit-capability.entity';
import { User } from './user.entity';
import { VacancyAnalysis } from './vacancy-analysis.entity';

export const ENTITIES = [
  AiAuditLog,
  AttritionRisk,
  AuthAuditLog,
  Capability,
  CapabilityRisk,
  Course,
  Employee,
  Position,
  RecruitmentCampaign,
  ScenarioSimulation,
  SpecialtyProfile,
  SyntheticDocument,
  Unit,
  UnitCapability,
  User,
  VacancyAnalysis
];
