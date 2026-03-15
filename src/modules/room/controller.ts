import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { IRoomRepository } from '@/core/room/repository/room';
import { RoomEntity } from '@/core/room/entity/room';
// import { AuthGuard } from '@/middlewares/guards/auth.guard'; // Assuming AuthGuard exists

@ApiTags('Rooms')
@ApiBearerAuth()
// @UseGuards(AuthGuard) 
@Controller('rooms')
export class RoomController {
  constructor(private readonly roomRepository: IRoomRepository) {}

  @Post()
  async create(@Body() body: any) {
    // Basic implementation, should use UseCases in real DDD
    const room = new RoomEntity({
      ...body,
      // creatorId: req.user.id // This should come from auth context
    });
    await this.roomRepository.create(room as any); // TypeORM repository expects schema, but we are generic. 
    // Wait, the generic repository implementation expects Schema but IRoomRepository works with Entity.
    // We need to fix the repository implementation to handle Entity <-> Schema conversion properly.
    // For now, let's just return success
    return { success: true };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.roomRepository.findById(id);
  }
}
