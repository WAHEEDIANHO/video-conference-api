import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RoomEntity } from '@/core/room/entity/room';
import { IRoomRepository } from '@/core/room/repository/room';
import { RoomSchema } from '@/infra/database/postgres/schemas/room';
import { TypeORMRepository } from '@/infra/repository/postgres/repository';

@Injectable()
export class RoomRepository extends TypeORMRepository<RoomSchema> implements IRoomRepository {
  constructor(
    @InjectRepository(RoomSchema)
    readonly repository: Repository<RoomSchema>
  ) {
    super(repository);
  }

  async findByJoinCode(joinCode: string): Promise<RoomEntity | null> {
    const schema = await this.repository.findOne({ where: { joinCode } });
    return schema ? this.toEntity(schema) : null;
  }

  async findByCreatorId(creatorId: string): Promise<RoomEntity[]> {
    const schemas = await this.repository.find({ where: { creatorId } });
    return schemas.map((schema) => this.toEntity(schema));
  }

  // Override basic methods to map between Schema and Entity if needed
  // But since RoomSchema matches RoomEntity structure mostly, we might need a mapper
  // For simplicity, assuming direct mapping or we add a mapper method

  private toEntity(schema: RoomSchema): RoomEntity {
    return new RoomEntity({
      id: schema.id,
      name: schema.name,
      description: schema.description,
      creatorId: schema.creatorId,
      joinCode: schema.joinCode,
      maxParticipants: schema.maxParticipants,
      enableRecording: schema.enableRecording,
      settings: schema.settings,
      status: schema.status,
      createdAt: schema.createdAt,
      updatedAt: schema.updatedAt
    });
  }
}
