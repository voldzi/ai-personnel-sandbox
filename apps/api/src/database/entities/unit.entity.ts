import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('units')
@Index(['region', 'specialty'])
export class Unit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  region: string;

  @Column()
  specialty: string;

  @Column({ type: 'int' })
  targetHeadcount: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  strategicWeight: number;
}
