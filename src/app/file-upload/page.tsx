"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { APIWrapper } from "@/services/be/api";
import { useAuth } from "@/providers/Auth";
import { processUserStatsForOverallStats } from "@/utils/overallStatsProcessor";
import { diff } from "@/utils/diff";
import SEO from "@/components/SEO";

const FileUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showBackButton, setShowBackButton] = useState(true);
  const router = useRouter();
  const { isAuth, steamId, isLoading } = useAuth();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isUploading) return;
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setFile(file);
    setError(null);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    if (isUploading) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (isUploading) return;
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (isUploading) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    if (!steamId) {
      setError("No Steam ID found. Please log in again.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);
    setShowBackButton(false);

    try {
      const existingStats = await APIWrapper.getPhasmophobiaStats(steamId);
      const newStats = await APIWrapper.decryptFile(file);

      if (!newStats) {
        throw new Error("Decrypted data is empty.");
      }

      await APIWrapper.savePhasmophobiaStats({
        steamId: steamId,
        data: newStats,
      });

      let overallStatsData;
      if (existingStats && existingStats.data) {
        overallStatsData = diff(existingStats.data, newStats);
      } else {
        overallStatsData = processUserStatsForOverallStats(newStats);
      }

      await APIWrapper.updateOverallPhasmophobiaStats(overallStatsData);

      setSuccess(
        "File uploaded and saved successfully! Redirecting to profile..."
      );
      setTimeout(() => {
        window.location.href = `/profile/${steamId.toString()}`;
      }, 3000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An unknown error occurred.";
      setError(`Upload failed: ${errorMessage}`);
      setShowBackButton(true);
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900">
        <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-8">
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
            <span className="ml-3 text-white">Checking authentication...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900">
        <div className="w-full max-w-md bg-gray-800 rounded-lg shadow-lg p-8">
          <div className="text-center">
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
            <h2 className="text-2xl font-bold text-white mb-4">
              Access Denied
            </h2>
            <p className="text-gray-300 mb-6">
              You need to be authenticated to upload save files. Please log in
              with Steam first.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => router.push("/")}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-medium"
              >
                Go to Home
              </button>
              <button
                onClick={() =>
                  window.location.assign(`${process.env.API_BASE_URI}/auth/steam`)
                }
                className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors font-medium"
              >
                Login with Steam
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title="File Upload - Phas Stats"
        description="Upload your Phasmophobia save file to sync your progress and explore your stats"
      />
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900">
        <div className="w-full max-w-3xl bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <div className="p-8">
            <h2 className="text-3xl font-bold text-white mb-2 text-center">
              Upload Save File
            </h2>
            <p className="text-gray-300 text-center mb-8">
              Upload your Phasmophobia save file to sync your progress
            </p>

            <div
              className={`border-2 border-dashed rounded-lg p-8 mb-8 text-center transition-all duration-200
              ${
                isDragging
                  ? "border-blue-500 bg-blue-900/20"
                  : "border-gray-600 hover:border-blue-400 hover:bg-gray-700/50"
              }
              ${file ? "hidden" : "block"}
              ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center justify-center space-y-4">
                <svg
                  className={`w-16 h-16 ${
                    isDragging ? "text-blue-400" : "text-gray-400"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  ></path>
                </svg>
                <p
                  className={`text-lg font-medium ${
                    isDragging ? "text-blue-400" : "text-gray-200"
                  }`}
                >
                  {isDragging
                    ? "Drop your file here"
                    : "Drag and drop your file here"}
                </p>
                <p className="text-gray-400 text-sm">or</p>
                <label className="cursor-pointer">
                  <span
                    className={`px-6 py-3 rounded-md transition-colors font-medium
                  ${
                    isUploading
                      ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                  >
                    Browse Files
                  </span>
                  <input
                    type="file"
                    id="file-upload"
                    onChange={handleFileChange}
                    accept=".txt"
                    className="hidden"
                    disabled={isUploading}
                  />
                </label>
                <p className="text-gray-500 text-xs mt-2">
                  Supports: .txt files
                </p>
              </div>
            </div>

            {file && (
              <div className="border border-gray-600 rounded-lg p-6 mb-8 bg-gray-700/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <svg
                      className="w-8 h-8 text-blue-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      ></path>
                    </svg>
                    <div>
                      <p className="font-medium text-white">{file.name}</p>
                      <p className="text-sm text-gray-400">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => !isUploading && setFile(null)}
                    className={`text-gray-400 transition-colors
                    ${
                      isUploading ? "cursor-not-allowed" : "hover:text-gray-200"
                    }`}
                    aria-label="Remove file"
                    disabled={isUploading}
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
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                  <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className={`flex-1 px-6 py-3 rounded-md font-medium transition-colors
                    ${
                      isUploading
                        ? "bg-blue-500 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }
                    flex items-center justify-center space-x-2`}
                  >
                    {isUploading ? (
                      <>
                        <svg
                          className="animate-spin h-5 w-5 text-white"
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
                        <span>Processing...</span>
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
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span>Upload & Process</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-8 p-4 bg-red-900/50 text-red-300 rounded-md border border-red-700">
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="font-medium">Error:</p>
                </div>
                <p className="mt-1">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-8 p-4 bg-green-900/50 text-green-300 rounded-md border border-green-700">
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <p className="font-medium">Success:</p>
                </div>
                <p className="mt-1">{success}</p>
              </div>
            )}

            {showBackButton && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => !isUploading && router.back()}
                  className={`px-6 py-3 rounded-md transition-colors font-medium
                  ${
                    isUploading
                      ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                      : "bg-gray-700 hover:bg-gray-600 text-gray-200"
                  }`}
                  disabled={isUploading}
                >
                  ← Back to Profile
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FileUpload;
