"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { APIWrapper } from "@/services/be/api";
import CountryFlag from "@/components/CountryFlag";
import { useAppContext } from "@/providers/App";
import { useLayoutContext } from "@/providers/Layout";
import { LeaderboardResponse, Pagination } from "@/interfaces";
import SEO from "@/components/SEO";

export default function Leaderboard() {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { appId } = useAppContext();
  const router = useRouter(); // Use LayoutContext instead of useOutletContext
  const { setIsLoading } = useLayoutContext();

  const {
    data: leaderboardResponse,
    error,
    isLoading: isQueryLoading,
    isError,
    refetch,
  } = useQuery<LeaderboardResponse>({
    queryKey: ["leaderboard", appId, page],
    queryFn: () => APIWrapper.getLeaderboard(appId, page, pageSize),
    staleTime: 5 * 60 * 1000,
  });

  // Sync loading state with layout

  useEffect(() => {
    setIsLoading(isQueryLoading);
  }, [isQueryLoading]);
  const handlePageChange = (newPage: number) => {
    if (
      leaderboardResponse?.pagination &&
      newPage >= 1 &&
      newPage <= leaderboardResponse.pagination.totalPages
    ) {
      setPage(newPage);
      refetch();
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-900 text-white">
        <div className="w-full max-w-md bg-gray-800 p-8 rounded-lg shadow-lg">
          <div className="p-4 mb-6 bg-red-900/50 border border-red-700 rounded text-red-300 text-center">
            {error instanceof Error
              ? error.message
              : "Failed to load leaderboard data."}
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

  return (
    <>
      <SEO
        title="Leaderboard - Phas Stats"
        description="Explore top Phasmophobia players in the ranked leaderboard"
      />
      <div className="max-w-6xl mx-auto p-4 md:p-8 text-white">
        <h1 className="text-3xl font-bold mb-8 text-center">Leaderboard</h1>

        <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Player
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Country
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Playtime (Hours)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Achievements
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {leaderboardResponse?.data.map((user) => (
                  <tr
                    key={user.steam_id}
                    className="hover:bg-gray-700/50 transition"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          user.place === 1
                            ? "bg-yellow-500 text-yellow-900"
                            : user.place === 2
                            ? "bg-gray-400 text-gray-900"
                            : user.place === 3
                            ? "bg-yellow-700 text-yellow-100"
                            : "bg-gray-700 text-gray-200"
                        } ${
                          user.has_stats
                            ? "ring-2 ring-offset-2 ring-offset-gray-800 ring-teal-400"
                            : ""
                        }`}
                      >
                        #{user.place}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        href={`/profile/${user.steam_id}`} // Changed 'to' to 'href'
                        className="flex items-center hover:text-blue-400 transition"
                      >
                        <span className="ml-2 font-medium">
                          {user.persona_name}
                        </span>
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.country_code ? (
                        <span className="inline-flex items-center">
                          <CountryFlag
                            countryCode={user.country_code}
                            size={20}
                          />
                        </span>
                      ) : (
                        <span className="text-gray-400">Unknown</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.playtime_hours.toFixed(1)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.achievement_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {leaderboardResponse?.pagination && (
            <PaginationControls
              pagination={leaderboardResponse.pagination}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </>
  );
}

function PaginationControls({
  pagination,
  onPageChange,
}: {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}) {
  const { page, totalPages } = pagination;
  const maxVisiblePages = 3;

  // Calculate the range of pages to show
  let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
  const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  // Adjust if we're at the end
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-3 bg-gray-700 border-t border-gray-600 gap-3">
      <div className="text-sm text-gray-400 whitespace-nowrap">
        Page {page} of {totalPages}
      </div>

      <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
        {/* First and Previous buttons */}
        <button
          onClick={() => onPageChange(1)}
          disabled={page === 1}
          className="p-2 sm:px-3 sm:py-1 rounded-md bg-gray-600 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500 transition text-sm"
          aria-label="First page"
        >
          <span className="hidden sm:inline">« First</span>
          <span className="sm:hidden">«</span>
        </button>
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="p-2 sm:px-3 sm:py-1 rounded-md bg-gray-600 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500 transition text-sm"
          aria-label="Previous page"
        >
          <span className="hidden sm:inline">‹ Previous</span>
          <span className="sm:hidden">‹</span>
        </button>

        {/* Show first page if not in current range */}
        {startPage > 1 && (
          <>
            <button
              onClick={() => onPageChange(1)}
              className="p-2 sm:px-3 sm:py-1 rounded-md min-w-[2.25rem] text-sm bg-gray-600 text-gray-300 hover:bg-gray-500 transition"
            >
              1
            </button>
            {startPage > 2 && <span className="px-1 text-gray-400">...</span>}
          </>
        )}

        {/* Page numbers */}
        {pages.map((pageNum) => (
          <button
            key={pageNum}
            onClick={() => onPageChange(pageNum)}
            className={`p-2 sm:px-3 sm:py-1 rounded-md min-w-[2.25rem] text-sm ${
              pageNum === page
                ? "bg-blue-600 text-white"
                : "bg-gray-600 text-gray-300 hover:bg-gray-500"
            } transition`}
          >
            {pageNum}
          </button>
        ))}

        {/* Show last page if not in current range */}
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && (
              <span className="px-1 text-gray-400">...</span>
            )}
            <button
              onClick={() => onPageChange(totalPages)}
              className="p-2 sm:px-3 sm:py-1 rounded-md min-w-[2.25rem] text-sm bg-gray-600 text-gray-300 hover:bg-gray-500 transition"
            >
              {totalPages}
            </button>
          </>
        )}

        {/* Next and Last buttons */}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="p-2 sm:px-3 sm:py-1 rounded-md bg-gray-600 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500 transition text-sm"
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next ›</span>
          <span className="sm:hidden">›</span>
        </button>
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages}
          className="p-2 sm:px-3 sm:py-1 rounded-md bg-gray-600 text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500 transition text-sm"
          aria-label="Last page"
        >
          <span className="hidden sm:inline">Last »</span>
          <span className="sm:hidden">»</span>
        </button>
      </div>
    </div>
  );
}
