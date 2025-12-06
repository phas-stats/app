import { Pool } from "pg";
import {
  User,
  UserData,
  UserGame,
  GetGamesResponse,
  GetUserProfileResponse,
  GetAchievementsResponse,
  UserDataWithDetailedAchievements,
  AchievementDetails,
  PhasmophobiaStats,
} from "../interfaces";
import { SteamAPIWrapper } from "../services/steam/api";
import {
  UserDAL,
  UserGameDAL,
  UserGameAchievementDAL,
  PhasmophobiaStatsDAL,
} from "../db/dals";
import { AppError, HttpCode } from "../types";

export const UserMiddleware = (pool: Pool) => ({
  async getDataFromAPI(
    steamId: bigint,
    appId: number = 739630
  ): Promise<UserData> {
    const client = SteamAPIWrapper();

    const [profileResult, gamesResult, achievementsResult] = await Promise.all([
      client.getUserProfile(steamId) as Promise<GetUserProfileResponse>,
      client.getUserGameInfo(steamId) as Promise<GetGamesResponse>,
      client.getPlayerAchievements(
        steamId,
        appId
      ) as Promise<GetAchievementsResponse>,
    ]);

    const profile: User = profileResult.response.players.player[0];
    const game = gamesResult.response.games.find(
      (game) => game.appId === appId
    );

    if (!game) {
      throw new AppError(
        `User doesn't own the game with appId ${appId}`,
        HttpCode.NOT_FOUND
      );
    }

    return {
      profile,
      game,
      achievements: achievementsResult.playerstats.achievements,
    };
  },

  async getGameAndAchievements(
    steamId: bigint,
    appId: number = 739630
  ): Promise<Omit<UserData, "profile">> {
    const client = SteamAPIWrapper();

    const [gamesResult, achievementsResult] = await Promise.all([
      client.getUserGameInfo(steamId) as Promise<GetGamesResponse>,
      client.getPlayerAchievements(
        steamId,
        appId
      ) as Promise<GetAchievementsResponse>,
    ]);

    const game = gamesResult.response.games.find(
      (game) => game.appId === appId
    );

    if (!game) {
      throw new AppError(
        `User doesn't own the game with appId ${appId}`,
        HttpCode.NOT_FOUND
      );
    }

    if (game.playtimeHours === 0) {
      throw new AppError(
        `User's statistics for the game with appId ${appId} are not available`,
        HttpCode.NOT_FOUND
      );
    }

    return {
      game,
      achievements: achievementsResult.playerstats.achievements,
    };
  },

  async create(userData: UserData) {
    const client = await pool.connect();
    const { profile, game, achievements } = userData;

    try {
      await client.query("BEGIN");

      const user = await UserDAL(pool).upsert(profile);
      await UserGameDAL(pool).upsert(game);

      if (Array.isArray(achievements)) {
        for (const achievement of achievements) {
          await UserGameAchievementDAL(pool).upsert({
            appId: game.appId,
            steamId: profile.steamId,
            achievementName: achievement.achievementName || "",
            completed: achievement.completed || false,
            unlockedAt: achievement.unlockedAt
              ? new Date(achievement.unlockedAt)
              : null,
            hoursSinceUnlock: achievement.hoursSinceUnlock,
          });
        }
      }

      await client.query("COMMIT");
      return user;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  async getRanked(appId = 739630, page = 1, pageSize = 10) {
    const offset = (page - 1) * pageSize;

    const q = `
      WITH user_stats AS (
        SELECT 
          u.steam_id,
          u.persona_name,
          u.profile_url,
          u.avatar_full,
          u.country_code,
          COALESCE(ug.playtime_hours, 0) AS playtime_hours,
          COUNT(uga.id) FILTER (WHERE uga.completed = true) AS achievement_count,
          CASE WHEN ps.id IS NOT NULL THEN true ELSE false END as has_stats
        FROM users u
        LEFT JOIN user_game ug ON 
          u.steam_id = ug.steam_id AND 
          ug.app_id = $1
        LEFT JOIN user_game_achievement uga ON 
          u.steam_id = uga.steam_id AND 
          ug.app_id = uga.app_id AND
          uga.completed = true
        LEFT JOIN phasmophobia_stats ps ON
          u.steam_id = ps.steam_id
        GROUP BY u.steam_id, ug.playtime_hours, ps.id
      ),
      ranked_users AS (
        SELECT 
          steam_id,
          ROW_NUMBER() OVER (ORDER BY playtime_hours DESC, achievement_count DESC) as place
        FROM user_stats
      )
      SELECT 
        us.steam_id,
        us.persona_name,
        us.profile_url,
        us.avatar_full,
        us.country_code,
        us.playtime_hours,
        us.achievement_count,
        us.has_stats,
        ru.place
      FROM user_stats us
      JOIN ranked_users ru ON us.steam_id = ru.steam_id
      ORDER BY ru.place
      LIMIT $2 OFFSET $3;
    `;

    const result = await pool.query(q, [appId, pageSize, offset]);

    const q1 = `SELECT COUNT(*) FROM users`;
    const countResult = await pool.query(q1);
    const total = parseInt(countResult.rows[0].count, 10);

    return {
      data: result.rows,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  },

  async get(
    steamId: bigint,
    appId: number = 739630
  ): Promise<UserDataWithDetailedAchievements> {
    const q = `
      WITH user_stats AS (
        SELECT 
          ug.steam_id,
          ug.app_id,
          ug.playtime_hours,
          COUNT(uga.achievement_name) FILTER (WHERE uga.completed = true) as achievement_count
        FROM user_game ug
        LEFT JOIN user_game_achievement uga ON ug.steam_id = uga.steam_id AND ug.app_id = uga.app_id
        WHERE ug.app_id = $2
        GROUP BY ug.steam_id, ug.app_id, ug.playtime_hours
      ),
      ranked_users AS (
        SELECT 
          steam_id,
          RANK() OVER (ORDER BY playtime_hours DESC, achievement_count DESC) as place
        FROM user_stats
      )
      SELECT 
        -- User fields
        u.steam_id,
        u.persona_name,
        u.community_visibility_state,
        u.profile_url,
        u.avatar_full,
        u.country_code,
        u.state_code,
        u.city_id,
        u.time_created,
        
        -- Game fields
        ug.app_id,
        g.name as game_name,  -- Added game name
        ug.playtime_hours,
        ug.last_played,
        
        -- Achievement fields
        uga.achievement_name,
        uga.completed,
        uga.unlocked_at,
        uga.hours_since_unlock,
        uga.formatted_date,
        
        -- Achievement details
        ga.display_name_en as achievement_display_name,
        ga.description_en as achievement_description,
        ga.display_name_ru as achievement_display_name_ru,
        ga.description_ru as achievement_description_ru,
        ga.display_name_de as achievement_display_name_de,
        ga.description_de as achievement_description_de,
        ga.icon as achievement_icon,
        ga.icon_gray as achievement_icon_gray,
        ga.hidden as achievement_hidden,
        ga.global_percentage as achievement_global_percentage,
        
        -- Phasmophobia Stats fields
        ps.id as phasmophobia_stats_id,
        ps.data as phasmophobia_stats_data,
        ps.created_at as phasmophobia_stats_created_at,
        ps.updated_at as phasmophobia_stats_updated_at,
        
        -- Ranking
        ru.place
      FROM users u
      LEFT JOIN user_game ug ON u.steam_id = ug.steam_id AND ug.app_id = $2
      LEFT JOIN games g ON ug.app_id = g.app_id  -- Join to get game name
      LEFT JOIN user_game_achievement uga ON u.steam_id = uga.steam_id AND ug.app_id = uga.app_id
      LEFT JOIN game_achievement ga ON uga.app_id = ga.app_id AND uga.achievement_name = ga.name  -- Join for achievement details
      LEFT JOIN phasmophobia_stats ps ON u.steam_id = ps.steam_id  -- Join to get phasmophobia stats
      LEFT JOIN ranked_users ru ON u.steam_id = ru.steam_id
      WHERE u.steam_id = $1
      ORDER BY uga.unlocked_at DESC;
    `;

    const result = await pool.query(q, [steamId, appId]);

    if (result.rows.length === 0 || !result.rows[0].steam_id) {
      throw new AppError("User not found", HttpCode.NOT_FOUND);
    }

    const firstRow = result.rows[0];
    const profile: Omit<User, "createdAt" | "updatedAt"> = {
      steamId: firstRow.steam_id,
      personaName: firstRow.persona_name,
      communityVisibilityState: firstRow.community_visibility_state,
      profileUrl: firstRow.profile_url,
      avatarFull: firstRow.avatar_full,
      countryCode: firstRow.country_code,
      stateCode: firstRow.state_code,
      cityId: firstRow.city_id,
      timeCreated: firstRow.time_created,
    };

    const game: Omit<UserGame, "createdAt" | "updatedAt"> & {
      gameName: string;
    } = {
      appId: firstRow.app_id,
      steamId: firstRow.steam_id,
      playtimeHours: firstRow.playtime_hours,
      lastPlayed: firstRow.last_played,
      gameName: firstRow.game_name,
    };

    const achievements: AchievementDetails[] = [];
    result.rows.forEach((row) => {
      if (row.achievement_name) {
        achievements.push({
          appId: row.app_id,
          steamId: row.steam_id,
          achievementName: row.achievement_name,
          completed: row.completed,
          unlockedAt: row.unlocked_at,
          hoursSinceUnlock: row.hours_since_unlock,
          formattedDate: row.formatted_date,

          // Achievement metadata
          displayNameEn: row.achievement_display_name,
          descriptionEn: row.achievement_description,
          displayNameRu: row.achievement_display_name_ru,
          descriptionRu: row.achievement_description_ru,
          displayNameDe: row.achievement_display_name_de,
          descriptionDe: row.achievement_description_de,
          icon: row.achievement_icon,
          iconGray: row.achievement_icon_gray,
          hidden: row.achievement_hidden,
          globalPercentage: row.achievement_global_percentage,
        });
      }
    });

    // Process phasmophobia stats
    let phasmophobiaStats: PhasmophobiaStats | null = null;
    if (firstRow.phasmophobia_stats_id) {
      phasmophobiaStats = {
        id: firstRow.phasmophobia_stats_id,
        steamId: firstRow.steam_id,
        data: firstRow.phasmophobia_stats_data,
        createdAt: firstRow.phasmophobia_stats_created_at,
        updatedAt: firstRow.phasmophobia_stats_updated_at,
      };
    }

    return {
      profile,
      game,
      achievements,
      place: firstRow.place,
      phasmophobiaStats,
    };
  },

  async getPhasmophobiaStats(
    steamId: bigint
  ): Promise<PhasmophobiaStats | null> {
    return PhasmophobiaStatsDAL(pool).get(steamId);
  },

  async count(): Promise<number> {
    return UserDAL(pool).count();
  },
});
