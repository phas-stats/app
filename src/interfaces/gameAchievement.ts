export interface GameAchievementAPI {
  name: string;
  displayName: string;
  hidden: number;
  description: string;
  icon: string;
  iconGray: string;
}

export interface GetGameAchievementResponse {
  game: {
    gameName: string;
    gameVersion: string;
    availableGameStats: {
      achievements: GameAchievementAPI[];
    };
  };
}

export interface GameAchievement {
  appId: number;
  name: string;
  hidden: boolean;
  icon: string;
  iconGray: string;
  displayNameEn: string;
  descriptionEn: string;
  displayNameRu: string;
  descriptionRu: string;
  displayNameDe: string;
  descriptionDe: string;
  globalPercentage: number;
}

export interface AchievementPercentage {
  name: string;
  percent: number;
}

export interface GetGameAchievementPercentage {
  achievementpercentages: {
    achievements: {
      achievement: [];
    };
  };
}
