import { Module } from '@nestjs/common';
import { ConferenceGateway } from './gateway';

@Module({
  providers: [ConferenceGateway],
})
export class ConferenceModule {}
