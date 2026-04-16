import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {}

  getRoot() {
    return {
      name: 'LonelyApp API',
      version: '1.0.0',
      description: 'Video/Audio Calling Platform API',
      documentation: '/api/docs',
      status: 'running',
    };
  }

  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: this.configService.get('NODE_ENV'),
      version: this.configService.get('APP_VERSION'),
    };
  }

  getVersion() {
    return {
      version: this.configService.get('APP_VERSION') || '1.0.0',
      apiVersion: 'v1',
      nodeVersion: process.version,
      environment: this.configService.get('NODE_ENV'),
    };
  }
}
