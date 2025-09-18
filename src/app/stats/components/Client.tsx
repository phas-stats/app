"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ProfileStatsSection } from "@/components/ProfileStatsSection";
import { APIWrapper } from "@/services/be/api";
import Link from "next/link";
import html2canvas from "html2canvas-pro";

const AnonymousStats = () => {
  const [statsData, setStatsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureSuccess, setCaptureSuccess] = useState(false);
  const router = useRouter();
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Get stats data from backend cookies via APIWrapper
    const fetchStatsFromCookies = async () => {
      try {
        const data = await APIWrapper.getFileFromBackendCookies();
        if (data.statsData) {
          setStatsData(data.statsData);
        } else {
          console.log("No stats data found in cookies");
          router.push("/");
        }
      } catch (error) {
        console.error("Error fetching stats from cookies:", error);
        router.push("/");
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatsFromCookies();
  }, [router]);

  const captureScreenshot = async (): Promise<string | null> => {
    if (!statsRef.current) return null;

    try {
      const element = statsRef.current;
      const originalStyles = {
        background: element.style.background,
        backgroundColor: element.style.backgroundColor,
      };

      element.style.background = "#1f2937";
      element.style.backgroundColor = "#1f2937";

      const canvas = await html2canvas(element, {
        backgroundColor: "#1f2937",
        scale: 2,
        logging: false,
        useCORS: true,
        onclone: (clonedDoc, element) => {
          const clonedElement = clonedDoc.getElementById(element.id);
          if (clonedElement) {
            clonedElement.style.background = "#1f2937";
            clonedElement.style.backgroundColor = "#1f2937";
          }
        },
      });

      element.style.background = originalStyles.background;
      element.style.backgroundColor = originalStyles.backgroundColor;

      return canvas.toDataURL("image/png", 1.0);
    } catch (error) {
      console.error("Error capturing screenshot:", error);
      return null;
    }
  };

  const handleShare = async () => {
    try {
      const screenshotDataUrl = await captureScreenshot();

      if (navigator.share && screenshotDataUrl) {
        const response = await fetch(screenshotDataUrl);
        const blob = await response.blob();
        const file = new File([blob], "phasmophobia-stats.png", {
          type: "image/png",
        });

        await navigator.share({
          title: "My Phasmophobia Stats",
          text: "Check out my Phasmophobia statistics!",
          url: "/",
          files: [file],
        });
      } else if (navigator.share) {
        // Fallback: share without file
        await navigator.share({
          title: "My Phasmophobia Stats",
          text: "Check out my Phasmophobia statistics!",
          url: "/",
        });
      } else {
        handleCopyLink();
      }
    } catch (error) {
      console.error("Error sharing:", error);
      handleCopyLink();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard
      .writeText(window.location.origin)
      .then(() => {
        alert("Link copied to clipboard!");
      })
      .catch(() => {
        alert("Failed to copy link");
      });
  };

  const handleScreenshot = async () => {
    setIsCapturing(true);
    try {
      const screenshotDataUrl = await captureScreenshot();

      if (screenshotDataUrl) {
        // Create download link
        const link = document.createElement("a");
        link.href = screenshotDataUrl;
        link.download = "phasmophobia-stats.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setCaptureSuccess(true);
        setTimeout(() => setCaptureSuccess(false), 3000);
      } else {
        throw new Error("Failed to capture screenshot");
      }
    } catch (error) {
      console.error("Error capturing screenshot:", error);
      // Fallback to native screenshot instructions
      if (navigator.userAgent.includes("Mac")) {
        alert(
          "To take a screenshot:\n\n1. Press Cmd + Shift + 4\n2. Select the stats area\n3. The screenshot will be saved to your desktop"
        );
      } else {
        alert(
          "To take a screenshot:\n\n1. Press Windows + Shift + S\n2. Select the stats area\n3. The screenshot will be copied to your clipboard"
        );
      }
    } finally {
      setIsCapturing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900">
        <div className="w-full max-w-md bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          <div className="flex items-center justify-center">
            <svg
              className="animate-spin h-8 w-8 text-blue-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="ml-3 text-white">Loading your stats...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!statsData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900">
        <div className="w-full max-w-md bg-gray-800 rounded-xl shadow-lg p-8 text-center border border-gray-700">
          <svg
            className="mx-auto h-16 w-16 text-red-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <h2 className="text-2xl font-bold text-white mb-4">No Stats Found</h2>
          <p className="text-gray-300 mb-6">
            We couldn't find your stats data. Please upload your save file
            again.
          </p>
          <Link
            href="/file-upload"
            className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all font-medium hover:scale-105"
          >
            Upload Save File
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      {/* Hero Section */}
      <div className="relative py-12 md:py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 md:mb-6 text-white">
            Your <span className="text-blue-400">Phasmophobia</span> Stats
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-8 md:mb-10 max-w-2xl mx-auto px-4">
            Detailed statistics from your save file
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all hover:scale-105 shadow-lg hover:shadow-blue-500/25"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
                />
              </svg>
              Share Stats
            </button>
            <button
              onClick={handleScreenshot}
              disabled={isCapturing}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-purple-500/25"
            >
              {isCapturing ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Capturing...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Download as Image
                </>
              )}
            </button>
            <Link
              href="/"
              className="flex items-center gap-2 px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-all hover:scale-105 shadow-lg hover:shadow-gray-500/25"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        {/* Success Message */}
        {captureSuccess && (
          <div className="mb-6 animate-fadeIn">
            <div className="flex items-center justify-center gap-3 bg-green-900/30 border border-green-600/50 rounded-lg px-4 py-3">
              <svg
                className="w-5 h-5 text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-green-300 font-medium">
                Screenshot downloaded successfully!
              </span>
            </div>
          </div>
        )}

        {/* Improved Anonymous Notice */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-yellow-900/30 to-amber-900/20 border border-yellow-600/40 rounded-xl p-6 text-center backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
              <div className="flex items-center gap-2">
                <svg
                  className="w-6 h-6 text-yellow-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="text-yellow-300 font-semibold text-lg">
                  Anonymous View
                </span>
              </div>
              <div className="hidden sm:block w-px h-6 bg-yellow-600/50 mx-2"></div>
              <p className="text-yellow-200/90 text-sm sm:text-base">
                Your stats are not saved to the leaderboard
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Link
                href="/api/auth/steam"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-900/50 to-gray-900/50 hover:from-blue-700/50 hover:to-gray-700/50 text-white rounded-lg transition-all hover:scale-105 shadow-lg hover:shadow-blue-500/20 border border-gray-600/50"
              >
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/8/83/Steam_icon_logo.svg"
                  alt="Steam logo"
                  className="h-4 w-4"
                />
                Login with Steam to Save
              </Link>
              <span className="text-yellow-200/70 text-sm">or</span>
              <Link
                href="/file-upload"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all hover:scale-105 shadow-lg hover:shadow-blue-500/20 border border-blue-500/50"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                Upload New File
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Content */}
        <div
          ref={statsRef}
          id="stats-container"
          style={{ background: "#1f2937" }}
        >
          <ProfileStatsSection
            stats={statsData}
            steamId={null}
            isAnonymous={true}
          />
        </div>
      </div>

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AnonymousStats;
