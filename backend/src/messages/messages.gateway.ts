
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
    console.log('🔌 Nouveau client connecté:', client.id);
    // Expect client to send their userId after connecting
    client.on('join', (userId: number) => {
      if (userId) {
        client.join(`user_${userId}`);
        console.log(`[SOCKET] Client ${client.id} joined room user_${userId}`);
      }
    });
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { senderId: number; receiverId: number; content: string },
    @ConnectedSocket() client: Socket,
  ) {
  console.log('[SOCKET] 📩 Message reçu du client:', data);
  const message = await this.messagesService.createMessage(data);
  console.log('[SOCKET] Emitting newMessage to rooms:', `user_${data.senderId}`, `user_${data.receiverId}`);
  this.server.to(`user_${data.senderId}`).to(`user_${data.receiverId}`).emit('newMessage', message);
  }
}

