import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Position } from './position.entity';
import { Unit } from './unit.entity';

export type MobilityPreference = 'local' | 'regional' | 'national';
export type PerformanceBand = 'needs_support' | 'solid' | 'strong' | 'exceptional';

export interface CareerHistoryEntry {
  year: number;
  unitId: number;
  specialty: string;
  rankLevel: number;
  completedCourseCodes: string[];
  roleType: string;
}

@Entity('employees')
@Index(['region', 'specialty'])
@Index(['syntheticPersonId'])
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  syntheticPersonId: string;

  @Column()
  displayLabel: string;

  @Column({ name: 'unit_id' })
  unitId: number;

  @ManyToOne(() => Unit)
  @JoinColumn({ name: 'unit_id' })
  unit: Unit;

  @Column({ name: 'position_id', type: 'int' })
  positionId: number;

  @ManyToOne(() => Position)
  @JoinColumn({ name: 'position_id' })
  position: Position;

  @Column()
  region: string;

  @Column()
  specialty: string;

  @Column({ type: 'int' })
  rankLevel: number;

  @Column()
  ageBand: string;

  @Column({ type: 'date' })
  hireDate: Date;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  tenureYears: number;

  @Column()
  performanceBand: PerformanceBand;

  @Column()
  mobilityPreference: MobilityPreference;

  @Column({ type: 'date' })
  lastPromotionDate: Date;

  @Column({ type: 'jsonb' })
  careerHistory: CareerHistoryEntry[];

  @Column({ type: 'jsonb' })
  completedCourseCodes: string[];

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  workloadIndex: number;
}
