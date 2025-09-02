import { AppError, HttpCode } from "../types";
import logger from "./logger";

export const resolveSteamId = async (identifier: string): Promise<string> => {
  const communityBaseURI = "https://steamcommunity.com";
  identifier = identifier.trim().replace(/\/+$/, "");

  // If it's already a SteamID64 (17 digits)
  if (/^7656119[0-9]{10}$/.test(identifier)) {
    return identifier;
  }

  // Handle SteamID2 format (STEAM_0:0:XXXXXX)
  if (identifier.startsWith("STEAM_")) {
    const parts = identifier.split(":");
    if (parts.length === 3) {
      try {
        const steamId64 =
          BigInt(parts[2]) * BigInt(2) +
          BigInt(76561197960265728) +
          BigInt(parts[1]);
        return steamId64.toString();
      } catch (e) {
        logger.warn(`Invalid SteamID2 format: ${identifier}`);
        throw new AppError(
          `Invalid SteamID2 format`,
          HttpCode.VALIDATION_ERROR
        );
      }
    }
    logger.warn(`Invalid SteamID2 format: ${identifier}`);
    throw new AppError(`Invalid SteamID2 format`, HttpCode.VALIDATION_ERROR);
  }

  // Handle SteamID3 format ([U:1:XXXXXX])
  const steamId3Match = identifier.match(/^\[U:1:(\d+)\]$/);
  if (steamId3Match) {
    try {
      const steamId64 = BigInt(steamId3Match[1]) + BigInt(76561197960265728);
      return steamId64.toString();
    } catch (e) {
      logger.warn(`Invalid SteamID3 format: ${identifier}`);
      throw new AppError(`Invalid SteamID3 format`, HttpCode.VALIDATION_ERROR);
    }
  }

  // Handle custom URL (either full URL or just the ID part)
  let customUrl = identifier;
  if (identifier.startsWith("http")) {
    try {
      const url = new URL(identifier);
      // Handle both /id/username and /profiles/steamid64 formats
      if (url.pathname.startsWith("/id/")) {
        customUrl = url.pathname.split("/")[2] || "";
      } else if (url.pathname.startsWith("/profiles/")) {
        const idFromProfile = url.pathname.split("/")[2] || "";
        if (/^7656119[0-9]{10}$/.test(idFromProfile)) {
          return idFromProfile;
        }
      }
    } catch (e) {
      logger.warn(`Invalid Steam URL: ${identifier}`);
      throw new AppError(`Invalid Steam URL`, HttpCode.VALIDATION_ERROR);
    }
  }

  // If we have a custom URL (either from above or directly provided)
  if (customUrl) {
    try {
      // First try the XML API method
      const response = await fetch(`${communityBaseURI}/id/${customUrl}?xml=1`);
      if (!response.ok) {
        logger.warn(`Failed to fetch steamId from custon URL: ${identifier}`);
        throw new AppError(
          `Failed to fetch steamId from custon URL`,
          HttpCode.VALIDATION_ERROR
        );
      }
      const text = await response.text();
      const match = text.match(/<steamID64>(\d+)<\/steamID64>/);
      if (match && match[1]) {
        return match[1];
      }

      // If XML method fails, try scraping the HTML page
      const htmlResponse = await fetch(`${communityBaseURI}/id/${customUrl}`);
      if (!htmlResponse.ok) {
        logger.warn(`Failed to fetch steamId from custon URL: ${identifier}`);
        throw new AppError(
          `Failed to fetch steamId from custon URL`,
          HttpCode.VALIDATION_ERROR
        );
      }
      const html = await htmlResponse.text();
      const steamIdMatch = html.match(/g_rgProfileData = .*?"steamid":"(\d+)"/);
      if (steamIdMatch && steamIdMatch[1]) {
        return steamIdMatch[1];
      }
    } catch (error) {
      logger.warn("Error resolving custom URL:", error);
      throw new AppError(
        `Could not resolve Steam ID from custom URL: ${customUrl}. The profile might be private or doesn't exist.`,
        HttpCode.FORBIDDEN
      );
    }
  }

  throw new AppError(
    `Could not resolve Steam ID from provided identifier: ${identifier}. Supported formats: SteamID64, SteamID2, SteamID3, or custom URL.`,
    HttpCode.BAD_REQUEST
  );
};
