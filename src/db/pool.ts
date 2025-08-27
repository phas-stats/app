import { Pool } from "pg";
import { config } from "../config";
import logger from "../utils/logger";

const pool = new Pool({
  user: config.POSTGRES_USER,
  host: config.POSTGRES_HOST,
  database: config.POSTGRES_DB,
  password: config.POSTGRES_PASSWORD,
  port: config.POSTGRES_PORT,
});

process.on("SIGINT", async () => {
  logger.info("Closing Postgres connection...");
  await pool.end();
  process.exit(0);
});

export default pool;
