import { Pool } from "pg";
import { User } from "../../interfaces/user";

export const UserDAL = (pool: Pool) => ({
  async upsert(user: Omit<User, "createdAt" | "updatedAt">): Promise<User> {
    const q = `
      INSERT INTO users (
        steam_id, 
        community_visibility_state,
        persona_name, 
        profile_url, 
        avatar_full, 
        country_code, 
        state_code, 
        city_id, 
        time_created
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (steam_id) 
      DO UPDATE SET
        community_visibility_state = EXCLUDED.community_visibility_state,
        persona_name = EXCLUDED.persona_name,
        profile_url = EXCLUDED.profile_url,
        avatar_full = EXCLUDED.avatar_full,
        country_code = EXCLUDED.country_code,
        state_code = EXCLUDED.state_code,
        city_id = EXCLUDED.city_id,
        time_created = EXCLUDED.time_created,
        updated_at = NOW()
      RETURNING *
    `;
    const result = await pool.query(q, [
      user.steamId,
      user.communityVisibilityState,
      user.personaName,
      user.profileUrl,
      user.avatarFull,
      user.countryCode,
      user.stateCode,
      user.cityId,
      user.timeCreated,
    ]);

    const dbUser = result.rows[0];

    return {
      steamId: dbUser.steam_id,
      communityVisibilityState: dbUser.community_visibility_state,
      personaName: dbUser.persona_name,
      profileUrl: dbUser.profile_url,
      avatarFull: dbUser.avatar_full,
      countryCode: dbUser.country_code,
      stateCode: dbUser.state_code,
      cityId: dbUser.city_id,
      timeCreated: dbUser.time_created,
    };
  },
  async get(steamId: bigint): Promise<User> {
    const q = `
      SELECT 
        steam_id as "steamId",
        community_visibility_state as "communityVisibilityState",
        persona_name as "personaName",
        profile_url as "profileUrl",
        avatar_full as "avatarFull",
        country_code as "countryCode",
        state_code as "stateCode",
        city_id as "cityId",
        time_created as "timeCreated",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM users
      WHERE steam_id = $1;
    `;
    const result = await pool.query(q, [steamId]);
    return result.rows[0];
  },

  async getIds(): Promise<string[]> {
    const result = await pool.query("SELECT steam_id FROM users");
    return result.rows.map((row) => row.steam_id);
  },

  async count(): Promise<number> {
    const result = await pool.query("SELECT COUNT(*) as count FROM users");
    return parseInt(result.rows[0].count, 10);
  },
});
