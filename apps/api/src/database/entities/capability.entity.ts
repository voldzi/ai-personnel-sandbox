import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('capabilities')
@Index(['domain'])
export class Capability {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  name: string;

  @Column()
  domain: string;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  strategicImportance: number;
}
