import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ConferenceGateway {
  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('chatMessage')
  handleChatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; message: string; sender: string }
  ) {
    client.broadcast.to(payload.roomId).emit('chatMessage', payload);
  }

  @SubscribeMessage('draw')
  handleDraw(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; data: any }
  ) {
    client.broadcast.to(payload.roomId).emit('draw', payload);
  }
}
