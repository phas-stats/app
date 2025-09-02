import { Pool } from "pg";
import {
  PhasmophobiaStats,
  PhasmophobiaStatsData,
} from "../../interfaces/phasmophobiaStats";

export const PhasmophobiaStatsDAL = (pool: Pool) => ({
  async upsert(stats: PhasmophobiaStatsData): Promise<PhasmophobiaStats> {
    const q = `
        INSERT INTO phasmophobia_stats (
          steam_id, 
          data
        ) VALUES ($1, $2)
        ON CONFLICT (steam_id) 
        DO UPDATE SET
          data = EXCLUDED.data,
          updated_at = NOW()
        RETURNING *
      `;
    const result = await pool.query(q, [
      stats.steamId,
      JSON.stringify(stats.data),
    ]);

    const dbStats = result.rows[0];

    return {
      id: dbStats.id,
      steamId: dbStats.steam_id,
      data: dbStats.data,
      createdAt: dbStats.created_at || null,
      updatedAt: dbStats.updated_at || null,
    };
  },

  async get(steamId: bigint): Promise<PhasmophobiaStats | null> {
    const q = `
        SELECT 
          id,
          steam_id as "steamId",
          data
        FROM phasmophobia_stats
        WHERE steam_id = $1;
      `;
    const result = await pool.query(q, [steamId]);

    if (result.rows.length === 0) {
      return null;
    }

    return {
      ...result.rows[0],
      createdAt: null,
      updatedAt: null,
    };
  },
});
