import { io, Socket } from 'socket.io-client';
import Constants from 'expo-constants';
import { store } from '../../store';
import { setAgentStatusOverride } from '../../store/slices/agentSlice';

const WS_BASE_URL =
  Constants.expoConfig?.extra?.apiUrl?.replace('/api/v1', '') ||
  process.env.EXPO_PUBLIC_API_URL?.replace('/api/v1', '') ||
  'http://localhost:3000';

type CallRejectedHandler = (data: { callId: string; reason?: string }) => void;
type LowBalanceHandler = (data: { balance: number; callId: string }) => void;
type IncomingCallHandler = (data: {
  callId: string;
  userId: string;
  userName: string;
  callType: 'audio' | 'video';
  channelName: string;
  token: string;
  agoraAppId: string;
}) => void;

class SocketService {
  private socket: Socket | null = null;
  private callRejectedHandlers: CallRejectedHandler[] = [];
  private lowBalanceHandlers: LowBalanceHandler[] = [];
  private incomingCallHandlers: IncomingCallHandler[] = [];

  connect(token: string) {
    if (this.socket?.connected) return;

    this.socket = io(`${WS_BASE_URL}/ws`, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 3000,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
      // Server explicitly rejected (auth failure) — don't keep retrying
      if (reason === 'io server disconnect') {
        this.socket?.disconnect();
      }
    });

    this.socket.on('connect_error', (err) => {
      console.warn('[Socket] Connection error:', err.message);
    });

    // Real-time agent presence → update Redux status overrides
    this.socket.on('agent:status', (data: { agentId: string; status: string }) => {
      const status = data.status as 'active' | 'busy' | 'offline';
      store.dispatch(setAgentStatusOverride({ agentId: data.agentId, status }));
    });

    // Call rejected by agent
    this.socket.on('call:rejected', (data: { callId: string; reason?: string }) => {
      this.callRejectedHandlers.forEach(h => h(data));
    });

    // Low balance warning during call
    this.socket.on('call:low-balance', (data: { balance: number; callId: string }) => {
      this.lowBalanceHandlers.forEach(h => h(data));
    });

    // Host: incoming call request from a user
    this.socket.on('call:incoming', (data: any) => {
      this.incomingCallHandlers.forEach(h => h(data));
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.callRejectedHandlers = [];
    this.lowBalanceHandlers = [];
    this.incomingCallHandlers = [];
  }

  joinCallRoom(callId: string) {
    this.socket?.emit('join-call-room', { callId });
  }

  leaveCallRoom(callId: string) {
    this.socket?.emit('leave-call-room', { callId });
  }

  onCallRejected(handler: CallRejectedHandler) {
    this.callRejectedHandlers.push(handler);
    return () => {
      this.callRejectedHandlers = this.callRejectedHandlers.filter(h => h !== handler);
    };
  }

  onLowBalance(handler: LowBalanceHandler) {
    this.lowBalanceHandlers.push(handler);
    return () => {
      this.lowBalanceHandlers = this.lowBalanceHandlers.filter(h => h !== handler);
    };
  }

  onIncomingCall(handler: IncomingCallHandler) {
    this.incomingCallHandlers.push(handler);
    return () => {
      this.incomingCallHandlers = this.incomingCallHandlers.filter(h => h !== handler);
    };
  }

  acceptCall(callId: string) {
    this.socket?.emit('call:accept', { callId });
  }

  rejectCall(callId: string) {
    this.socket?.emit('call:reject', { callId });
  }

  isConnected() {
    return this.socket?.connected ?? false;
  }
}

export const socketService = new SocketService();
export { SocketService };
