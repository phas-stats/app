import { Pool } from "pg";
import { Router, Request, Response } from "express";
import { OverallPhasmophobiaStatsData } from "../interfaces";
import { OverallPhasmophobiaStatsDAL } from "../db/dals";
import logger from "../utils/logger";

export default (pool: Pool) => {
  const router = Router();

    router.get("/", async (_req: Request, res: Response) => {
    try {
      logger.info("Fetching overall Phasmophobia stats");
      const result = await OverallPhasmophobiaStatsDAL(pool).get();
      res.status(200).json(result);
    } catch (error) {
      logger.error(`Error fetching overall phasmophobia stats: ${error}`);
      res
        .status(500)
        .json({ error: "Failed to fetch overall phasmophobia stats" });
    }
  });

  router.post("/", async (req: Request, res: Response) => {
    try {
      const statsData = req.body as OverallPhasmophobiaStatsData;
      logger.info("Updating overall Phasmophobia stats");
      const result = await OverallPhasmophobiaStatsDAL(pool).upsert(statsData);
      res.status(201).json(result);
    } catch (error) {
      logger.error(`Error updating overall phasmophobia stats: ${error}`);
      res
        .status(500)
        .json({ error: "Failed to update overall phasmophobia stats" });
    }
  });

  return router;
};
