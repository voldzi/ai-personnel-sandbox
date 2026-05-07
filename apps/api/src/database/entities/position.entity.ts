import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Unit } from './unit.entity';

export type PositionStatus = 'occupied' | 'vacant';

@Entity('positions')
@Index(['region', 'specialty', 'status'])
export class Position {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column({ name: 'unit_id' })
  unitId: number;

  @ManyToOne(() => Unit)
  @JoinColumn({ name: 'unit_id' })
  unit: Unit;

  @Column()
  region: string;

  @Column()
  specialty: string;

  @Column({ type: 'int' })
  requiredRankLevel: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  criticality: number;

  @Column({ type: 'int', default: 1 })
  requiredPracticeYears: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0.5 })
  replacementDifficulty: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0.5 })
  civilMarketAttractiveness: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0.5 })
  capabilityImpact: number;

  @Column({ type: 'numeric', precision: 5, scale: 2, default: 0.3 })
  attritionRiskBaseline: number;

  @Column()
  status: PositionStatus;

  @Column({ name: 'occupant_employee_id', type: 'int', nullable: true })
  occupantEmployeeId: number | null;

  @Column({ type: 'date', nullable: true })
  vacancySince: Date | null;

  @Column({ type: 'jsonb' })
  requiredCourseCodes: string[];

  @Column({ type: 'boolean' })
  missionCritical: boolean;
}
