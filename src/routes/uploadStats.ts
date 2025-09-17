import { UploadStatsDAL } from "../db/dals/uploadStats";
import { Pool } from "pg";
import { Router, Request, Response } from "express";


export default (pool: Pool) => {
  const router = Router();

  router.get("/", async (req: Request, res: Response) => {
    const uploadStats = await UploadStatsDAL(pool).getAll();
    res.status(200).json(uploadStats);
  });

  router.post("/", async (req: Request, res: Response) => {
    const uploadStats = await UploadStatsDAL(pool).upsert(req.body);
    res.status(201).json(uploadStats);
  });

  router.get("/count", async (_: Request, res: Response) => {
    const count = await UploadStatsDAL(pool).count();
    res.status(200).json({ count });
  });

  return router;
};