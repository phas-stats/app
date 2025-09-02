import type { Knex } from "knex";
import * as path from "path";
import { config as cfg } from "./config";

// Register ts-node for TypeScript support
require('ts-node/register');

const knexConfig: { [key: string]: Knex.Config } = {
  development: {
    client: "postgresql",
    connection: {
      host: cfg.POSTGRES_HOST,
      port: Number(cfg.POSTGRES_PORT),
      database: cfg.POSTGRES_DB,
      user: cfg.POSTGRES_USER,
      password: cfg.POSTGRES_PASSWORD,
    },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: "knex_migrations",
      directory: path.join(__dirname, "migrations"),
      extension: "ts",
      loadExtensions: [".ts"],
    },
    seeds: {
      directory: path.join(__dirname, "migrations", "seeds"),
      extension: "ts",
      loadExtensions: [".ts"],
    },
  },
  production: {
    client: "postgresql",
    connection: {
      host: cfg.POSTGRES_HOST,
      port: Number(cfg.POSTGRES_PORT),
      database: cfg.POSTGRES_DB,
      user: cfg.POSTGRES_USER,
      password: cfg.POSTGRES_PASSWORD,
    },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: "knex_migrations",
      directory: path.join(__dirname, "migrations"),
      extension: "ts",
      loadExtensions: [".ts"],
    },
    seeds: {
      directory: path.join(__dirname, "migrations", "seeds"),
      extension: "ts",
      loadExtensions: [".ts"],
    },
  },
};

module.exports = knexConfig;
