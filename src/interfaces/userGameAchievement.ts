export interface UserGameAchievement {
  id: bigint;
  appId: number;
  steamId: bigint;
  achievementName: string;
  completed: boolean;
  unlockedAt?: Date | null;
  hoursSinceUnlock?: number | null;
  formattedDate?: string | null;
  createdAt: Date;
}

export interface GetAchievementsResponse {
  playerstats: {
    achievements: Omit<UserGameAchievement[], "id" | "createdAt">;
  };
}

export interface AchievementDetails
  extends Omit<UserGameAchievement, "id" | "createdAt"> {
  displayNameEn: string;
  descriptionEn: string;
  displayNameRu: string;
  descriptionRu: string;
  displayNameDe: string;
  descriptionDe: string;
  icon: string;
  iconGray: string;
  hidden: boolean;
  globalPercentage: number;
}
