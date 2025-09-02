import * as jwt from "jsonwebtoken";
import { config } from "../config";

export const JwtUtils = {
  async generateTokens(user: {steamId: bigint}) {
    const accessToken = jwt.sign(
      {
        steamId: user.steamId,
      },
      config.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      { steamId: user.steamId },
      config.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
  },

  async signAccessToken(payload: {steamId: bigint}): Promise<string> {
    return jwt.sign(payload, config.JWT_ACCESS_SECRET, { expiresIn: "15m" });
  },
  async signRefreshToken(payload: {steamId: bigint}): Promise<string> {
    return jwt.sign(payload, config.JWT_REFRESH_SECRET, { expiresIn: "7d" });
  },

  async verifyAccessToken(token: string): Promise<{ steamId: bigint }> {
    return jwt.verify(token, config.JWT_ACCESS_SECRET) as { steamId: bigint };
  },

  async verifyRefreshToken(token: string): Promise<{ steamId: bigint }> {
    return jwt.verify(token, config.JWT_REFRESH_SECRET) as { steamId: bigint };
  },
  async decode(token: string) {
    return jwt.decode(token);
  },
};
