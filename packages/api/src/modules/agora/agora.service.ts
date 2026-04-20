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
      parseInt(this.configService.get('AGORA_TOKEN_EXPIRATION_SECONDS')) || 3600;
  }

  generateToken(channelName: string, uid: number): string {
    // No-auth mode: if no certificate, return empty string
    // (works when App Certificate is disabled in Agora console)
    if (!this.appCertificate) {
      this.logger.log(`No-auth mode: skipping token for channel ${channelName}`);
      return '';
    }

    const privilegeExpiredTs = Math.floor(Date.now() / 1000) + this.tokenExpiration;
    const token = RtcTokenBuilder.buildTokenWithUid(
      this.appId,
      this.appCertificate,
      channelName,
      uid,
      RtcRole.PUBLISHER,
      privilegeExpiredTs,
    );

    this.logger.log(`Generated Agora token for channel: ${channelName}, uid: ${uid}`);
    return token;
  }

  generateChannelName(userId: string, agentId: string): string {
    return `call_${userId}_${agentId}_${Date.now()}`;
  }

  getAppId(): string {
    return this.appId;
  }
}
