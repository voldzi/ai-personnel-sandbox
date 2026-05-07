import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Capability } from './capability.entity';
import { Unit } from './unit.entity';

@Entity('unit_capabilities')
@Index(['unitId', 'capabilityId'], { unique: true })
export class UnitCapability {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'unit_id' })
  unitId: number;

  @ManyToOne(() => Unit)
  @JoinColumn({ name: 'unit_id' })
  unit: Unit;

  @Column({ name: 'capability_id' })
  capabilityId: number;

  @ManyToOne(() => Capability)
  @JoinColumn({ name: 'capability_id' })
  capability: Capability;

  @Column({ type: 'int' })
  requiredPositions: number;

  @Column({ type: 'int' })
  occupiedPositions: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  readinessScore: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  exposureScore: number;
}
