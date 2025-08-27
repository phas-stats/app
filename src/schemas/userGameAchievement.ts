import { z } from "zod";

export const UserGameAchievementSchema = z.object({
  id: z.coerce.bigint(),
  appId: z.coerce.number(),
  steamId: z.coerce.bigint(),
  achievementName: z.string(),
  completed: z.coerce.boolean(),
  unlockedAt: z.coerce.date().nullable().optional(),
  hoursSinceUnlock: z.coerce.number().nullable().optional(),
  formattedDate: z.string().nullable().optional(),
  createdAt: z.coerce.date(),
});
