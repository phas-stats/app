"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ProfileStatsSection } from "@/app/profile/[steamId]/ProfileStatsSection";
import CountryFlag from "@/components/CountryFlag";
import SEO from "@/components/SEO";
import AchievementList from "@/app/profile/[steamId]/AchievementsList";
import { APIWrapper } from "@/services/be/api";
import { UserDataWithDetailedAchievements } from "@/interfaces";
import { useAppContext } from "@/providers/App";
import { useLayoutContext } from "@/providers/Layout";
import { useAuth } from "@/providers/Auth";

export default function Profile() {
  const params = useParams();
  const router = useRouter();
  const { setIsLoading } = useLayoutContext();
  const { appId } = useAppContext();
  const { isAuth, steamId: authSteamId } = useAuth();

  const steamId = params.steamId as string;

  const {
    data: userData,
    error,
    isLoading: isQueryLoading, // Rename to avoid conflict
    isError,
  } = useQuery<UserDataWithDetailedAchievements>({
    queryKey: ["user", steamId, appId],
    queryFn: () => APIWrapper.getUser(BigInt(steamId!), appId),
    staleTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: !!steamId,
  });

  useEffect(() => {
    setIsLoading(isQueryLoading);
  }, [isQueryLoading]);

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900 text-white">
        <div className="w-full max-w-md bg-gray-800 p-8 rounded-lg shadow-lg">
          <h1 className="text-3xl font-bold mb-6 text-center">
            Error Loading Profile
          </h1>
          <div className="p-4 mb-6 bg-red-900/50 border border-red-700 rounded text-red-300 text-center">
            {error?.message || "Profile not found"}
          </div>
          <button
            onClick={() => router.push("/")}
            className="w-full p-3 rounded-md bg-blue-600 hover:bg-blue-700 transition flex justify-center items-center"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Don't destructure until we know userData exists
  if (!userData) {
    return null; // or loading spinner
  }

  const { profile, game, achievements, place, phasmophobiaStats } = userData;
  const isCurrentUser = isAuth && BigInt(steamId!) === authSteamId;

  return (
    <>
      <SEO
        title={`${profile.personaName}'s profile - Phas Stats`}
        description={`Profile of ${profile.personaName} and their Phasmophobia statistics`}
        canonicalUrl={`/profile/${steamId}`} 
      />
      <div className="max-w-7xl mx-auto p-4 md:p-8 pt-16 text-white">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Profile Section */}
          <div className="w-full lg:w-1/3 flex flex-col items-center">
            <div className="relative group mb-6">
              <img
                src={profile.avatarFull}
                alt={`${profile.personaName}'s avatar`}
                className="w-48 h-48 rounded-lg object-cover border-2 border-blue-600 group-hover:border-blue-400 transition"
              />
              <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-10 rounded-lg transition" />
            </div>

            <h1 className="text-2xl font-bold text-center mb-2">
              {profile.personaName}
            </h1>

            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 mb-6"
            >
              View Steam Profile
            </a>

            {isCurrentUser && (
              <div className="w-full max-w-xs">
                <button
                  onClick={() => router.push("/file-upload")}
                  className="w-full mb-3 p-3 rounded-md bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 transition-all flex justify-center items-center font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 mr-2"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Upload your save file
                </button>
                <p className="text-xs text-gray-400 text-center">
                  <Link
                    href="/faq#where-save-file"
                    className="text-blue-400 hover:text-blue-300 hover:underline transition-colors opacity-60"
                  >
                    Where can I find my save file?
                  </Link>
                </p>
              </div>
            )}

            {/* Game Stats Card */}
            <div className="w-full bg-gray-800 rounded-lg p-4 mt-4">
              <h3 className="font-medium text-lg mb-3">
                {game.gameName} Stats
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Playtime:</span>
                  <span>{game.playtimeHours.toFixed(1)} hours</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Global Rank:</span>
                  <span>#{place}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Achievements:</span>
                  <span>
                    {achievements.filter((a) => a.completed).length}/
                    {achievements.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Section */}
          <div className="w-full lg:w-2/3 space-y-6">
            {/* Profile Information */}
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">
                Profile Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoCard label="Steam ID" value={profile.steamId} />
                <InfoCard
                  label="Account Created"
                  value={
                    profile.timeCreated
                      ? new Date(profile.timeCreated).toLocaleDateString()
                      : "Unknown"
                  }
                />
                {profile.countryCode && (
                  <InfoCard
                    label="Country"
                    value={<CountryFlag countryCode={profile.countryCode} />}
                  />
                )}
              </div>
            </div>

            {/* Phasmophobia Statistics */}
            {phasmophobiaStats && (
              <ProfileStatsSection stats={phasmophobiaStats.data} />
            )}

            {/* Achievements List */}
            <AchievementList
              achievements={achievements.map((ach) => ({
                name: ach.achievementName,
                displayName: ach.displayNameEn,
                description: ach.descriptionEn || "",
                completed: ach.completed,
                unlockedAt: ach.unlockedAt,
                icon: ach.icon,
                iconGray: ach.iconGray,
                globalPercentage: ach.globalPercentage,
                hidden: ach.hidden,
              }))}
            />
          </div>
        </div>
      </div>
    </>
  );
}

interface InfoCardProps {
  label: string;
  value: string | number | React.ReactNode;
}

function InfoCard({ label, value }: InfoCardProps) {
  return (
    <div className="bg-gray-700 p-3 rounded">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
