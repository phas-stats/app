import { Pool } from "pg";
import { UserGame } from "../../interfaces/userGame";

export const UserGameDAL = (pool: Pool) => ({
  async upsert(
    userGame: Omit<UserGame, "createdAt" | "updatedAt">
  ): Promise<UserGame> {
    const q = `
      INSERT INTO user_game (
        app_id, 
        steam_id, 
        playtime_hours, 
        last_played
      ) VALUES ($1, $2, $3, $4)
      ON CONFLICT (app_id, steam_id) 
      DO UPDATE SET 
        playtime_hours = EXCLUDED.playtime_hours,
        last_played = EXCLUDED.last_played,
        updated_at = NOW()
      RETURNING *
    `;
    const result = await pool.query(q, [
      userGame.appId,
      userGame.steamId,
      userGame.playtimeHours,
      userGame.lastPlayed,
    ]);

    return result.rows[0] as UserGame;
  },
  async get(steamId: bigint, appId: number): Promise<UserGame> {
    const q = `
      SELECT 
        app_id as "appId",
        steam_id as "steamId",
        playtime_hours as "playtimeHours",
        last_played as "lastPlayed"
      FROM user_game
      WHERE steam_id = $1 AND app_id = $2;
    `;

    const result = await pool.query(q, [steamId, appId]);
    return result.rows[0];
  },
});
