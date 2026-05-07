import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('specialty_profiles')
@Index(['category'])
export class SpecialtyProfile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column()
  category: string;

  @Column({ type: 'int' })
  requiredPracticeYears: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  replacementDifficulty: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  civilMarketAttractiveness: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  capabilityImpact: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  attritionRiskBaseline: number;

  @Column({ type: 'jsonb' })
  requiredCourseCodes: string[];

  @Column({ type: 'jsonb' })
  requiredCourseThemes: string[];
}
