import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessageDTO } from './message.model';
import { UserDTO } from 'src/users/user.model';
import { get } from 'axios';

@Controller('messages')
export class MessagesController {
    constructor(
        private readonly messagesService: MessagesService,
    ) {}

    @Get()
    async findAll(): Promise<MessageDTO[] | null> {
        const messages = await this.messagesService.findAll();
        if (!messages) return null;
        return messages.map((msg: any) => ({
            id: msg.id,
            content: msg.content,
            senderId: msg.senderId,
            receiverId: msg.receiverId,
            timestamp: msg.timestamp,
        } as MessageDTO));
    }

    @Get(':id')
    async findOne(@Param('id') id: number): Promise<MessageDTO | null> {
        const msg = await this.messagesService.findOne(id);
        if (!msg) return null;
        return {
            id: msg.id,
            content: msg.content,
            senderId: msg.sender.id,
            receiverId: msg.receiver.id,
            timestamp: msg.createdAt,
        } as MessageDTO;
    }

    @Get('convs/:id')
    async getConversationPartners(@Param('id') id: number): Promise<UserDTO[]> {
        const users = await this.messagesService.getConversationPartners(id);
        return users.map((user: any) => ({
            id: user.id,
            username: user.username,
            email: user.email,
            password: user.password ?? '',
            name: user.name ?? '',
            role: user.role ?? '',
        } as UserDTO));
    }

    @Get('user/:id')
    async findByUser(@Param('id') id: number): Promise<MessageDTO[]> {
    const msgs = await this.messagesService.findByUser(id);
    return msgs.map((msg) => ({
        id: msg.id,
        content: msg.content,
        senderId: msg.sender?.id ?? msg.sender,
        receiverId: msg.receiver?.id ?? msg.receiver,
        timestamp: msg.createdAt,
    } as MessageDTO));
    }

    @Get('conversation/:id1/:id2')
    async getConversation(
        @Param('id1') id1: number,
        @Param('id2') id2: number
    ): Promise<MessageDTO[]> {
        const msgs = await this.messagesService.getConversation(id1, id2);
        return msgs.map((msg) => ({
            id: msg.id,
            content: msg.content,
            senderId: msg.sender?.id ?? msg.sender,
            receiverId: msg.receiver?.id ?? msg.receiver,
            timestamp: msg.createdAt,
        } as MessageDTO));
    }

    @Get('lastmsg/:id/:id2')
    async getLastMessage(
        @Param('id') id: number,
        @Param('id2') id2: number
    ): Promise<MessageDTO | null> {
        const msg = await this.messagesService.getLastMessageBetweenUsers(id, id2);
        if (!msg) return null;
        return {
            id: msg.id,
            content: msg.content,
            senderId: msg.sender?.id ?? msg.sender,
            receiverId: msg.receiver?.id ?? msg.receiver,
            timestamp: msg.createdAt,
        } as MessageDTO;
    }

    @Post()
    async create(@Body() data: Partial<MessageDTO>): Promise<MessageDTO | null> {
    if (!data.senderId || !data.receiverId || !data.content) return null;

    const msg = await this.messagesService.createMessage({
        senderId: data.senderId,
        receiverId: data.receiverId,
        content: data.content,
    });

    if (!msg) return null;
    return {
        id: msg.id,
        content: msg.content,
        senderId: msg.sender?.id ?? msg.sender,
        receiverId: msg.receiver?.id ?? msg.receiver,
        timestamp: msg.createdAt,
    } as MessageDTO;
    }


    @Put(':id')
    async update(@Param('id') id: number, @Body() data: Partial<MessageDTO>): Promise<MessageDTO | null> {
        await this.messagesService.update(id, data);
        const msg = await this.messagesService.findOne(id);
        if (!msg) return null;
        return {
            id: msg.id,
            content: msg.content,
            senderId: msg.sender?.id ?? msg.sender ?? msg.sender,
            receiverId: msg.receiver?.id ?? msg.receiver ?? msg.receiver,
            timestamp: msg.createdAt ?? msg.createdAt,
        } as MessageDTO;
    }

    @Delete(':id')
    async delete(@Param('id') id: number): Promise<void> {
        await this.messagesService.delete(id);
    }
}
