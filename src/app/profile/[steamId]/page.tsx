import { Metadata } from "next";
import ProfileClient from "./components/Client";
import { mainMetadata } from "@/components/Metadata";
import { config } from "@/config";
import { APIWrapper } from "@/services/be/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ steamId: string }>;
}): Promise<Metadata> {
  try {
    // Await the params promise first
    const resolvedParams = await params;
    const steamId = resolvedParams.steamId;
    const user = await APIWrapper.getUser(BigInt(steamId), config.APP_ID);

    return {
      ...mainMetadata,
      title: `${user.profile.personaName}'s Profile - Phas Stats`,
      description: `Profile of ${user.profile.personaName} and their Phasmophobia statistics`,
      alternates: {
        canonical: `/profile/${steamId}`,
      },
    };
  } catch (error) {
    const resolvedParams = await params;
    return {
      ...mainMetadata,
      title: `User Profile - Phas Stats`,
      description: `Phasmophobia player statistics`,
      alternates: {
        canonical: `/profile/${resolvedParams.steamId}`,
      },
    };
  }
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ steamId: string }>;
}) {
  // Await the params promise before passing to client component
  const resolvedParams = await params;
  return <ProfileClient params={resolvedParams} />;
}
