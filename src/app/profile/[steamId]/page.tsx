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
    const resolvedParams = await params;
    const steamId = resolvedParams.steamId;

    // console.log("Generating metadata for Steam ID:", steamId);
    // const queryParams = new URLSearchParams({
    //   steamId: steamId.toString(),
    //   appId: config.APP_ID.toString(),
    // });

    // const response = await fetch(`http://localhost:5173/api/user?${queryParams}`);
    
    // if (!response.ok) {
    //   throw new Error(`API responded with status ${response.status}`);
    // }
    
    // const user = await response.json(); // Parse the JSON response
    const user = await APIWrapper.getUser(BigInt(steamId), config.APP_ID);
    console.log("User data:", user);

    return {
      ...mainMetadata,
      title: `${user.profile.personaName}'s Profile - Phas Stats`,
      description: `Profile of ${user.profile.personaName} and their Phasmophobia statistics`,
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