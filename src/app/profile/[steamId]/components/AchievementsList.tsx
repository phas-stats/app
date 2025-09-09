import React, { useState, useContext } from "react";
import { AppContext } from "../../../../providers/App";

interface AchievementItemProps {
  name: string;
  displayName: string;
  description: string;
  completed: boolean;
  unlockedAt?: Date | null;
  icon: string;
  iconGray: string;
  globalPercentage: number;
  hidden: boolean;
}

const AchievementItem: React.FC<AchievementItemProps> = ({
  displayName,
  description,
  completed,
  unlockedAt,
  icon,
  iconGray,
  globalPercentage,
  hidden,
}) => {
  const { appId } = useContext(AppContext);
  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center p-3 rounded-lg ${
        completed ? "bg-green-900/20" : "bg-gray-700"
      }`}
    >
      <div className="relative mb-3 sm:mb-0 sm:mr-4 flex-shrink-0">
        <img
          src={completed ? icon : iconGray}
          alt={displayName}
          className="w-12 h-12 sm:w-16 sm:h-16 rounded-md object-cover"
          onError={(e) => {
            // Fallback if image doesn't exist
            (e.target as HTMLImageElement).src = completed
              ? `https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${appId}/achievements/default_icon.jpg`
              : `https://cdn.cloudflare.steamstatic.com/steamcommunity/public/images/apps/${appId}/achievements/default_icon_lock.jpg`;
          }}
        />
        {completed && (
          <div className="absolute -top-1 -right-1 bg-green-500 rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center">
            <span className="text-xs">✓</span>
          </div>
        )}
      </div>
      <div className="flex-1 w-full min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-medium text-sm sm:text-base truncate">
              {displayName}
            </h3>
            {description && (
              <p className="text-xs sm:text-sm text-gray-400 mt-1 line-clamp-2">
                {description}
              </p>
            )}
          </div>
          {hidden && (
            <span className="mt-1 sm:mt-0 sm:ml-2 px-2 py-0.5 bg-yellow-800/50 text-yellow-400 rounded text-xs self-start sm:self-auto">
              Hidden
            </span>
          )}
        </div>

        {completed && unlockedAt ? (
          <p className="text-xs sm:text-sm text-gray-400 mt-2">
            Unlocked: {new Date(unlockedAt).toLocaleDateString()}
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-gray-500 mt-2">
            Not unlocked yet
          </p>
        )}
      </div>
      <div className="flex flex-row sm:flex-col items-end sm:items-end justify-between sm:justify-start w-full sm:w-auto mt-3 sm:mt-0 sm:ml-4">
        <span
          className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
            completed ? "bg-green-500 text-white" : "bg-gray-600 text-gray-300"
          }`}
        >
          {completed ? "Completed" : "Locked"}
        </span>
        <span className="text-xs text-gray-400 mt-0 sm:mt-1 ml-2 sm:ml-0">
          {globalPercentage.toFixed(1)}% of players
        </span>
      </div>
    </div>
  );
};

const AchievementList: React.FC<{ achievements: AchievementItemProps[] }> = ({
  achievements,
}) => {
  const [filter, setFilter] = useState<"all" | "completed" | "incomplete">(
    "all"
  );
  const [sortBy, setSortBy] = useState<"default" | "rarity" | "unlockDate">(
    "default"
  );

  const filteredAchievements = achievements.filter((ach) => {
    if (filter === "completed") return ach.completed;
    if (filter === "incomplete") return !ach.completed;
    return true;
  });

  const sortedAchievements = [...filteredAchievements].sort((a, b) => {
    if (sortBy === "rarity") {
      return a.globalPercentage - b.globalPercentage;
    }
    if (sortBy === "unlockDate") {
      // Sort by unlock date (newest first)
      if (a.completed && b.completed) {
        // Both completed - sort by date
        if (a.unlockedAt && b.unlockedAt) {
          return (
            new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime()
          );
        }
        return 0;
      } else if (a.completed) {
        // Only a is completed - a comes first
        return -1;
      } else if (b.completed) {
        // Only b is completed - b comes first
        return 1;
      }
      // Neither completed - maintain original order
      return 0;
    }
    // Default sort: completed first, then by name
    if (a.completed !== b.completed) {
      return a.completed ? -1 : 1;
    }
    return a.displayName.localeCompare(b.displayName);
  });

  const completionPercentage = Math.round(
    (achievements.filter((a) => a.completed).length / achievements.length) * 100
  );

  return (
    <div className="bg-gray-800 rounded-lg p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-3 sm:gap-0">
        <h2 className="text-lg sm:text-xl font-semibold">Achievements</h2>
        <div className="flex items-center space-x-2">
          <span className="text-xs sm:text-sm text-gray-400">
            {completionPercentage}% Complete
          </span>
          <div className="bg-gray-700 rounded-full h-2 w-16 sm:w-24">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{ width: `${completionPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setFilter("all")}
          className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
            filter === "all"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          All ({achievements.length})
        </button>
        <button
          onClick={() => setFilter("completed")}
          className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
            filter === "completed"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          Completed ({achievements.filter((a) => a.completed).length})
        </button>
        <button
          onClick={() => setFilter("incomplete")}
          className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${
            filter === "incomplete"
              ? "bg-blue-600 text-white"
              : "bg-gray-700 text-gray-300"
          }`}
        >
          Incomplete ({achievements.filter((a) => !a.completed).length})
        </button>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="ml-auto px-2 sm:px-3 py-1 rounded text-xs sm:text-sm bg-gray-700 text-gray-300 whitespace-normal"
        >
          <option value="default">Sort by: Default</option>
          <option value="rarity">Sort by: Rarity</option>
          <option value="unlockDate">Sort by: Unlock Date</option>
        </select>
      </div>

      <div className="space-y-3">
        {sortedAchievements.length > 0 ? (
          sortedAchievements.map((achievement) => (
            <AchievementItem key={achievement.name} {...achievement} />
          ))
        ) : (
          <p className="text-gray-400 text-center py-4 text-sm sm:text-base">
            No achievements match the current filter
          </p>
        )}
      </div>
    </div>
  );
};

export default AchievementList;
