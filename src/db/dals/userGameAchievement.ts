import { Pool } from "pg";
import { UserGameAchievement } from "../../interfaces/userGameAchievement";

export const UserGameAchievementDAL = (pool: Pool) => ({
  async upsert(
    achievement: Omit<UserGameAchievement, "id" | "createdAt" | "updatedAt">
  ): Promise<UserGameAchievement> {
    const result = await pool.query(
      `
      INSERT INTO user_game_achievement (
        app_id,
        steam_id,
        achievement_name,
        completed,
        unlocked_at,
        hours_since_unlock,
        formatted_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (app_id, steam_id, achievement_name) 
      DO UPDATE SET
        completed = EXCLUDED.completed,
        unlocked_at = EXCLUDED.unlocked_at,
        hours_since_unlock = EXCLUDED.hours_since_unlock,
        formatted_date = EXCLUDED.formatted_date
      RETURNING *
    `,
      [
        achievement.appId,
        achievement.steamId,
        achievement.achievementName,
        achievement.completed,
        achievement.unlockedAt,
        achievement.unlockedAt
          ? Math.round(
              (Date.now() - achievement.unlockedAt.getTime()) / (1000 * 60 * 60)
            )
          : null,
        achievement.unlockedAt?.toISOString(),
      ]
    );

    return result.rows[0] as UserGameAchievement;
  },
  async get(
    steamId: bigint,
    appId: number
  ): Promise<Omit<UserGameAchievement[], "id" | "createdAt">> {
    const q = `
    SELECT
      steam_id as "steamId",
      app_id as "appId", 
      achievement_name as "achievementName",
      completed,
      unlocked_at as "unlockedAt",
      hours_since_unlock as "hoursSinceUnlock",
      formatted_date as "formattedDate"
    FROM user_game_achievement
    WHERE steam_id = $1 AND app_id = $2;
  `;

    const result = await pool.query(q, [steamId, appId]);
    return result.rows;
  },
});
