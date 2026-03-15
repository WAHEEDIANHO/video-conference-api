import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

import { MediaSoupService } from './service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MediaSoupGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly mediasoupService: MediaSoupService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() { roomId }: { roomId: string }
  ) {
    await client.join(roomId);
    const router = await this.mediasoupService.createRouter(roomId);
    return { rtpCapabilities: router.rtpCapabilities };
  }

  @SubscribeMessage('createTransport')
  async handleCreateTransport(
    @ConnectedSocket() client: Socket,
    @MessageBody() { roomId }: { roomId: string }
  ) {
    const transport = await this.mediasoupService.createWebRtcTransport(roomId);
    return {
      id: transport.id,
      iceParameters: transport.iceParameters,
      iceCandidates: transport.iceCandidates,
      dtlsParameters: transport.dtlsParameters,
    };
  }

  @SubscribeMessage('connectTransport')
  async handleConnectTransport(
    @ConnectedSocket() client: Socket,
    @MessageBody() { transportId, dtlsParameters }: { transportId: string; dtlsParameters: any }
  ) {
    await this.mediasoupService.connectTransport(transportId, dtlsParameters);
    return { success: true };
  }

  @SubscribeMessage('produce')
  async handleProduce(
    @ConnectedSocket() client: Socket,
    @MessageBody() { transportId, kind, rtpParameters, roomId }: { transportId: string; kind: any; rtpParameters: any; roomId: string }
  ) {
    const producer = await this.mediasoupService.produce(transportId, kind, rtpParameters, roomId);
    
    client.broadcast.to(roomId).emit('newProducer', {
        producerId: producer.id,
        kind: producer.kind
    });

    return { id: producer.id };
  }

  @SubscribeMessage('getProducers')
  async handleGetProducers(
    @ConnectedSocket() client: Socket,
    @MessageBody() { roomId }: { roomId: string }
  ) {
      const producers = this.mediasoupService.getProducers(roomId);
      return producers.map(p => ({ id: p.id, kind: p.kind }));
  }

  @SubscribeMessage('consume')
  async handleConsume(
    @ConnectedSocket() client: Socket,
    @MessageBody() { transportId, producerId, rtpCapabilities }: { transportId: string; producerId: string; rtpCapabilities: any }
  ) {
    const consumer = await this.mediasoupService.consume(transportId, producerId, rtpCapabilities);
    return {
      id: consumer.id,
      producerId: consumer.producerId,
      kind: consumer.kind,
      rtpParameters: consumer.rtpParameters,
    };
  }
}
