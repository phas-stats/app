import { Pool } from "pg";
import passport from "passport";
import { Strategy as SteamStrategy } from "passport-steam";
import { Router, Request, Response, RequestHandler } from "express";
import { JwtUtils, getCookieConfig, getRandomSteamApiKey } from "../utils";
import { User } from "../interfaces";
import { config } from "../config";
import { AuthMiddleware, UserMiddleware, rateLimiter } from "../middlewares";
import logger from "../utils/logger";
import { AppError, HttpCode } from "../types";
import { PhasmophobiaStatsDAL, OverallPhasmophobiaStatsDAL } from "../db/dals";
import { processUserStatsForOverallStats } from "../utils/overallStatsProcessor";
import { diffOverallStats } from "../utils/diff";

// Private function to handle phasmophobia stats from cookie save file id
const processSavedFileDataFromCookie = async (
  req: Request,
  res: Response,
  redisClient: any,
  pool: Pool,
  steamUser: User
): Promise<void> => {
  const saveFileSessionId = req.cookies?.saveFileData;
  if (!saveFileSessionId) {
    return;
  }

  try {
    const statsDataString = await redisClient.get(`saveFileData:${saveFileSessionId}`);
    if (!statsDataString) {
      return;
    }

    const newStats = JSON.parse(statsDataString);
    
    // Use backend components directly instead of APIWrapper
    const phasmophobiaStatsDAL = PhasmophobiaStatsDAL(pool);
    const overallStatsDAL = OverallPhasmophobiaStatsDAL(pool);
    
    // Process the stats data for authenticated user
    const existingStats = await phasmophobiaStatsDAL.get(steamUser.steamId);

    await phasmophobiaStatsDAL.upsert({
      steamId: steamUser.steamId,
      data: newStats,
    });

    let overallStatsData;
    if (existingStats && existingStats.data) {
      // First process both datasets to the same structure
      const processedExisting = processUserStatsForOverallStats(
        existingStats.data
      );
      const processedNew = processUserStatsForOverallStats(newStats);

      overallStatsData = diffOverallStats(
        processedExisting,
        processedNew
      );
    } else {
      overallStatsData = processUserStatsForOverallStats(newStats);
    }
    await overallStatsDAL.upsert(overallStatsData);

    // Clean up the temporary cookie data
    await redisClient.del(`saveFileData:${saveFileSessionId}`);
    res.clearCookie("saveFileData", getCookieConfig("saveFileData"));
    
    logger.info(`Processed saved file data for authenticated user ${steamUser.steamId}`);
  } catch (cookieError) {
    logger.error(`Error processing saved file data for user ${steamUser.steamId}: ${cookieError}`);
    // Don't fail the authentication process if cookie processing fails
  }
};

export default (pool: Pool, redisClient: any) => {
  const router = Router();

  passport.use(
    new SteamStrategy(
      {
        returnURL: `${config.SITE_DOMAIN}/api/auth/steam/callback`,
        realm: `${config.SITE_DOMAIN}`,
        apiKey: getRandomSteamApiKey(),
      },
      (
        _identifier: string,
        profile: any,
        done: (
          error: any,
          user?: Express.User | false,
          info?: { message: string }
        ) => void
      ) => {
        const profileData = profile._json;
        const user: User = {
          steamId: BigInt(profileData.steamid),
          personaName: profileData.personaname,
          communityVisibilityState: profileData.communityvisibilitystate,
          profileUrl: profileData.profileurl,
          avatarFull: profileData.avatarfull,
          countryCode: profileData.loccountrycode,
          stateCode: profileData.locstatecode,
          cityId: profileData.loccityid,
          timeCreated: profileData.timecreated
            ? new Date(profileData.timecreated * 1000)
            : null,
        };
        if (user.communityVisibilityState !== 3) {
          // false passed here to let a user go to /steam where he will get redirected to failureRedirect
          return done(null, false, { message: "User profile is not public" });
        }
        done(null, user);
      }
    )
  );

  const userMiddleware = UserMiddleware(pool);
  const authenticateJWT = AuthMiddleware(redisClient) as RequestHandler;

  router.get(
    "/steam",
    rateLimiter(redisClient, { windowMs: 24 * 60 * 60 * 1000, max: 50 }),
    passport.authenticate("steam", {
      session: false,
      failureRedirect: `${config.SITE_DOMAIN}/`,
    })
  );

  router.get(
    "/steam/callback",
    rateLimiter(redisClient, { windowMs: 24 * 60 * 60 * 1000, max: 50 }),
    (req, res, next) => {
      passport.authenticate(
        "steam",
        { session: false },
        (err: any, user: User | false, info: { message: string }) => {
          if (err || !user) {
            const message = encodeURIComponent(
              info?.message || "Authentication failed"
            );
            logger.warn(`Steam authentication failed: ${info?.message}`);
            return res.redirect(
              `${config.SITE_DOMAIN}/auth/failed?error=${message}`
            );
          }

          logger.info(
            `User ${user.steamId} authenticated successfully via Steam`
          );

          req.user = user;
          next();
        }
      )(req, res, next);
    },
    async (req: Request, res: Response) => {
      if (!req.user) {
        logger.error("User not found in request after Steam callback");
        throw new AppError("User not found in request", HttpCode.NOT_FOUND);
      }
      const steamUser = req.user as User;
      logger.info(`Processing auth callback for user ${steamUser.steamId}`);

      try {
        const { accessToken, refreshToken } = await JwtUtils.generateTokens(
          steamUser
        );
        logger.info(`Generated tokens for user ${steamUser.steamId}`);
        const accessCfg = getCookieConfig("access");
        const refreshCfg = getCookieConfig("refresh");
        await redisClient.set(
          `refreshToken:${steamUser.steamId}`,
          refreshToken,
          { EX: refreshCfg.maxAge / 1000 }
        );
        logger.info(`Stored refresh token for user ${steamUser.steamId}`);

        const gameAndAchievements = await userMiddleware.getGameAndAchievements(
          steamUser.steamId
        );
        const userData = {
          profile: steamUser,
          game: gameAndAchievements.game,
          achievements: gameAndAchievements.achievements,
        };
        await userMiddleware.create(userData);
        logger.info(`Created or updated user ${steamUser.steamId}`);

        // Process saved file data from cookie if available
        await processSavedFileDataFromCookie(req, res, redisClient, pool, steamUser);

        res.cookie("accessToken", accessToken, accessCfg);
        res.cookie("refreshToken", refreshToken, refreshCfg);

        res.redirect(
          `${config.SITE_DOMAIN}/profile/${steamUser.steamId}`
        );
      } catch (error) {
        logger.error(
          `Auth callback error for user ${steamUser.steamId}: ${error}`
        );
        const message = encodeURIComponent(
          error instanceof Error ? error.message : "An unknown error occurred."
        );
        res.redirect(
          `${config.SITE_DOMAIN}/auth/failed?error=${message}`
        );
      }
    }
  );

  // should be kept POST, otherwise caching logic messes with my auth logic
  // and steamId is retrieved, despite passing auth through Steam OpenID
  router.post("/verify", authenticateJWT, (req: Request, res: Response) => {
    res.json({ user: req.user });
  });

  router.get(
    "/logout",
    authenticateJWT,
    async (req: Request, res: Response) => {
      try {
        if (!req.user) {
          logger.warn("Logout attempt without authentication");
          res.status(401).json({ error: "User not authenticated" });
          return; // Still need this to stop execution
        }

        const steamUser = req.user as { steamId: bigint };
        logger.info(`Logging out user ${steamUser.steamId}`);
        await redisClient.del(`refreshToken:${steamUser.steamId}`);

        const accessToken = req.cookies?.accessToken;
        if (accessToken) {
          try {
            const decoded = (await JwtUtils.verifyAccessToken(accessToken)) as {
              exp?: number;
            };
            if (decoded?.exp) {
              const ttl = Math.max(
                0,
                decoded.exp - Math.floor(Date.now() / 1000)
              );
              if (ttl > 0) {
                await redisClient.set(`blacklist:${accessToken}`, "1", {
                  EX: ttl,
                });
              }
            }
          } catch (error) {
            logger.error(
              `Token verification error during logout for user ${steamUser.steamId}: ${error}`
            );
          }
        }

        res.clearCookie("accessToken", getCookieConfig("access"));
        res.clearCookie("refreshToken", getCookieConfig("refresh"));

        res.json({
          success: true,
          message: "Logged out successfully",
          steamId: steamUser.steamId,
        });
        logger.info(`User ${steamUser.steamId} logged out successfully`);
      } catch (error) {
        logger.error(`Logout error: ${error}`);
        res.status(500).json({
          error: "Logout failed",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  return router;
};
