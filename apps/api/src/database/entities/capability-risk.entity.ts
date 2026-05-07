import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Capability } from './capability.entity';
import { Unit } from './unit.entity';

@Entity('capability_risks')
@Index(['riskScore'])
export class CapabilityRisk {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'capability_id' })
  capabilityId: number;

  @ManyToOne(() => Capability)
  @JoinColumn({ name: 'capability_id' })
  capability: Capability;

  @Column({ name: 'unit_id' })
  unitId: number;

  @ManyToOne(() => Unit)
  @JoinColumn({ name: 'unit_id' })
  unit: Unit;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  riskScore: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  readinessScore: number;

  @Column({ type: 'int' })
  vacancyCount: number;

  @Column({ type: 'int' })
  highAttritionCount: number;

  @Column({ type: 'jsonb' })
  drivers: string[];

  @Column({ type: 'timestamp' })
  computedAt: Date;
}
