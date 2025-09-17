"use client";

import { useState, useEffect, useRef } from "react";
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

export default function Home() {
  const [steamId, setSteamId] = useState("");
  const [error, setError] = useState("");
  const [copySuccess, setCopySuccess] = useState("");
  const [typingText, setTypingText] = useState("");
  const [typingIndex, setTypingIndex] = useState(0);
  const [typingLoop, setTypingLoop] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);
  const { isAuth } = useAuth();
  const { setIsLoading } = useLayoutContext();
  const { appId } = useAppContext();
  const router = useRouter();
  const queryClient = useQueryClient();
  const statsRef = useRef<HTMLDivElement>(null);

  const typingTexts = [
    "ghost encounters",
    "maps frequency",
    "cursed possessions",
    "tarot cards distribution",
    "performance metrics"
  ];

  // Typing animation effect with delete functionality
  useEffect(() => {
    const currentText = typingTexts[typingLoop % typingTexts.length];
    
    const handleTyping = () => {
      if (!isDeleting && typingIndex < currentText.length) {
        // Typing phase
        setTypingText(currentText.substring(0, typingIndex + 1));
        setTypingIndex(typingIndex + 1);
        setTypingSpeed(100);
      } else if (!isDeleting && typingIndex === currentText.length) {
        // Pause at the end of typing
        setTypingSpeed(2000);
        setIsDeleting(true);
      } else if (isDeleting && typingIndex > 0) {
        // Deleting phase
        setTypingText(currentText.substring(0, typingIndex - 1));
        setTypingIndex(typingIndex - 1);
        setTypingSpeed(50);
      } else if (isDeleting && typingIndex === 0) {
        // Move to next word after deleting
        setIsDeleting(false);
        setTypingLoop(typingLoop + 1);
        setTypingSpeed(500);
      }
    };

    const timeout = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timeout);
  }, [typingIndex, typingLoop, isDeleting, typingSpeed]);

  // Fetch user count and upload stats count
  const { data: userCountData } = useQuery({
    queryKey: ["userCount"],
    queryFn: () => APIWrapper.getUserCount(),
  });

  const { data: uploadStatsCountData } = useQuery({
    queryKey: ["uploadStatsCount"],
    queryFn: () => APIWrapper.getUploadStatsCount(),
  });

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
    window.location.assign("/api/auth/steam");
  };

  const handleScrollToStats = () => {
    if (statsRef.current) {
      statsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  const copyToClipboard = (text: string, platform: string) => {
    navigator.clipboard.writeText(text);
    setCopySuccess(`${platform} path copied!`);
    setTimeout(() => setCopySuccess(""), 2000);
  };

  const openFolder = (path: string) => {
    // This would typically be handled by a desktop application
    // For web, we can only provide instructions
    alert(`To navigate to this folder:\n1. Open File Explorer\n2. Paste this path in the address bar:\n${path}`);
  };

  const isLoading = isCreatingUser || isLoadingStats;

  useEffect(() => {
    setIsLoading(isLoading);
  }, [isLoading, setIsLoading]);

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      {/* Hero Section */}
      <div className="relative py-12 md:py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 md:mb-6 text-white">
            Track Your <span className="text-blue-400">Phasmophobia</span> Progress
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-8 md:mb-10 max-w-2xl mx-auto px-4">
            Analyze your ghost hunting statistics and compete with other players
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-8 mb-10 md:mb-12 px-4">
            <div className="flex items-center gap-3 bg-gray-800 px-4 py-2 rounded-lg w-full sm:w-auto justify-center">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-base sm:text-lg">
                <AnimatedCounter end={userCountData?.count || 0} /> ghost hunters
              </span>
            </div>
            <div className="flex items-center gap-3 bg-gray-800 px-4 py-2 rounded-lg w-full sm:w-auto justify-center">
              <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
              <span className="text-base sm:text-lg">
                <AnimatedCounter end={uploadStatsCountData?.count || 0} /> save files uploaded
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10">
          {/* Left Column - Getting Started */}
          <div className="space-y-6 md:space-y-8">
            <h2 className="text-2xl md:text-3xl font-bold text-white border-l-4 border-blue-500 pl-3 md:pl-4 min-h-[3.5rem] flex items-center">
              Check Your <span className="text-blue-400 ml-1">{typingText}</span>
              <span className="animate-pulse">|</span>
            </h2>
            
            {/* Step 1: Find Save File */}
            <div className="bg-gray-800 p-5 md:p-6 rounded-xl border border-gray-700 hover:border-blue-500 transition-all overflow-hidden">
              <div className="flex items-start gap-4 md:gap-5">
                <div className="bg-blue-500 h-8 w-8 md:h-10 md:w-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-white text-sm md:text-base">1</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-semibold mb-3">Locate Your Save File</h3>
                  <p className="text-gray-300 mb-4">
                    We'll help you find your Phasmophobia save file quickly
                  </p>
                  
                  <div className="space-y-4">
                    <div className="bg-gray-700 p-3 md:p-4 rounded-lg overflow-hidden">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-2">
                        <span className="font-medium text-blue-300">Windows</span>
                        <button 
                          onClick={() => copyToClipboard("%appdata%\\..\\LocalLow\\KineticGames\\Phasmophobia", "Windows")}
                          className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded w-full sm:w-auto"
                        >
                          Copy Path
                        </button>
                      </div>
                      <code className="text-xs sm:text-sm text-gray-300 block bg-gray-800 p-2 rounded overflow-x-auto">
                        %appdata%\..\LocalLow\KineticGames\Phasmophobia
                      </code>
                      <button 
                        onClick={() => openFolder("%appdata%\\..\\LocalLow\\KineticGames\\Phasmophobia")}
                        className="text-sm text-blue-400 hover:text-blue-300 mt-2 flex items-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        How to open this folder
                      </button>
                    </div>
                    
                    <div className="bg-gray-700 p-3 md:p-4 rounded-lg overflow-hidden">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-2">
                        <span className="font-medium text-blue-300">Linux</span>
                        <button 
                          onClick={() => copyToClipboard("~/.steam/steam/steamapps/compatdata/739630/pfx/drive_c/users/steamuser/AppData/LocalLow/Kinetic Games/Phasmophobia", "Linux")}
                          className="text-sm bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded w-full sm:w-auto"
                        >
                          Copy Path
                        </button>
                      </div>
                      <code className="text-xs sm:text-sm text-gray-300 block bg-gray-800 p-2 rounded overflow-x-auto">
                        ~/.steam/steam/steamapps/compatdata/739630/pfx/drive_c/users/steamuser/AppData/LocalLow/Kinetic Games/Phasmophobia
                      </code>
                    </div>
                  </div>
                  
                  {copySuccess && (
                    <div className="mt-3 text-green-400 text-sm animate-fadeIn">
                      {copySuccess}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Step 2: Upload File */}
            <div className="bg-gray-800 p-5 md:p-6 rounded-xl border border-gray-700 hover:border-blue-500 transition-all">
              <div className="flex items-start gap-4 md:gap-5">
                <div className="bg-blue-500 h-8 w-8 md:h-10 md:w-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-white text-sm md:text-base">2</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-3">Upload Your Save File</h3>
                  <p className="text-gray-300 mb-4 md:mb-5">
                    Once you've found your SaveFile.txt, upload it to get your stats
                  </p>
                  <Link 
                    href="/file-upload" 
                    className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 md:px-5 md:py-3 rounded-lg font-medium transition-all hover:scale-105 w-full sm:w-auto justify-center"
                  >
                    Upload Save File
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Step 3: Connect Steam */}
            <div className="bg-gray-800 p-5 md:p-6 rounded-xl border border-gray-700 hover:border-blue-500 transition-all">
              <div className="flex items-start gap-4 md:gap-5">
                <div className="bg-blue-500 h-8 w-8 md:h-10 md:w-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="font-bold text-white text-sm md:text-base">3</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-3">Connect Your Steam Account</h3>
                  <p className="text-gray-300 mb-4 md:mb-5">
                    Link your Steam account to display your stats in the leaderboard
                  </p>
                  <button
                    onClick={handleSteamLogin}
                    className="inline-flex items-center gap-2 bg-[#171a21] hover:bg-[#2a3a5a] text-white px-4 py-2 md:px-5 md:py-3 rounded-lg font-medium transition-all hover:scale-105 w-full sm:w-auto justify-center"
                  >
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg"
                      alt="Steam logo"
                      className="h-5 w-5"
                    />
                    Login with Steam
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Column - Find Player */}
          <div className="space-y-6 md:space-y-8">
            <h2 className="text-2xl md:text-3xl font-bold text-white border-l-4 border-blue-500 pl-3 md:pl-4">
              Find Players & Compare Stats
            </h2>
            
            <div className="bg-gray-800 p-6 md:p-8 rounded-xl shadow-lg border border-gray-700">
              <div className="mb-6 md:mb-7">
                <h3 className="text-xl md:text-2xl font-semibold mb-3">Search for a Player</h3>
                <p className="text-gray-300">
                  Enter a Steam ID or profile URL to view someone's Phasmophobia statistics
                </p>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="mb-5 md:mb-6">
                  <label htmlFor="steamId" className="block text-gray-300 mb-2 md:mb-3 text-base md:text-lg font-medium">
                    Steam ID or Profile URL
                  </label>
                  <input
                    id="steamId"
                    type="text"
                    placeholder="e.g. 7656119XXXXXXXXXX or https://steamcommunity.com/profiles/username"
                    value={steamId}
                    onChange={(e) => setSteamId(e.target.value)}
                    className="w-full p-3 md:p-4 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base md:text-lg transition-all"
                    required
                  />
                  <p className="text-xs md:text-sm text-gray-400 mt-2 md:mt-3">
                    <Link
                      href="/faq#general"
                      className="text-blue-400 hover:underline inline-flex items-center"
                    >
                      Where can I find Steam ID?
                      <svg className="w-3 h-3 md:w-4 md:h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </p>
                </div>
                <button
                  type="submit"
                  className="w-full p-3 md:p-4 rounded-lg bg-blue-600 hover:bg-blue-700 transition-all disabled:opacity-50 flex justify-center items-center text-base md:text-lg font-medium hover:scale-[1.02]"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 md:h-5 md:w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Searching...
                    </>
                  ) : (
                    "Find Player"
                  )}
                </button>
                {error && (
                  <div className="mt-3 md:mt-4 p-3 md:p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-300 break-words animate-shake text-sm md:text-base">
                    {error}
                  </div>
                )}
              </form>
            </div>
            
            <div className="bg-gradient-to-r from-blue-900/50 to-gray-900/50 p-4 md:p-6 rounded-xl">
              <h3 className="text-lg md:text-xl font-semibold mb-3 md:mb-4 flex items-center">
                <svg className="w-4 h-4 md:w-5 md:h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Quick Tip
              </h3>
              <p className="text-gray-300 text-sm md:text-base">
                Find your Steam ID by visiting your Steam profile and copying the URL from your browser's address bar. 
                It will look like: <code className="bg-gray-800 px-1 py-0.5 rounded break-words">https://steamcommunity.com/profiles/7656119XXXXXXX</code>
              </p>
            </div>
          </div>
        </div>

        {/* Scroll to Stats Arrow */}
        {showStats && (
          <div className="text-center mt-12 md:mt-16 mb-6 md:mb-8">
            <button
              onClick={handleScrollToStats}
              className="inline-flex flex-col items-center text-gray-400 hover:text-white transition-all group"
            >
              <span className="mb-2 text-xs md:text-sm font-semibold tracking-wider uppercase group-hover:text-blue-300 transition-colors">
                Explore Global Statistics
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 md:h-6 md:w-6 animate-bounce text-gray-500 group-hover:text-blue-400 transition-colors"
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

      {/* Overall Stats Section */}
      {showStats && (
        <div
          id="overall-stats-section"
          className="max-w-7xl mx-auto p-4 md:p-8"
          ref={statsRef}
        >
          <OverallStatsSection stats={overallStats} />
        </div>
      )}

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}