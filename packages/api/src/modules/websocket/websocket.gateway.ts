import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  AgentStatusEventDto,
  CallInitiatedEventDto,
  CallStatusEventDto,
  CallAcceptedEventDto,
  CallRejectedEventDto,
  CallEndedEventDto,
  LowBalanceWarningEventDto,
  NotificationEventDto,
} from './dto/websocket-events.dto';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userType?: 'user' | 'agent';
}

@WebSocketGateway({
  cors: {
    origin: '*', // Update with actual frontend URL in production
    credentials: true,
  },
  namespace: '/ws',
})
export class WebsocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);
  private connectedClients: Map<string, AuthenticatedSocket> = new Map();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = this.extractTokenFromHandshake(client);

      if (!token) {
        this.logger.warn(`Client ${client.id} - No token provided`);
        client.disconnect();
        return;
      }

      const payload = await this.validateToken(token);

      if (!payload) {
        this.logger.warn(`Client ${client.id} - Invalid token`);
        client.disconnect();
        return;
      }

      client.userId = payload.sub;
      client.userType = payload.type === 'agent' ? 'agent' : 'user';

      this.connectedClients.set(client.userId, client);

      // Join user to their personal room
      client.join(`user:${client.userId}`);

      this.logger.log(
        `Client connected: ${client.id} | User: ${client.userId} | Type: ${client.userType}`,
      );

      // Emit connection success
      client.emit('connected', {
        userId: client.userId,
        userType: client.userType,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error(`Connection error for client ${client.id}:`, error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.connectedClients.delete(client.userId);
      this.logger.log(
        `Client disconnected: ${client.id} | User: ${client.userId}`,
      );
    } else {
      this.logger.log(`Client disconnected: ${client.id} (unauthenticated)`);
    }
  }

  // ==================== AGENT STATUS EVENTS ====================

  /**
   * Broadcast agent status change to all connected users
   */
  sendAgentStatusUpdate(agentId: string, status: string, message?: string) {
    const payload: AgentStatusEventDto = {
      agentId,
      status: status as any,
      message,
    };

    this.server.emit('agent:status', payload);
    this.logger.log(`Agent status update: ${agentId} -> ${status}`);
  }

  // ==================== CALL EVENTS ====================

  /**
   * Send call initiation to specific agent
   */
  sendCallInitiated(data: CallInitiatedEventDto) {
    const targetRoom = `user:${data.agentId}`;
    this.server.to(targetRoom).emit('call:initiated', data);
    this.logger.log(`Call initiated sent to agent: ${data.agentId}`);
  }

  /**
   * Send call accepted to user
   */
  sendCallAccepted(userId: string, data: CallAcceptedEventDto) {
    const targetRoom = `user:${userId}`;
    this.server.to(targetRoom).emit('call:accepted', data);
    this.logger.log(`Call accepted sent to user: ${userId}`);
  }

  /**
   * Send call rejected to user
   */
  sendCallRejected(userId: string, data: CallRejectedEventDto) {
    const targetRoom = `user:${userId}`;
    this.server.to(targetRoom).emit('call:rejected', data);
    this.logger.log(`Call rejected sent to user: ${userId}`);
  }

  /**
   * Send call ended to both user and agent
   */
  sendCallEnded(userId: string, agentId: string, data: CallEndedEventDto) {
    this.server.to(`user:${userId}`).emit('call:ended', data);
    this.server.to(`user:${agentId}`).emit('call:ended', data);
    this.logger.log(`Call ended sent to user ${userId} and agent ${agentId}`);
  }

  /**
   * Send call status update
   */
  sendCallStatusUpdate(userId: string, data: CallStatusEventDto) {
    const targetRoom = `user:${userId}`;
    this.server.to(targetRoom).emit('call:status', data);
  }

  // ==================== BALANCE WARNINGS ====================

  /**
   * Send low balance warning to user
   */
  sendLowBalanceWarning(userId: string, data: LowBalanceWarningEventDto) {
    const targetRoom = `user:${userId}`;
    this.server.to(targetRoom).emit('call:low-balance', data);
    this.logger.log(`Low balance warning sent to user: ${userId}`);
  }

  // ==================== NOTIFICATIONS ====================

  /**
   * Send notification to specific user
   */
  sendNotification(userId: string, data: NotificationEventDto) {
    const targetRoom = `user:${userId}`;
    this.server.to(targetRoom).emit('notification', data);
    this.logger.log(`Notification sent to user: ${userId} | Type: ${data.type}`);
  }

  /**
   * Broadcast notification to all connected users
   */
  broadcastNotification(data: NotificationEventDto) {
    this.server.emit('notification', data);
    this.logger.log(`Broadcast notification: ${data.type}`);
  }

  // ==================== MESSAGE HANDLERS ====================

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: AuthenticatedSocket) {
    client.emit('pong', { timestamp: new Date().toISOString() });
  }

  @SubscribeMessage('join-call-room')
  handleJoinCallRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { callId: string },
  ) {
    client.join(`call:${data.callId}`);
    this.logger.log(`Client ${client.userId} joined call room: ${data.callId}`);
    client.emit('joined-call-room', { callId: data.callId });
  }

  @SubscribeMessage('leave-call-room')
  handleLeaveCallRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { callId: string },
  ) {
    client.leave(`call:${data.callId}`);
    this.logger.log(`Client ${client.userId} left call room: ${data.callId}`);
    client.emit('left-call-room', { callId: data.callId });
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Extract JWT token from Socket.io handshake
   */
  private extractTokenFromHandshake(client: Socket): string | null {
    const token =
      client.handshake.auth?.token ||
      client.handshake.headers?.authorization?.replace('Bearer ', '');

    return token || null;
  }

  /**
   * Validate JWT token
   */
  private async validateToken(token: string): Promise<any> {
    try {
      const secret = this.configService.get('JWT_SECRET');
      const payload = await this.jwtService.verifyAsync(token, { secret });
      return payload;
    } catch (error) {
      this.logger.error('Token validation error:', error);
      return null;
    }
  }

  /**
   * Check if user is connected
   */
  isUserConnected(userId: string): boolean {
    return this.connectedClients.has(userId);
  }

  /**
   * Get connected users count
   */
  getConnectedUsersCount(): number {
    return this.connectedClients.size;
  }

  /**
   * Send event to specific call room
   */
  sendToCallRoom(callId: string, event: string, data: any) {
    this.server.to(`call:${callId}`).emit(event, data);
  }
}
