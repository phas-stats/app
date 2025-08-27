import { z } from "zod";

const baseSchema = z.object({
  STEAM_API_KEYS: z
    .string()
    .min(1, "STEAM_API_KEYS is required")
    .transform((keys) => keys.split(",").map((key) => key.trim())),
  ENCRYPTION_HASH: z.string().min(1, "ENCRYPTION_HASH is required"),
  JWT_ACCESS_SECRET: z.string().nonempty(),
  JWT_REFRESH_SECRET: z.string().nonempty(),
  SESSION_SECRET: z.string().nonempty(),
  JWT_ACCESS_EXP: z.string().transform((exp) => parseInt(exp)),
  JWT_REFRESH_EXP: z.string().transform((exp) => parseInt(exp)),
});

export const prodSchema = baseSchema.extend({
  NODE_ENV: z.literal("production"),
  POSTGRES_HOST: z.string().min(1, "POSTGRES_HOST is required"),
  POSTGRES_PORT: z
    .string()
    .min(1, "POSTGRES_PORT is required")
    .transform((port) => parseInt(port))
    .refine(
      (port) => port > 0 && port <= 65535,
      "POSTGRES_PORT must be a valid port number"
    ),
  POSTGRES_DB: z.string().min(1, "POSTGRES_DB is required"),
  POSTGRES_USER: z.string().min(1, "POSTGRES_USER is required"),
  POSTGRES_PASSWORD: z.string().min(1, "POSTGRES_PASSWORD is required"),
  REDIS_HOST: z.string().min(1, "REDIS_HOST is required"),
  REDIS_PORT: z
    .string()
    .min(1, "REDIS_PORT is required")
    .transform((port) => parseInt(port))
    .refine(
      (port) => port > 0 && port <= 65535,
      "REDIS_PORT must be a valid port number"
    ),
  API_PORT: z
    .string()
    .min(1, "API_PORT is required")
    .transform((port) => parseInt(port))
    .refine(
      (port) => port > 0 && port <= 65535,
      "API_PORT must be a valid port number"
    ),
  API_HOST: z.string().min(1, "API_HOST is required"),
  FE_PORT: z
    .string()
    .min(1, "FE_PORT is required")
    .transform((port) => parseInt(port))
    .refine(
      (port) => port > 0 && port <= 65535,
      "FE_PORT must be a valid port number"
    ),
  FE_HOST: z.string().min(1, "FE_HOST is required"),
  SITE_DOMAIN: z.string().min(1, "SITE_DOMAIN is required"),
});

export const devSchema = baseSchema.extend({
  NODE_ENV: z.literal("development"),
  POSTGRES_HOST: z.string().default("localhost").transform(() => "localhost"),
  POSTGRES_PORT: z.string().default("5432").transform(() => 5432),
  POSTGRES_DB: z.string().default("postgres").transform(() => "test"),
  POSTGRES_USER: z.string().default("postgres").transform(() => "postgres"),
  POSTGRES_PASSWORD: z.string().default("postgres").transform(() => "postgres"),
  REDIS_HOST: z.string().default("localhost").transform(() => "localhost"),
  REDIS_PORT: z.string().default("6379").transform(() => 6379),
  API_PORT: z.string().default("8000").transform(() => 8000),
  API_HOST: z.string().default("localhost").transform(() => "localhost"),
  FE_PORT: z.string().default("5173").transform(() => 5173),
  FE_HOST: z.string().default("localhost").transform(() => "localhost"),
  SITE_DOMAIN: z.string().default("localhost").transform(() => "localhost:5173"),
});

export const envSchema = z.discriminatedUnion("NODE_ENV", [
  devSchema,
  prodSchema,
]);
