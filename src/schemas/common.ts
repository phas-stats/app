import { z } from "zod";
import { resolveSteamId } from "../utils";

export const DateSchema = z
  .union([z.date(), z.string().datetime()])
  .transform((val) => new Date(val));

export const steamIdTransformer = z
  .string()
  .transform(async (val) => {
    const result = await resolveSteamId(val);
    return BigInt(result);
  })
  .pipe(z.bigint());

export const GetLeaderboardSchema = z.object({
  appId: z.preprocess(
    (val) => parseInt(val as string, 10),
    z.number().int("appId must be an integer")
  ),
  page: z
    .preprocess(
      (val) => (val ? parseInt(val as string, 10) : 1),
      z.number().int().positive().default(1)
    )
    .optional(),
  pageSize: z
    .preprocess(
      (val) => (val ? parseInt(val as string, 10) : 10),
      z.number().int().positive().default(10)
    )
    .optional(),
});
