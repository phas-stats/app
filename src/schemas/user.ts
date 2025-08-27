import { z } from "zod";
import { steamIdTransformer } from "./common";
import { UserGameSchema } from "./userGame";
import { UserGameAchievementSchema } from "./userGameAchievement";
import { UserData } from "../interfaces";


export const GetUserSchema = z.object({
  steamId: steamIdTransformer,
  appId: z.preprocess(
    (val) => parseInt(val as string, 10),
    z.number().int("appId must be an integer")
  ),
});


export const UserSchema = z.object({
  steamId: z.coerce.bigint(),
  personaName: z.string(),
  communityVisibilityState: z.coerce.number(),
  profileUrl: z.string().url(),
  avatarFull: z.string().url(),
  countryCode: z.string().nullable().optional(),
  stateCode: z.string().nullable().optional(),
  cityId: z.coerce.number().nullable().optional(),
  timeCreated: z.coerce.date().nullable().optional(),
  createdAt: z.coerce.date().optional(),
  updatedAt: z.coerce.date().optional(),
});

export const UserDataSchema = z.object({
  profile: UserSchema.omit({ createdAt: true, updatedAt: true }),
  game: UserGameSchema.omit({ createdAt: true, updatedAt: true }),
  achievements: z.array(
    UserGameAchievementSchema.omit({ id: true, createdAt: true })
  ),
}) as z.ZodType<UserData>;