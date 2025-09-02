import { Request, Response, NextFunction } from 'express';
import { RedisClientType } from 'redis';
import { createHash } from 'crypto';
import { AppError } from '../types';
import logger from '../utils/logger';
import { HttpCode } from '../types';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
  statusCode?: number;
  keyGenerator?: (req: Request) => string;
  skip?: (req: Request) => boolean;
}

const defaultOptions: RateLimitOptions = {
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later.',
  statusCode: 429,
  keyGenerator: (req) => `${req.ip}:${req.route?.path || req.path}`,
  skip: (req) => req.path === '/health'
};

export function rateLimiter(
  redisClient: RedisClientType<any, any, any>,
  options: Partial<RateLimitOptions> = {}
) {
  const config: RateLimitOptions = { ...defaultOptions, ...options };

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (config.skip && config.skip(req)) {
        return next();
      }

      const rawKey = config.keyGenerator!(req);
      const key = `rate_limit:${createHash('sha256').update(rawKey).digest('hex')}`;

      const current = await redisClient.incr(key);
      const ttl = await redisClient.ttl(key);

      if (current === 1 || ttl === -1 || ttl === -2) {
        await redisClient.expire(key, Math.ceil(config.windowMs / 1000));
      }

      const remaining = Math.max(0, config.max - current);
      const resetTime = ttl > 0 ? ttl * 1000 : config.windowMs;

      res.set({
        'X-RateLimit-Limit': config.max.toString(),
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': new Date(Date.now() + resetTime).toISOString(),
      });

      if (current > config.max) {
        const retryAfter = Math.ceil(resetTime / 1000);
        res.set('Retry-After', retryAfter.toString());
        throw new AppError(config.message!, config.statusCode!);
      }

      next();
    } catch (err) {
      logger.error('Rate limiter error:', err);
      if (err instanceof AppError) {
        next(err);
      } else {
        next(new AppError('Internal server error', HttpCode.INTERNAL_SERVER_ERROR));
      }
    }
  };
}