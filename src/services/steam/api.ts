import {
  GetGamesResponse,
  GetAchievementsResponse,
  GetUserProfileResponse,
  GetGameAchievementResponse,
  GameAchievementAPI,
  GameAchievement,
  APILanguages,
  AchievementPercentage,
  GetGameAchievementPercentage,
} from "../../interfaces";
import { AppError, HttpCode } from "../../types";
import logger from "../../utils/logger";
import { getShuffledApiKeys } from "../../utils";
import { steamApiRequestsCounter } from "../../monitoring/metrics";

export const SteamAPIWrapper = () => {
  const baseURI = "https://api.steampowered.com";

  const _fetchFromAPI = async <T>(
    endpoint: string,
    params: Record<string, string | number>,
    retries = 3,
    initialDelay = 30000
  ): Promise<T> => {
    const apiKeys = getShuffledApiKeys();

    for (const apiKey of apiKeys) {
      if (!apiKey) {
        logger.crit("An empty API key was found in the configuration.");
        continue;
      }

      logger.debug(
        `Fetching from Steam API endpoint: ${endpoint} with key ${apiKey.slice(
          0,
          5
        )}...`
      );
      steamApiRequestsCounter.inc({ token: apiKey.slice(0, 5) });
      const url = `${baseURI}/${endpoint}/v1/?key=${apiKey}&${new URLSearchParams(
        params as Record<string, string>
      )}`;

      const response = await fetch(url);

      if (response.status !== HttpCode.TOO_MANY_REQUESTS) {
        return (await response.json()) as T;
      }

      logger.debug(`API key ${apiKey.slice(0, 5)}... hit rate limit.`);
    }

    // If all keys are rate-limited, start retrying with the last key
    const lastKey = apiKeys[apiKeys.length - 1];
    logger.warn(
      `All keys are rate-limited. Retrying with the last key: ${lastKey.slice(
        0,
        5
      )}...`
    );

    for (let attempt = 1; attempt <= retries; attempt++) {
      const delay =
        initialDelay * Math.pow(2, attempt - 1) + Math.random() * 500;
      logger.debug(
        `Steam API fetch attempt ${attempt} failed. Retrying in ${Math.round(
          delay
        )}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, delay));

      const url = `${baseURI}/${endpoint}/v1/?key=${lastKey}&${new URLSearchParams(
        params as Record<string, string>
      )}`;

      const response = await fetch(url);
      if (response.status !== HttpCode.TOO_MANY_REQUESTS) {
        return (await response.json()) as T;
      }
    }

    logger.debug(
      "Maximum amount of retries exceeded for fetching data from Steam API"
    );
    throw new AppError(
      "Failed to fetch data, try again later",
      HttpCode.INTERNAL_SERVER_ERROR
    );
  };

  return {
    getUserGameInfo: async (steamId: bigint): Promise<GetGamesResponse> => {
      const raw = await _fetchFromAPI<any>("IPlayerService/GetOwnedGames", {
        steamid: steamId.toString(),
        include_played_free_games: 1,
      });

      if (!Array.isArray(raw.response.games)) {
        logger.warn(`User ${steamId} does not own any games`);
        throw new AppError(
          `User ${steamId} has no games or profile is private`,
          HttpCode.NOT_FOUND
        );
      }

      return {
        response: {
          gameCount: raw.response.game_count || 0,
          games: raw.response.games.map((g: any) => {
            return {
              appId: g.appid,
              steamId: steamId,
              playtimeHours: g.playtime_forever
                ? parseFloat((g.playtime_forever / 60).toFixed(2))
                : 0,
              lastPlayed: g.rtime_last_played
                ? new Date(g.rtime_last_played * 1000)
                : null,
            };
          }),
        },
      };
    },

    getPlayerAchievements: async (
      steamId: bigint,
      appId: number = 739630
    ): Promise<GetAchievementsResponse> => {
      const raw = await _fetchFromAPI<any>(
        "ISteamUserStats/GetPlayerAchievements",
        {
          steamid: steamId.toString(),
          appid: appId,
        }
      );
      if (!raw?.playerstats?.achievements) {
        logger.warn(
          `No achievement data found for user ${steamId} and app ${appId}`
        );
        throw new AppError(
          `No achievement data found for the given user`,
          HttpCode.NOT_FOUND
        );
      }

      return {
        playerstats: {
          achievements: raw.playerstats.achievements.map((a: any) => {
            return {
              achievementName: a.apiname,
              completed: a.achieved === 1,
              unlockedAt: a.unlocktime ? new Date(a.unlocktime * 1000) : null,
              hoursSinceUnlock: a.unlocktime
                ? parseFloat(
                    ((Date.now() / 1000 - a.unlocktime) / 3600).toFixed(2)
                  )
                : null,
              appId: appId.toString(),
              steamId: steamId,
            };
          }),
        },
      };
    },

    getUserProfile: async (
      steamId: bigint
    ): Promise<GetUserProfileResponse> => {
      const raw = await _fetchFromAPI<any>("ISteamUser/GetPlayerSummaries", {
        steamids: steamId.toString(),
      });

      if (!raw?.response?.players?.player) {
        logger.warn(`No profile data found for user ${steamId}`);
        throw new AppError(
          `User with SteamID ${steamId} not found or profile is private`,
          HttpCode.NOT_FOUND
        );
      }
      const user = raw.response.players.player[0];
      if (user.communityvisibilitystate !== 3) {
        throw new AppError(
          "Profile is not public. Please set your Steam profile to public and try again.",
          HttpCode.NOT_FOUND
        );
      }

      return {
        response: {
          players: {
            player: raw.response.players.player.map((p: any) => {
              return {
                steamId: p.steamid,
                personaName: p.personaname,
                communityVisibilityState: p.communityvisibilitystate || 1,
                profileUrl: p.profileurl || "",
                avatarFull: p.avatarfull || "",
                countryCode: p.loccountrycode || null,
                stateCode: p.locstatecode || null,
                cityId: p.loccityid || null,
                timeCreated: p.timecreated
                  ? new Date(p.timecreated * 1000)
                  : null,
              };
            }),
          },
        },
      };
    },

    getGameAchievements: async (
      appId: number = 739630
    ): Promise<Omit<GameAchievement, "globalPercentage">[]> => {
      const fetchByLanguage = async (
        lang: APILanguages
      ): Promise<Record<string, GameAchievementAPI>> => {
        const response = await _fetchFromAPI<GetGameAchievementResponse>(
          "ISteamUserStats/GetSchemaForGame",
          {
            appid: appId,
            l: lang,
          }
        );

        if (!response?.game?.availableGameStats?.achievements) {
          logger.warn(
            `No achievement schema found for app ${appId} in language ${lang}`
          );
          throw new AppError(
            `Failed to fetch data, try again later`,
            HttpCode.NOT_FOUND
          );
        }

        return Object.entries(
          response.game.availableGameStats.achievements
        ).reduce((acc: any, [key, ach]: [string, any]) => {
          acc[key] = {
            name: key,
            displayName: ach.displayName,
            description: ach.description || "",
            hidden: ach.hidden === 1,
            icon: ach.icon || "",
            iconGray: ach.icongray || "",
          };
          return acc;
        }, {});
      };

      const [en, ru, de] = await Promise.all([
        fetchByLanguage(APILanguages.en),
        fetchByLanguage(APILanguages.ru),
        fetchByLanguage(APILanguages.de),
      ]);

      const allAchievementKeys = Object.keys(en);
      if (allAchievementKeys.length === 0) {
        logger.warn(`No achievements found for app ${appId}`);
        throw new AppError(
          `No achievements found for app ${appId}`,
          HttpCode.NOT_FOUND
        );
      }

      return allAchievementKeys.map((name) => ({
        appId: appId,
        name,
        hidden: en[name].hidden === 1,
        icon: en[name].icon,
        iconGray: en[name].iconGray,
        displayNameEn: en[name].displayName,
        descriptionEn: en[name].description,
        displayNameRu: ru[name]?.displayName || en[name].displayName,
        descriptionRu: ru[name]?.description || en[name].description,
        displayNameDe: de[name]?.displayName || en[name].displayName,
        descriptionDe: de[name]?.description || en[name].description,
      }));
    },

    getGlobalAchievementPercentages: async (
      appId: number = 739630
    ): Promise<AchievementPercentage[]> => {
      const raw = await _fetchFromAPI<GetGameAchievementPercentage>(
        "ISteamUserStats/GetGlobalAchievementPercentagesForApp",
        {
          gameid: appId,
        }
      );

      if (!raw?.achievementpercentages?.achievements?.achievement) {
        logger.warn(`No global achievement percentages found for app ${appId}`);
        throw new AppError(
          `Failed to fetch data, try again later`,
          HttpCode.NOT_FOUND
        );
      }

      return raw.achievementpercentages.achievements.achievement.map(
        (a: any) => {
          return {
            name: a.name,
            percent: parseFloat(a.percent) || 0,
          };
        }
      );
    },
  };
};
