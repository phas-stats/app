import { MetadataRoute } from "next";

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
          "/assets_use",
        ],
        disallow: ["/auth/*", "/file-upload", "/api/*", "/_next/*", "/admin/*"],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_SITE_DOMAIN}/sitemap.xml`,
  };
}
