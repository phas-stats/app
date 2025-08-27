import { Pool } from "pg";
import { GameAchievement } from "../interfaces";
import { GameAchievementDAL } from "../db/dals";
import { SteamAPIWrapper } from "../services/steam/api";

export const GameAchivementMiddleware = (pool: Pool) => ({
  async getDataFromAPI(appId: number = 739630) {
    const client = SteamAPIWrapper();

    const [gameAchievements, achievementPercentages] = await Promise.all([
      client.getGameAchievements(appId),
      client.getGlobalAchievementPercentages(appId),
    ]);

    const percentagesMap = new Map(
      achievementPercentages.map((ach) => [ach.name, ach.percent])
    );

    const transformedAchievements: GameAchievement[] = gameAchievements.map(
      (apiAchievement) => {
        return {
          appId,
          name: apiAchievement.name,
          hidden: apiAchievement.hidden,
          icon: apiAchievement.icon,
          iconGray: apiAchievement.iconGray,
          displayNameEn: apiAchievement.displayNameEn,
          descriptionEn: apiAchievement.descriptionEn,
          displayNameRu: apiAchievement.displayNameRu,
          descriptionRu: apiAchievement.descriptionRu,
          displayNameDe: apiAchievement.displayNameDe,
          descriptionDe: apiAchievement.descriptionDe,
          globalPercentage: percentagesMap.get(apiAchievement.name) || 0,
        };
      }
    );

    return transformedAchievements;
  },

  async create(achievements: GameAchievement[]) {
    const gad = GameAchievementDAL(pool);
    const result = await Promise.all(
      achievements.map((ach) => gad.upsert(ach))
    );
    return result;
  },
});
