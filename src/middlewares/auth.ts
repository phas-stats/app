import { Request, Response, NextFunction } from "express";
import { JwtUtils, getCookieConfig } from "../utils";
import { RedisClientType } from "redis";
import logger from "../utils/logger";

export function AuthMiddleware(redisClient: RedisClientType<any, any, any>) {
  return async function authenticateJWT(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const accessToken = req.cookies?.accessToken;
      const refreshToken = req.cookies?.refreshToken;
      // Case 1: No tokens at all
      if (!accessToken && !refreshToken) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // Case 2: Valid access token
      if (accessToken) {
        const isBlacklisted = await redisClient.get(`blacklist:${accessToken}`);
        if (isBlacklisted) {
          return res.status(403).json({ error: "Token revoked" });
        }

        try {
          const decoded = (await JwtUtils.verifyAccessToken(accessToken)) as {
            steamId: bigint;
            iat: number;
            exp: number;
          };
          req.user = { steamId: decoded.steamId };
          return next();
        } catch (error: any) {
          if (error.name !== "TokenExpiredError" || !refreshToken) {
            return res.status(403).json({ error: "Invalid token" });
          }
        }
      }

      // Case 3: Need to refresh tokens
      if (refreshToken) {
        try {
          const refreshTokenData = (await JwtUtils.verifyRefreshToken(
            refreshToken
          )) as { steamId: bigint; iat: number; exp: number };
          const storedRefreshToken = await redisClient.get(
            `refreshToken:${refreshTokenData.steamId}`
          );

          if (storedRefreshToken !== refreshToken) {
            return res.status(403).json({ error: "Invalid refresh token" });
          }

          const accessCfg = getCookieConfig("access");
          const refreshCfg = getCookieConfig("refresh");
          // Generate new tokens
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
            await JwtUtils.generateTokens(refreshTokenData);

          // Update refresh token in Redis
          await redisClient.set(
            `refreshToken:${refreshTokenData.steamId}`,
            newRefreshToken,
            { EX: refreshCfg.maxAge / 1000 }
          );

          // Blacklist the old access token if it exists
          if (accessToken) {
            await redisClient.set(`blacklist:${accessToken}`, "1", {
              EX: accessCfg.maxAge / 1000,
            });
          }

          // Set new cookies
          res.cookie("accessToken", newAccessToken, accessCfg);
          res.cookie("refreshToken", newRefreshToken, refreshCfg);

          req.user = refreshTokenData;
          return next();
        } catch (refreshError) {
          logger.error("Refresh token error:", refreshError);
          return res
            .status(403)
            .json({ error: "Invalid or expired refresh token" });
        }
      }

      // If we get here, no valid auth scenario matched
      return res.status(401).json({ error: "Authentication required 2" });
    } catch (err) {
      logger.error("Auth middleware error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
