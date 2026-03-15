import { Module } from '@nestjs/common';

import { MediaSoupGateway } from './gateway';
import { MediaSoupService } from './service';

@Module({
  providers: [MediaSoupService, MediaSoupGateway],
  exports: [MediaSoupService]
})
export class MediaSoupModule {}
