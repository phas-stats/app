import { MetadataRoute } from "next";
import { config } from "@/config";
import { UserDAL } from "@/db/dals";
import pool from "@/db/pool";

const baseUrl = config.SITE_DOMAIN;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const currentDate = new Date();

  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: currentDate,
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/leaderboard`,
      lastModified: currentDate,
      changeFrequency: "daily" as const,
      priority: 0.7,
    },
  ];

  try {
    const responses = await UserDAL(pool).getIds();
    const userProfiles = responses.map((steamId: string) => ({
      steamId: steamId,
      lastUpdated: new Date(),
    }));
    const profileRoutes = userProfiles.map((user) => ({
      url: `${baseUrl}/profile/${user.steamId}`,
      lastModified: user.lastUpdated,
      changeFrequency: "daily" as const,
      priority: 0.2,
    }));

    return [...staticRoutes, ...profileRoutes];
  } catch (error) {
    console.error("Failed to fetch user profiles for sitemap:", error);
    return staticRoutes;
  }
}
