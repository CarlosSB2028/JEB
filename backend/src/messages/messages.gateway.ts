
import {
  WebSocketGateway,
  SubscribeMessage,
  WebSocketServer,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesService } from './messages.service';

@WebSocketGateway({ cors: { origin: '*' } })
export class MessagesGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(private messagesService: MessagesService) {}


  handleConnection(client: Socket) {
    client.on('join', (userId: number) => {
      if (userId) {
        client.join(`user_${userId}`);
      }
    });
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { senderId: number; receiverId: number; content: string },
    @ConnectedSocket() client: Socket,
  ) {
  const message = await this.messagesService.createMessage(data);
  this.server.to(`user_${data.senderId}`).to(`user_${data.receiverId}`).emit('newMessage', message);
  }
}

