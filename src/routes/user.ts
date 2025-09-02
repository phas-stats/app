import { Pool } from "pg";
import multer from "multer";
import {
  Router,
  Request,
  Response,
  RequestHandler,
  NextFunction,
} from "express";
import { UserData, PhasmophobiaStatsData } from "../interfaces";
import { UserMiddleware, AuthMiddleware, rateLimiter } from "../middlewares";
import { decryptSaveFile } from "../utils";
import {
  GetUserSchema,
  GetLeaderboardSchema,
  UserDataSchema,
} from "../schemas";
import { PhasmophobiaStatsDAL, UserDAL } from "../db/dals";
import logger from "../utils/logger";

const upload = multer({ storage: multer.memoryStorage() });

export default (pool: Pool, redisClient: any) => {
  const router = Router();
  const userMiddleware = UserMiddleware(pool);
  const authenticateJWT = AuthMiddleware(redisClient) as RequestHandler;

  router.get("/steam", rateLimiter(redisClient, { windowMs: 24 * 60 * 60 * 1000, max: 50 }), async (req: Request, res: Response) => {
    const { steamId, appId } = await GetUserSchema.parseAsync(req.query);
    logger.info(`Fetching Steam data for user ${steamId}, app ${appId}`);
    const result = (await userMiddleware.getDataFromAPI(
      steamId,
      appId
    )) as UserData;
    res.status(200).json(result);
  });

  router.get("/leaderboard", async (req: Request, res: Response) => {
    const { appId, page, pageSize } = await GetLeaderboardSchema.parseAsync(
      req.query
    );
    const result = await userMiddleware.getRanked(appId, page, pageSize);
    res.status(200).json(result);
  });

  router.get("/", async (req: Request, res: Response) => {
    const { steamId, appId } = await GetUserSchema.parseAsync(req.query);
    const result = await userMiddleware.get(steamId, appId);
    res.status(200).json(result);
  });

  router.get("/count", async (_: Request, res: Response) => {
    const count = await userMiddleware.count();
    res.status(200).json({ count });
  });

  router.post(
    "/decrypt",
    authenticateJWT,
    upload.single("file"),
    async (req: Request, res: Response) => {
      const file = req.file;
      if (!file) {
        logger.warn("File decryption request with no file");
        res.status(400).json({ error: "No file was uploaded" });
        return;
      }
      logger.info(
        `Decrypting uploaded file for user ${
          (req.user as { steamId: bigint }).steamId
        }`
      );
      const decryptedData = decryptSaveFile(file.buffer);
      res.status(200).json(decryptedData);
    }
  );

  router.get(
    "/phasmophobia-stats/:steamId",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const steamId = BigInt(req.params.steamId);
        const stats = await userMiddleware.getPhasmophobiaStats(steamId);
        res.json(stats);
      } catch (error) {
        next(error);
      }
    }
  );

  router.post("/create", async (req: Request, res: Response) => {
    const userData = await UserDataSchema.parseAsync(req.body);
    const result = await userMiddleware.create(userData);
    res.status(201).json(result);
  });

  router.post(
    "/phasmophobia-stats",
    authenticateJWT,
    async (req: Request, res: Response) => {
      try {
        const statsData = req.body as PhasmophobiaStatsData;
        const steamId = (req.user as { steamId: bigint }).steamId;

        if (!steamId) {
          logger.warn(
            "Attempt to save Phasmophobia stats without authentication"
          );
          res.status(401).json({ error: "User not authenticated" });
          return;
        }

        // Ensure the stats are saved for the authenticated user
        statsData.steamId = steamId;
        logger.info(`Saving Phasmophobia stats for user ${steamId}`);
        const result = await PhasmophobiaStatsDAL(pool).upsert(statsData);
        res.status(201).json(result);
      } catch (error) {
        logger.error(`Error saving phasmophobia stats: ${error}`);
        res.status(500).json({ error: "Failed to save phasmophobia stats" });
      }
    }
  );

  router.get("/ids", async (_: Request, res: Response) => {
    const result = await UserDAL(pool).getIds();
    res.status(200).json(result);
  });

  return router;

};
