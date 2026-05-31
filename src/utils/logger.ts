import * as winston from "winston";
import { logCounter } from "../monitoring/metrics";

const logMetric = winston.format((info) => {
  logCounter.inc({ level: info.level });
  return info;
});

const logger = winston.createLogger({
  level: "debug",
    format: winston.format.combine(
    logMetric(),
    winston.format.colorize(),
    winston.format.timestamp(),
    winston.format.printf(({ level, message, timestamp }) => {
      return `[${timestamp}] ${level}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
      handleRejections: true,
    }),
  ],
});

export default logger;
