import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const start = Date.now();

  const getLevel = (statusCode: number) => {
    if (statusCode >= 500) return "error";
    if (statusCode >= 400) return "warn";
    return "info";
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    logger.log(
      getLevel(res.statusCode ? res.statusCode : 500),
      `${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`
    );
  });

  next();
};
