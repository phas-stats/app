import { Pool } from "pg";
import { UploadStats } from "../../interfaces/uploadStats";

export const UploadStatsDAL = (pool: Pool) => ({
  async upsert(uploadStats: Omit<UploadStats, "createdAt" | "updatedAt">): Promise<UploadStats> {
    const q = `
      INSERT INTO upload_stats (
        data
      ) VALUES ($1)
      RETURNING *
    `;
    const result = await pool.query(q, [uploadStats.data]);
    return result.rows[0];
  },

  async getAll(): Promise<UploadStats[]> {
    const q = `
      SELECT * FROM upload_stats;
    `;
    const result = await pool.query(q);
    return result.rows;
  },

  async count(): Promise<number> {
    const q = `
      SELECT COUNT(*) as count FROM upload_stats;
    `;
    const result = await pool.query(q);
    return parseInt(result.rows[0].count, 10);
  },
});

