import { config } from "../config";

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax" | "strict" | "none";
  maxAge: number;
  path?: string;
  domain?: string;
};

export const getCookieConfig = (
  type: "access" | "refresh" | "saveFileData"
): CookieOptions => {
  const domain = process.env.SITE_DOMAIN;
  const isProduction = process.env.NODE_ENV === "production";

  const cleanDomain = domain
    ? domain.replace(/^(https?:\/\/)?(www\.)?/, "")
    : undefined;

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge:
      type === "access"
        ? config.JWT_ACCESS_EXP
        : type === "refresh"
        ? config.JWT_REFRESH_EXP
        : 3600 * 1000,
    path: "/",
    ...(isProduction && cleanDomain ? { domain: cleanDomain } : {}),
  };
};
