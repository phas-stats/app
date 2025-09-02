import { User } from "./user";
import { UserGame } from "./userGame";
import { UserGameAchievement, AchievementDetails } from "./userGameAchievement";
import { PhasmophobiaStats } from "./phasmophobiaStats";

export interface UserData {
  profile: Omit<User, "createdAt" | "updatedAt">;
  game: Omit<UserGame, "createdAt" | "updatedAt">;
  achievements: Omit<UserGameAchievement, "id" | "createdAt">[];
}

export interface UserDataWithDetailedAchievements {
  profile: Omit<User, "createdAt" | "updatedAt">;
  game: Omit<UserGame, "createdAt" | "updatedAt"> & { gameName: string };
  achievements: AchievementDetails[];
  place: number;
  phasmophobiaStats?: PhasmophobiaStats | null;
}

export interface UserCountResponse {
  count: number;
}

export enum APILanguages {
  en = "english",
  ru = "russian",
  de = "german",
}
