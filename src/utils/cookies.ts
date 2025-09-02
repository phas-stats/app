import { config } from "../config";

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax" | "strict" | "none";
  maxAge: number;
  path?: string;
  domain?: string;
};

export const getCookieConfig = (type: "access" | "refresh"): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: (type === "access" ? config.JWT_ACCESS_EXP : config.JWT_REFRESH_EXP),
  path: "/",
  domain: process.env.COOKIE_DOMAIN || undefined,
});
