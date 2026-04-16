import { ConfigService } from '@nestjs/config';
import { RedisOptions } from 'ioredis';

export const getRedisConfig = (configService: ConfigService): RedisOptions => {
  const useTls = configService.get('REDIS_TLS', 'false') === 'true';

  const config: RedisOptions = {
    host: configService.get('REDIS_HOST', 'localhost'),
    port: configService.get('REDIS_PORT', 6379),
    password: configService.get('REDIS_PASSWORD'),
    db: configService.get('REDIS_DB', 0),
    retryStrategy: (times: number) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    showFriendlyErrorStack: process.env.NODE_ENV !== 'production',
  };

  // Add TLS configuration for Upstash or other cloud Redis providers
  if (useTls) {
    config.tls = {
      rejectUnauthorized: false, // Required for Upstash
    };
  }

  return config;
};
