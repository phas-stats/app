import { MetadataRoute } from "next";
import { config } from "@/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/faq",
          "/leaderboard",
          "/privacy",
          "/terms",
          "/profile/*",
          "/devlogs",
        ],
        disallow: ["/auth/*", "/file-upload", "/api/*", "/_next/*", "/admin/*"],
      },
    ],
    sitemap: `${config.SITE_DOMAIN}/sitemap.xml`,
  };
}
