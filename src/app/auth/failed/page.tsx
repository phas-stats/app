"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SEO from "@/components/SEO";

// Create a component that uses useSearchParams
const FailedSteamAuthContent: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const errorMessage =
    searchParams.get("error") || "An unknown error occurred.";

  return (
    <>
      <SEO
        title="Auth Failed - Phas Stats"
        description="Failed to authenticate with Steam"
        canonicalUrl="/auth/failed"
      />
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900">
        <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-8">
          <div className="text-center space-y-4">
            <svg
              className="mx-auto h-16 w-16 text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>

            <h2 className="text-2xl font-bold text-white">
              Authentication Failed
            </h2>

            <p className="text-gray-300">{decodeURIComponent(errorMessage)}</p>

            <button
              onClick={() => router.push("/")}
              className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-medium"
            >
              Go to Home
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// Main component with Suspense
const FailedSteamAuth: React.FC = () => {
  return (
    <>
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-screen bg-gray-900">
            <div className="text-white">Loading...</div>
          </div>
        }
      >
        <FailedSteamAuthContent />
      </Suspense>
    </>
  );
};

export default FailedSteamAuth;
