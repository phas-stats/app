import { Pool } from "pg";
import { schedule } from "node-cron";

import pool from "../db/pool";
import { GameDAL } from "../db/dals";
import { GameAchivementMiddleware } from "../middlewares";
import logger from "../utils/logger";

const getCurrentTimestamp = (): string => {
  return new Date().toISOString();
};

const gameAchivementJob = async (pool: Pool) => {
  try {
    const appIds: number[] = await GameDAL(pool).getIds();

    logger.info(
      `[${getCurrentTimestamp()}] Processing ${appIds.length} games...`
    );

    const games = await Promise.all(
      appIds.map((appId) =>
        GameAchivementMiddleware(pool).getDataFromAPI(appId)
      )
    );

    await Promise.all(
      games.map((game) => GameAchivementMiddleware(pool).create(game))
    );
    
    logger.info(
      `[${getCurrentTimestamp()}] Scheduled gameJob completed successfully`
    );
  } catch (error) {
    logger.error(`[${getCurrentTimestamp()}] Error in scheduled job:`, error);
  }
};

const main = async (pool: Pool) => {
  logger.info(`[${getCurrentTimestamp()}] Scheduler is starting...`);

  schedule("0 0 * * *", async () => {
    logger.info(`[${getCurrentTimestamp()}] Running scheduled job...`);
    await Promise.all([gameAchivementJob(pool)]);
  });
};

if (require.main === module) {
  main(pool);
}
