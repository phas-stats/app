import { Pool } from "pg";
import { Game } from "../../interfaces";

export const GameDAL = (pool: Pool) => ({
  async upsert(game: Game): Promise<Game> {
    const q = `
      INSERT INTO games (
        app_id, 
        name
      ) VALUES ($1, $2)
      ON CONFLICT (app_id) 
      DO UPDATE SET 
        name = EXCLUDED.name,
        updated_at = NOW()
      RETURNING *
    `;
    const result = await pool.query(q, [game.appId, game.name]);
    return result.rows[0] as Game;
  },
  async getIds(): Promise<number[]> {
    const q = `
      SELECT app_id FROM games
      ORDER BY app_id
    `;
    const result = await pool.query(q);
    return result.rows.map((row) => row.app_id);
  },
});
