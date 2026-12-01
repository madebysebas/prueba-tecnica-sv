import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export type UserRoleType = 'admin' | 'manager';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: ['admin', 'manager'],
  })
  role: UserRoleType;
}
