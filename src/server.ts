import express, { Request, Response } from "express";
import passport from "passport";
import session from "express-session";
import bodyParser from "body-parser";
import cors from "cors";
import cookieParser from "cookie-parser";
import { requestLogger, requestTrackingMiddleware } from "./middlewares";
import userRouter from "./routes/user";
import authRouter from "./routes/auth";
import overallStatsRouter from "./routes/overallStats";
import uploadStatsRouter from "./routes/uploadStats";
import cookieRouter from "./routes/cookies";
import pool from "./db/pool";
import redisClient from "./db/redis";
import { AppError } from "./types";
import logger from "./utils/logger";
import { registry, logCounter } from "./monitoring/metrics";
import { config } from "./config";

const app = express();
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      `${config.SITE_DOMAIN}`,
      "http://localhost",
      "http://phas-stats.dedyn.io",
      "https://phas-stats.dedyn.io",
      "http://phas-stats.com",
      "https://phas-stats.com",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    exposedHeaders: ["set-cookie"],
  })
);

(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

app.use(requestLogger);
app.use(bodyParser.json());
app.use(cookieParser());

app.get("/metrics", async (_req: Request, res: Response) => {
  try {
    res.set("Content-Type", registry.contentType);
    res.end(await registry.metrics());
  } catch (ex) {
    res.status(500).end(ex);
  }
});

app.use(requestTrackingMiddleware);
app.use(
  session({
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);
app.use(passport.initialize());
app.use(passport.session());

const apiRouter = express.Router();

apiRouter.use("/user", userRouter(pool, redisClient));
apiRouter.use("/auth", authRouter(pool, redisClient));
apiRouter.use("/overall-phasmophobia-stats", overallStatsRouter(pool));
apiRouter.use("/upload-stats", uploadStatsRouter(pool));
apiRouter.use("/cookies", cookieRouter(redisClient));

app.use("/api", apiRouter);

apiRouter.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ message: "OK" });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not found" });
});

app.use(
  (
    err: AppError,
    _req: Request,
    res: Response,
    _next: express.NextFunction
  ) => {
    const httpCode = err.httpCode || 500;
    const level = httpCode / 100 === 5 ? "error" : "warn";
    logCounter.inc({ level });
    logger.log(level, err.message);
    res.status(httpCode).json({
      error: httpCode / 100 === 5 ? "Failed to fetch data" : err.message,
    });
  }
);

const API_PORT = config.API_PORT;
app.listen(API_PORT, async () => {
  await redisClient.connect();
  logger.debug(`Server is running on port ${API_PORT}`);
});
