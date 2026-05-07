import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Position } from './position.entity';

@Entity('vacancy_analyses')
@Index(['criticalityScore'])
export class VacancyAnalysis {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'position_id' })
  positionId: number;

  @ManyToOne(() => Position)
  @JoinColumn({ name: 'position_id' })
  position: Position;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  criticalityScore: number;

  @Column({ type: 'jsonb' })
  rootCauses: string[];

  @Column({ type: 'int' })
  daysVacant: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  trainingGapScore: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  recruitmentEffectivenessScore: number;
}
