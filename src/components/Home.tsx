"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { APIWrapper } from "@/services/be/api";
import { useAppContext } from "@/providers/App";
import { UserData, User } from "@/interfaces";
import AnimatedCounter from "@/components/AnimatedCounter";
import { useAuth } from "@/providers/Auth";
import Link from "next/link";
import OverallStatsSection from "@/components/OverallStatsSection";
import { useLayoutContext } from "@/providers/Layout";

const welcomeMessages = (
  count: number | undefined
): { title: React.ReactNode; subtitle: string }[] => [
  {
    title: "Check your Phasmophobia stats with ease.",
    subtitle:
      "Just with a few clicks, dive into your profile statistics or see how you stack up against the global community.",
  },
  {
    title: "Your Complete Phasmophobia Profile",
    subtitle:
      "Track your ghost hunting accomplishments and survival metrics all in one detailed dashboard.",
  },
  {
    title: (
      <>
        Join{" "}
        {count === undefined || count === 0 || count > 100
          ? "Our Community of"
          : <AnimatedCounter end={count} />}{" "}
        Hunters!
      </>
    ),
    subtitle:
      "Become part of our growing community. Upload your stats and see how you compare to players worldwide.",
  },
];

export default function Home() {
  const [steamId, setSteamId] = useState("");
  const [error, setError] = useState("");
  const { isAuth } = useAuth();
  const { setIsLoading } = useLayoutContext();
  const { appId } = useAppContext();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [welcome, setWelcome] = useState<{
    title: React.ReactNode;
    subtitle: string;
  } | null>(null);
  const [showLoginForm, setShowLoginForm] = useState(false);

  const { data: userCountData } = useQuery({
    queryKey: ["userCount"],
    queryFn: () => APIWrapper.getUserCount(),
  });

  useEffect(() => {
    const messages = welcomeMessages(userCountData?.count);
    const storedIndex = sessionStorage.getItem("welcomeMessageIndex");
  
    if (storedIndex) {
      setWelcome(messages[parseInt(storedIndex, 10)]);
    } else {
      const randomIndex = Math.floor(Math.random() * messages.length);
      setWelcome(messages[randomIndex]);
      sessionStorage.setItem("welcomeMessageIndex", randomIndex.toString());
    }
  }, [userCountData]);

  const { refetch: fetchUser } = useQuery({
    queryKey: ["steam-user", steamId, appId],
    queryFn: () => APIWrapper.getSteamUser(steamId, appId),
    enabled: false, // Don't run automatically
    staleTime: 6 * 60 * 60 * 1000, // 6 hours cache
    refetchOnWindowFocus: false,
  });

  const { mutate: createUser, isPending: isCreatingUser } = useMutation({
    mutationFn: (userData: UserData) =>
      APIWrapper.createUser(userData) as Promise<User>,
    onSuccess: (createdUser: User) => {
      queryClient.setQueryData(["user", createdUser.steamId], createdUser);
      router.push(`/profile/${createdUser.steamId}`);
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Failed to create user");
    },
  });

  // Fetch overall stats
  const { data: overallStats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["overall-phasmophobia-stats"],
    queryFn: () => APIWrapper.getOverallPhasmophobiaStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes cache
    refetchOnWindowFocus: false,
  });

  const areStatsEmpty = (stats: any): boolean => {
    if (!stats) return true;
    const hasNumericStats =
      stats.moneyEarned > 0 ||
      stats.moneySpent > 0 ||
      stats.ghostsIdentified > 0 ||
      stats.ghostsMisidentified > 0 ||
      stats.deaths > 0;

    const hasObjectStats =
      Object.keys(stats.ghosts).length > 0 ||
      Object.keys(stats.ghostsKills).length > 0 ||
      Object.keys(stats.cursedItems).length > 0 ||
      Object.keys(stats.bones).length > 0;

    const hasOtherStats = Object.entries(stats).some(([key, value]) => {
      if (key.startsWith("Tarot") || key.startsWith("FoundMonkeyWish")) {
        return (value as any)?.value > 0;
      }
      return false;
    });

    return !hasNumericStats && !hasObjectStats && !hasOtherStats;
  };

  const showStats = overallStats && !areStatsEmpty(overallStats);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const {
        data: userData,
        error: fetchingError,
        isError,
      } = await fetchUser();
      if (isError) throw fetchingError;
      if (userData) {
        createUser(userData);
      } else {
        throw new Error("User data not found.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch user data"
      );
    }
  };

  const handleSteamLogin = () => {
    // Update this URL to match your Next.js API route
    window.location.assign("/api/auth/steam");
  };

  const handleScrollToStats = () => {
    const statsSection = document.getElementById("overall-stats-section");
    if (statsSection) {
      statsSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleScrollToLogin = () => {
    const loginSection = document.getElementById("login-section");
    if (loginSection) {
      loginSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const isLoading = isCreatingUser || isLoadingStats;

  useEffect(() => {
    setIsLoading(isLoading);
  }, [isLoading, setIsLoading]);

  return (
    <div className="bg-gray-900 text-white">
      {/* Section 1: Welcome Text Only on Mobile */}
      <div className="min-h-screen flex flex-col">
        {/* Mobile Welcome Section */}
        <div className="md:hidden flex flex-col items-center justify-center min-h-screen p-8 text-center">
          {welcome ? (
            <>
              <h1 className="text-4xl font-bold mb-4 drop-shadow-lg">
                {welcome.title}
              </h1>
              <p className="text-lg text-gray-300 mb-8">
                {welcome.subtitle}
              </p>
              
              {/* Scroll Down Arrow for Mobile */}
              <button
                onClick={handleScrollToLogin}
                className="inline-flex flex-col items-center text-gray-400 hover:text-white transition-colors duration-300 group mt-8"
              >
                <span className="mb-2 text-sm font-semibold tracking-wider uppercase group-hover:text-blue-300 transition-colors duration-300 opacity-60">
                  Scroll down
                </span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 animate-bounce text-gray-500 group-hover:text-blue-400 transition-colors duration-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </>
          ) : (
            <div className="h-28 w-full animate-pulse bg-gray-800 rounded-lg" />
          )}
        </div>

        {/* Desktop Layout (unchanged) */}
        <div className="hidden md:flex flex-grow flex-col md:flex-row items-center justify-center p-4">
          {/* Left Side: Welcome Text */}
          <div className="md:w-1/2 flex justify-center md:justify-end p-8 md:p-12 lg:p-16">
            <div className="max-w-md text-center md:text-right">
              {welcome ? (
                <>
                  <h1 className="text-4xl lg:text-5xl font-bold mb-4 drop-shadow-lg">
                    {welcome.title}
                  </h1>
                  <p className="text-lg lg:text-xl text-gray-300">
                    {welcome.subtitle}
                  </p>
                </>
              ) : (
                <div className="h-28 w-full animate-pulse bg-gray-800 rounded-lg" />
              )}
            </div>
          </div>

          {/* Right Side: Login Form */}
          <div className="md:w-1/2 flex justify-center md:justify-start p-4">
            <div className="w-full max-w-md bg-gray-800 p-8 rounded-lg shadow-lg">
              <h2 className="text-3xl font-bold mb-6 text-center">
                Enter Your Steam ID
              </h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="steamId" className="block text-gray-300 mb-2">
                    Steam ID or Profile URL
                  </label>
                  <input
                    id="steamId"
                    type="text"
                    placeholder="e.g. 7656119XXXXXXXXXX"
                    value={steamId}
                    onChange={(e) => setSteamId(e.target.value)}
                    className="w-full p-3 rounded-md bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-2 text-center opacity-60">
                    <Link
                      href="/faq#general"
                      className="text-blue-400 hover:underline"
                    >
                      Where can I find my Steam ID?
                    </Link>
                  </p>
                </div>
                <button
                  type="submit"
                  className="w-full p-3 rounded-md bg-blue-600 hover:bg-blue-700 transition disabled:opacity-50 flex justify-center items-center"
                  disabled={isLoading}
                >
                  Submit
                </button>
                {error && (
                  <div className="mt-4 p-3 bg-red-900/50 border border-red-700 rounded text-red-300">
                    {error}
                  </div>
                )}
              </form>

              {!isAuth && (
                <div>
                  <div className="mt-6 flex items-center">
                    <div className="flex-grow border-t border-gray-600"></div>
                    <span className="mx-4 text-gray-400">OR</span>
                    <div className="flex-grow border-t border-gray-600"></div>
                  </div>

                  <button
                    onClick={handleSteamLogin}
                    className="w-full mt-6 p-3 rounded-md bg-[#171a21] hover:bg-[#2a3a5a] transition flex items-center justify-center gap-2"
                  >
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg"
                      alt="Steam logo"
                      className="h-6 w-6"
                    />
                    <span className="text-white font-medium">
                      Login with Steam
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Login Section */}
        <div id="login-section" className="md:hidden p-4 flex items-center justify-center">
          <div className="w-full max-w-md bg-gray-800 p-8 rounded-lg shadow-lg">
            <h2 className="text-3xl font-bold mb-6 text-center">
              Enter Your Steam ID
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label htmlFor="steamId-mobile" className="block text-gray-300 mb-2">
                  Steam ID or Profile URL
                </label>
                <input
                  id="steamId-mobile"
                  type="text"
                  placeholder="e.g. 7656119XXXXXXXXXX"
                  value={steamId}
                  onChange={(e) => setSteamId(e.target.value)}
                  className="w-full p-3 rounded-md bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  required
                />
                <p className="text-xs text-gray-400 mt-2 text-center opacity-60">
                  <Link
                    href="/faq#general"
                    className="text-blue-400 hover:underline"
                  >
                    Where can I find my Steam ID?
                  </Link>
                </p>
              </div>
              <button
                type="submit"
                className="w-full p-3 rounded-md bg-blue-600 hover:bg-blue-700 transition disabled:opacity-50 flex justify-center items-center"
                disabled={isLoading}
              >
                Submit
              </button>
              {error && (
                <div className="mt-4 p-3 bg-red-900/50 border border-red-700 rounded text-red-300">
                  {error}
                </div>
              )}
            </form>

            {!isAuth && (
              <div>
                <div className="mt-6 flex items-center">
                  <div className="flex-grow border-t border-gray-600"></div>
                  <span className="mx-4 text-gray-400">OR</span>
                  <div className="flex-grow border-t border-gray-600"></div>
                </div>

                <button
                  onClick={handleSteamLogin}
                  className="w-full mt-6 p-3 rounded-md bg-[#171a21] hover:bg-[#2a3a5a] transition flex items-center justify-center gap-2"
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg"
                    alt="Steam logo"
                    className="h-6 w-6"
                  />
                  <span className="text-white font-medium">
                    Login with Steam
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Scroll Down Arrow for Desktop */}
        {showStats && (
          <div className="text-center pb-8 hidden md:block">
            <button
              onClick={handleScrollToStats}
              className="inline-flex flex-col items-center text-gray-400 hover:text-white transition-colors duration-300 group"
            >
              <span className="mb-2 text-sm font-semibold tracking-wider uppercase group-hover:text-blue-300 transition-colors duration-300 opacity-60">
                Check global statistics
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 animate-bounce text-gray-500 group-hover:text-blue-400 transition-colors duration-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
      {showStats && (
        <div
          id="overall-stats-section"
          className="max-w-7xl mx-auto p-4 md:p-8"
        >
          <OverallStatsSection stats={overallStats} />
        </div>
      )}
    </div>
  );
}