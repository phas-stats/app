import { Metadata } from "next";
import ProfileClient from "./components/Client";
import { mainMetadata } from "@/components/Metadata";
import { UserDAL } from "@/db/dals";
import pool from "@/db/pool";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ steamId: string }>;
}): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const steamId = resolvedParams.steamId;

    const user = await UserDAL(pool).get(BigInt(steamId));

    return {
      ...mainMetadata,
      title: `${user.personaName}'s Profile - Phas Stats`,
      description: `Profile of ${user.personaName} and their Phasmophobia statistics`,
      alternates: {
        canonical: `/profile/${steamId}`,
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);

    // Get the steamId from params for fallback
    const resolvedParams = await params;
    const steamId = resolvedParams.steamId;

    return {
      ...mainMetadata,
      title: `User Profile - Phas Stats`,
      description: `Phasmophobia player statistics`,
      alternates: {
        canonical: `/profile/${steamId}`,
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