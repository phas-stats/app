import { z } from "zod";

export const UserGameSchema = z.object({
  appId: z.coerce.number(),
  steamId: z.coerce.bigint(),
  playtimeHours: z.coerce.number(),
  lastPlayed: z.coerce.date().nullable().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
