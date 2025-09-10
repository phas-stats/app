import { MetadataRoute } from 'next'
import { APIWrapper } from '@/services/be/api'
import { config } from '@/config'

const baseUrl = config.SITE_DOMAIN

async function getUserProfiles(): Promise<{ steamId: string, lastUpdated: Date }[]> {
  const userProfiles = await APIWrapper.getUserIds()

  return userProfiles.map((steamId: string) => ({
    steamId: steamId,
    lastUpdated: new Date(),
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const currentDate = new Date()
  
  const staticRoutes = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: currentDate,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    },
    {
      url: `${baseUrl}/leaderboard`,
      lastModified: currentDate,
      changeFrequency: 'daily' as const,
      priority: 0.7,
    }
  ]

  try {
    const userProfiles = await getUserProfiles()
    const profileRoutes = userProfiles.map(user => ({
      url: `${baseUrl}/profile/${user.steamId}`,
      lastModified: user.lastUpdated,
      changeFrequency: 'daily' as const,
      priority: 0.2,
    }))

    return [...staticRoutes, ...profileRoutes]
  } catch (error) {
    console.error('Failed to fetch user profiles for sitemap:', error)
    return staticRoutes
  }
}