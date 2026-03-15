import { IRepository } from '@/infra/repository/adapter';
import { RoomEntity } from '../entity/room';

export abstract class IRoomRepository extends IRepository<RoomEntity> {
  abstract findByJoinCode(joinCode: string): Promise<RoomEntity | null>;
  abstract findByCreatorId(creatorId: string): Promise<RoomEntity[]>;
}
