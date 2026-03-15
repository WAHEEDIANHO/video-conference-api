import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Relation,
  UpdateDateColumn
} from 'typeorm';

import { UserSchema } from './user';

@Entity({ name: 'rooms' })
@Index('idx_rooms_creator_id', ['creatorId'])
@Index('idx_rooms_join_code', ['joinCode'], { unique: true })
@Index('idx_rooms_status', ['status'])
export class RoomSchema extends BaseEntity {
  @Column({ type: 'uuid', primary: true })
  id!: string;

  @Column('varchar', { length: 200 })
  name!: string;

  @Column('text', { nullable: true })
  description?: string;

  @Column({ name: 'creator_id', type: 'uuid' })
  creatorId!: string;

  @ManyToOne(() => UserSchema)
  @JoinColumn({ name: 'creator_id' })
  creator!: Relation<UserSchema>;

  @Column('varchar', { length: 20, name: 'join_code', unique: true })
  joinCode!: string;

  @Column('int', { name: 'max_participants', default: 500 })
  maxParticipants!: number;

  @Column('boolean', { name: 'enable_recording', default: false })
  enableRecording!: boolean;

  @Column('jsonb', { default: {} })
  settings!: Record<string, any>;

  @Column('varchar', { length: 20, default: 'active' })
  status!: 'active' | 'ended' | 'archived';

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
