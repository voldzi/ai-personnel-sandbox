import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('courses')
@Index(['specialty', 'level'])
export class Course {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column()
  title: string;

  @Column()
  specialty: string;

  @Column({ type: 'int' })
  level: number;

  @Column({ type: 'int' })
  durationHours: number;

  @Column({ type: 'numeric', precision: 5, scale: 2 })
  capacityPressure: number;
}
