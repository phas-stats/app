import * as redis from "redis";
import { config } from "../config";
import logger from "../utils/logger"; 

const redisClient = redis.createClient({
  url: `redis://${config.REDIS_HOST}:${config.REDIS_PORT}`,
});

redisClient.on('error', (err) => logger.error('Redis Client Error', err));

process.on('SIGINT', async () => {
  logger.info('Closing Redis connection...');
  await redisClient.quit();
  process.exit(0);
});

export default redisClient;
