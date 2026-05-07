import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('recruitment_campaigns')
@Index(['region', 'specialty'])
export class RecruitmentCampaign {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  region: string;

  @Column()
  specialty: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  budgetCzk: number;

  @Column({ type: 'int' })
  leads: number;

  @Column({ type: 'int' })
  applicants: number;

  @Column({ type: 'int' })
  hires: number;

  @Column({ type: 'int' })
  retainedAfter12m: number;
}
