import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RtcTokenBuilder, RtcRole } from 'agora-access-token';

@Injectable()
export class AgoraService {
  private readonly logger = new Logger(AgoraService.name);
  private readonly appId: string;
  private readonly appCertificate: string;
  private readonly tokenExpiration: number;

  constructor(private configService: ConfigService) {
    this.appId = this.configService.get('AGORA_APP_ID') || '';
    this.appCertificate = this.configService.get('AGORA_APP_CERTIFICATE') || '';
    this.tokenExpiration =
      parseInt(this.configService.get('AGORA_TOKEN_EXPIRATION_SECONDS')) ||
      3600;
  }

  /**
   * Generate Agora RTC token for voice/video call
   */
  generateToken(channelName: string, uid: number): string {
    const role = RtcRole.PUBLISHER;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + this.tokenExpiration;

    const token = RtcTokenBuilder.buildTokenWithUid(
      this.appId,
      this.appCertificate,
      channelName,
      uid,
      role,
      privilegeExpiredTs,
    );

    this.logger.log(
      `Generated Agora token for channel: ${channelName}, uid: ${uid}`,
    );

    return token;
  }

  /**
   * Generate unique channel name for call
   */
  generateChannelName(userId: string, agentId: string): string {
    const timestamp = Date.now();
    return `call_${userId}_${agentId}_${timestamp}`;
  }

  /**
   * Get Agora App ID (for frontend)
   */
  getAppId(): string {
    return this.appId;
  }
}
