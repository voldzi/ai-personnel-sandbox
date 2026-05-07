import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Employee } from './employee.entity';

export type AttritionRiskBand = 'low' | 'medium' | 'high' | 'critical';

@Entity('attrition_risks')
@Index(['riskBand'])
export class AttritionRisk {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'employee_id' })
  employeeId: number;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  risk12m: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  risk24m: number;

  @Column()
  riskBand: AttritionRiskBand;

  @Column({ type: 'jsonb' })
  factors: Record<string, number>;

  @Column({ type: 'timestamp' })
  computedAt: Date;
}
