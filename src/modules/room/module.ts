import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IRoomRepository } from '@/core/room/repository/room';
import { RoomSchema } from '@/infra/database/postgres/schemas/room';

import { RoomController } from './controller';
import { RoomRepository } from './repository';

@Module({
  imports: [TypeOrmModule.forFeature([RoomSchema])],
  controllers: [RoomController],
  providers: [
    {
      provide: IRoomRepository,
      useClass: RoomRepository
    }
  ],
  exports: [IRoomRepository]
})
export class RoomModule {}
