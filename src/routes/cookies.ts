import { Router, Request, Response } from "express";
import { rateLimiter } from "../middlewares";
import { getCookieConfig } from "../utils/cookies";
import logger from "../utils/logger";

export default (redisClient: any) => {
  const router = Router();

  router.post(
    "/save-file",
    rateLimiter(redisClient, { windowMs: 60 * 1000, max: 10 }),
    async (req: Request, res: Response) => {
      try {
        const { statsData } = req.body;

        if (!statsData) {
          return res.status(400).json({ error: "Stats data is required" });
        }

        const sessionId = `save_file_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`;

        await redisClient.set(
          `saveFileData:${sessionId}`,
          JSON.stringify(statsData),
          { EX: 3600 } // 1 hour expiration
        );

        const cookieOptions = getCookieConfig("saveFileData");
        res.cookie("saveFileData", sessionId, cookieOptions);

        logger.info(
          `Stored save file data in Redis with session ID: ${sessionId}`
        );
        res.json({ success: true });
      } catch (error) {
        logger.error(`Error storing save file data: ${error}`);
        res.status(500).json({
          error: "Failed to store save file data",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  router.get(
    "/save-file",
    rateLimiter(redisClient, { windowMs: 60 * 1000, max: 20 }),
    async (req: Request, res: Response) => {
      try {
        const sessionId = req.cookies?.saveFileData;

        if (!sessionId) {
          return res.status(404).json({ error: "No save file data found" });
        }

        const statsDataString = await redisClient.get(`saveFileData:${sessionId}`);

        if (!statsDataString) {
          return res.status(404).json({ error: "Save file data expired or not found" });
        }

        const statsData = JSON.parse(statsDataString);

        logger.info(
          `Retrieved save file data from Redis with session ID: ${sessionId}`
        );
        res.json({ statsData });
      } catch (error) {
        logger.error(`Error retrieving save file data: ${error}`);
        res.status(500).json({
          error: "Failed to retrieve save file data",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  return router;
};
