import { config } from "../config";
import { steamApiRequestsCounter } from "../monitoring/metrics";

export const getRandomSteamApiKey = (): string => {
  const keys = config.STEAM_API_KEYS;
  const randomIndex = Math.floor(Math.random() * keys.length);
  const selectedKey = keys[randomIndex];
  steamApiRequestsCounter.inc({ token: selectedKey.slice(0, 5) });
  return selectedKey;
};

export const getShuffledApiKeys = (): string[] => {
  const apiKeys = [...config.STEAM_API_KEYS];

  for (let i = apiKeys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [apiKeys[i], apiKeys[j]] = [apiKeys[j], apiKeys[i]];
  }

  return apiKeys;
};
