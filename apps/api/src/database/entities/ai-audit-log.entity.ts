import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ai_audit_log')
@Index(['useCase'])
@Index(['createdAt'])
export class AiAuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Column()
  provider: string;

  @Column()
  model: string;

  @Column({ name: 'use_case' })
  useCase: string;

  @Column({ name: 'prompt_hash' })
  promptHash: string;

  @Column({ name: 'input_summary', type: 'text' })
  inputSummary: string;

  @Column({ name: 'synthetic_data_flag', type: 'boolean', default: true })
  syntheticDataFlag: boolean;

  @Column({ name: 'demo_mode_flag', type: 'boolean', default: true })
  demoModeFlag: boolean;

  @Column({ name: 'response_status' })
  responseStatus: string;

  @Column({ name: 'token_input_count', type: 'int', nullable: true })
  tokenInputCount: number | null;

  @Column({ name: 'token_output_count', type: 'int', nullable: true })
  tokenOutputCount: number | null;

  @Column({ name: 'estimated_cost', type: 'numeric', precision: 12, scale: 6, nullable: true })
  estimatedCost: number | null;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  @Column({ name: 'demo_session', default: 'live-demo' })
  demoSession: string;

  @Column({ name: 'synthetic_data_notice', type: 'text' })
  syntheticDataNotice: string;
}
