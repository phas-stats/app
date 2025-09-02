import { Pool } from "pg";
import { GameAchievement } from "../../interfaces";

export const GameAchievementDAL = (pool: Pool) => ({
  async upsert(
    achievement: Omit<GameAchievement, "id" | "createdAt" | "updatedAt">
  ): Promise<GameAchievement> {
    const q = `
      INSERT INTO game_achievement (
        app_id,
        name,
        hidden,
        icon,
        icon_gray,
        display_name_en,
        description_en,
        display_name_ru,
        description_ru,
        display_name_de,
        description_de,
        global_percentage
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (app_id, name) 
      DO UPDATE SET
        name = EXCLUDED.name,
        hidden = EXCLUDED.hidden,
        icon = EXCLUDED.icon,
        icon_gray = EXCLUDED.icon_gray,
        display_name_en = EXCLUDED.display_name_en,
        description_en = EXCLUDED.description_en,
        display_name_ru = EXCLUDED.display_name_ru,
        description_ru = EXCLUDED.description_ru,
        display_name_de = EXCLUDED.display_name_de,
        description_de = EXCLUDED.description_de,
        global_percentage = EXCLUDED.global_percentage,
        updated_at = NOW()
      RETURNING *
    `;
    const result = await pool.query(q, [
      achievement.appId,
      achievement.name,
      achievement.hidden,
      achievement.icon,
      achievement.iconGray,
      achievement.displayNameEn,
      achievement.descriptionEn,
      achievement.displayNameRu,
      achievement.descriptionRu,
      achievement.displayNameDe,
      achievement.descriptionDe,
      achievement.globalPercentage,
    ]);

    return result.rows[0] as GameAchievement;
  },
});
