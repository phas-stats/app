import LegacyBadge from "../app/profile/[steamId]/components/LegacyBadge";
import StatCard from "@/components/StatCard";
import BarChart from "@/components/BarChart";
import DonutChart from "@/components/DonutChart";
import { JSX, useState } from "react";
import { getBoneName } from "@/utils/mapping/bones";
import { processMapData } from "@/utils/mapping/maps";
import { formatNumber } from "@/utils/formatNumber";

// Convert number to Latin numerals
const toLatinNumeral = (num: number): string => {
  const romanNumerals = [
    { value: 50, numeral: "L" },
    { value: 40, numeral: "XL" },
    { value: 10, numeral: "X" },
    { value: 9, numeral: "IX" },
    { value: 5, numeral: "V" },
    { value: 4, numeral: "IV" },
    { value: 1, numeral: "I" },
  ];

  let result = "";
  let remaining = num;

  for (const { value, numeral } of romanNumerals) {
    while (remaining >= value) {
      result += numeral;
      remaining -= value;
    }
  }

  return result;
};

// Parse camelCase strings to readable format
const parseCamelCase = (str: string): string => {
  if (str.startsWith("Bone")) {
    return getBoneName(str);
  }

  return str
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

interface ProfileStatsSectionProps {
  stats: Record<string, any>;
  steamId?: bigint | null;
  isAnonymous?: boolean;
}

export function ProfileStatsSection({
  stats,
  steamId,
  isAnonymous = false,
}: ProfileStatsSectionProps): JSX.Element {
  const [hoveredElement, setHoveredElement] = useState<{
    mapId: string;
    type: "count";
  } | null>(null);

  const formatTime = (seconds: number) => {
    const hours = seconds / 3600;
    return `${hours.toFixed(1)}h`;
  };

  // Prepare ghost data for histogram
  const ghostData = stats.mostCommonGhosts?.value
    ? Object.entries(stats.mostCommonGhosts.value).map(([ghost, count]) => ({
        ghost: parseCamelCase(ghost),
        count: count as number,
      }))
    : [];

  // Prepare ghost kills data
  const ghostKillsData = stats.ghostKills?.value
    ? Object.entries(stats.ghostKills.value).map(([ghost, kills]) => ({
        ghost: parseCamelCase(ghost),
        kills: kills as number,
      }))
    : [];

  // Calculate kill rates
  const killRates = ghostKillsData.map((ghost) => {
    const encounters =
      ghostData.find((g) => g.ghost === ghost.ghost)?.count || 0;
    const killRate = encounters > 0 ? (ghost.kills / encounters) * 100 : 0;
    return {
      ghost: ghost.ghost,
      kills: ghost.kills,
      encounters,
      killRate: killRate.toFixed(1),
    };
  });

  // Find ghost with highest kill rate
  const mostDeadlyGhost = killRates.reduce((max, current) =>
    parseFloat(current.killRate) > parseFloat(max.killRate) ? current : max
  );

  // Find most common ghost
  const mostCommonGhost = ghostData.reduce((max, current) =>
    current.count > max.count ? current : max
  );

  // Find least common ghost
  const leastCommonGhost = ghostData.reduce((min, current) =>
    current.count < min.count ? current : min
  );

  // Find most harmless ghost (lowest kill rate)
  const mostHarmlessGhost = killRates.reduce((min, current) =>
    parseFloat(current.killRate) < parseFloat(min.killRate) ? current : min
  );

  const identified = stats.ghostsIdentifiedAmount?.value || 0;
  const misidentified = stats.ghostsMisidentifiedAmount?.value || 0;
  const contractsPlayed = identified + misidentified;
  const identificationAccuracy =
    contractsPlayed > 0 ? (identified / contractsPlayed) * 100 : 0;

  // Calculate survivability ratio
  const timesDied = stats.diedAmount?.value || 0;
  const survivabilityRatio =
    identified > 0 ? ((1 - timesDied / contractsPlayed) * 100).toFixed(1) : 0;

  // Prepare bone data for pie chart (including Bone0)
  const boneData = Object.entries(stats)
    .filter(([key, _value]) => key.startsWith("Bone") && _value?.value > 0)
    .map(([key, _value]) => ({
      name: parseCamelCase(key),
      value: (_value as any).value || 0,
    }));

  // Prepare cursed items data for pie chart
  const cursedItemsData = [
    { name: "Ouija Board", value: stats.OuijasFound?.value || 0 },
    { name: "Voodoo Doll", value: stats.VoodoosFound?.value || 0 },
    { name: "Music Box", value: stats.MusicBoxesFound?.value || 0 },
    { name: "Mirror", value: stats.MirrorsFound?.value || 0 },
    { name: "Monkey Paw", value: stats.MonkeyPawFound?.value || 0 },
    { name: "Summoning Circle", value: stats.SummoningCirclesUsed?.value || 0 },
  ].filter((item) => item.value > 0);

  // Prepare tarot cards data
  const tarotData = Object.entries(stats)
    .filter(([key, value]) => key.startsWith("Tarot") && value?.value > 0)
    .map(([key, _value]) => ({
      name: parseCamelCase(key.replace("Tarot", "")),
      value: (_value as any).value || 0,
    }))
    .filter((item) => item.value > 0);

  // Prepare monkey paw data for pie chart
  const monkeyPawData = [
    { name: "Trap", value: stats.FoundMonkeyWishTrap?.value || 0 },
    { name: "Activity", value: stats.FoundMonkeyWishActivity?.value || 0 },
    { name: "Safe", value: stats.FoundMonkeyWishSafe?.value || 0 },
    { name: "Leave", value: stats.FoundMonkeyWishLeave?.value || 0 },
    { name: "Ghost", value: stats.FoundMonkeyWishGhost?.value || 0 },
    { name: "Knowledge", value: stats.FoundMonkeyWishKnowledge?.value || 0 },
  ].filter((item) => item.value > 0);

  // Prepare maps data from playedMaps
  const mapsData = stats.playedMaps?.value
    ? processMapData(stats.playedMaps.value)
    : [];

  // Calculate total maps played
  const totalMapsPlayed = mapsData.reduce((sum, map) => sum + map.count, 0);

  // Find most and least played maps
  const mostPlayedMap = mapsData.length > 0 ? mapsData[0] : null;
  const leastPlayedMap =
    mapsData.length > 0 ? mapsData[mapsData.length - 1] : null;

  return (
    <div className="space-y-4">
      {/* Player Statistics Section */}
      <div className="bg-gray-800 rounded-lg p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3 sm:gap-0">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Player Statistics
          </h2>
          <div className="flex flex-wrap gap-2">
            <StatPill label="Level" value={stats.NewLevel?.value || 0} />
            <StatPill
              label="Prestige"
              value={toLatinNumeral(stats.Prestige?.value || 0)}
            />
          </div>
        </div>

        {/* Legacy Badge */}
        {stats.LegacyColor?.value &&
          stats.LegacyAccent?.value &&
          stats.LegacyBackground?.value &&
          stats.Level?.value > 0 && (
            <div className="mb-4 sm:mb-6 bg-gray-900/50 p-3 sm:p-4 rounded-lg border border-gray-700">
              <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-3 text-gray-300">
                Legacy Badge
              </h3>
              <div className="flex justify-center">
                <LegacyBadge
                  level={stats.Level?.value || 0}
                  legacyColor={stats.LegacyColor?.value || 1}
                  legacyAccent={stats.LegacyAccent?.value || 1}
                  legacyBackground={stats.LegacyBackground?.value || 1}
                  className="w-full max-w-[280px] sm:max-w-xs h-16 sm:h-20"
                />
              </div>
            </div>
          )}

        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-300 border-b border-gray-700 pb-2">
            Contract-Related
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              label="Current Money"
              value={`$${formatNumber(stats.PlayersMoney?.value || 0)}`}
              rawValue={stats.PlayersMoney?.value || 0}
              isMoney
            />
            <StatCard
              label="Total Earned"
              value={`$${formatNumber(stats.moneyEarned?.value || 0)}`}
              rawValue={stats.moneyEarned?.value || 0}
              isMoney
            />
            <StatCard
              label="Total Spent"
              value={`$${formatNumber(stats.moneySpent?.value || 0)}`}
              rawValue={stats.moneySpent?.value || 0}
              isMoney
            />
            <StatCard
              label="Items Bought"
              value={formatNumber(stats.itemsBought?.value || 0)}
              rawValue={stats.itemsBought?.value || 0}
            />
            <StatCard
              label="Items Lost"
              value={formatNumber(stats.itemsLost?.value || 0)}
              rawValue={stats.itemsLost?.value || 0}
            />
            <StatCard
              label="Objectives Completed"
              value={formatNumber(stats.objectivesCompleted?.value || 0)}
              rawValue={stats.objectivesCompleted?.value || 0}
            />
            <StatCard
              label="Photos Taken"
              value={formatNumber(stats.photosTaken?.value || 0)}
              rawValue={stats.photosTaken?.value || 0}
            />
            <StatCard
              label="Videos Taken"
              value={formatNumber(stats.videosTaken?.value || 0)}
              rawValue={stats.videosTaken?.value || 0}
            />
            <StatCard
              label="Recorded Sounds"
              value={formatNumber(stats.soundsTaken?.value || 0)}
              rawValue={stats.soundsTaken?.value || 0}
            />
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3 text-gray-300 border-b border-gray-700 pb-2">
            Performance
          </h3>
          <div className="mb-4 sm:w-1/3 md:w-1/3">
            <StatCard label="Contracts Played" value={`${contractsPlayed}`} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              label="Ghosts Identified"
              value={formatNumber(stats.ghostsIdentifiedAmount?.value || 0)}
              rawValue={stats.ghostsIdentifiedAmount?.value || 0}
            />
            <StatCard
              label="Ghosts Misidentified"
              value={formatNumber(stats.ghostsMisidentifiedAmount?.value || 0)}
              rawValue={stats.ghostsMisidentifiedAmount?.value || 0}
            />
            <StatCard
              label="Identification Accuracy"
              value={`${identificationAccuracy.toFixed(1)}%`}
            />
            <StatCard
              label="Times Died"
              value={formatNumber(stats.diedAmount?.value || 0)}
              rawValue={stats.diedAmount?.value || 0}
            />
            <StatCard
              label="Times Revived"
              value={formatNumber(stats.revivedAmount?.value || 0)}
              rawValue={stats.revivedAmount?.value || 0}
            />
            <StatCard
              label="Survivability Rate"
              value={`${survivabilityRatio}%`}
            />
          </div>
        </div>
      </div>

      {/* Ghost Statistics Section */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Ghost Statistics</h2>

        {/* Ghost Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">Most Common Ghost</h3>
            <p className="text-2xl font-bold text-blue-400">
              {mostCommonGhost?.ghost || "None"}
            </p>
            <p className="text-gray-400">
              ({mostCommonGhost?.count || 0} encounters)
            </p>
          </div>
          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">Least Common Ghost</h3>
            <p className="text-2xl font-bold text-blue-400">
              {leastCommonGhost?.ghost || "None"}
            </p>
            <p className="text-gray-400">
              ({leastCommonGhost?.count || 0} encounters)
            </p>
          </div>
          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">Deadliest Ghost</h3>
            <p className="text-2xl font-bold text-red-400">
              {mostDeadlyGhost?.ghost || "None"}
            </p>
            <p className="text-gray-400">
              ({mostDeadlyGhost?.killRate || 0}% kill rate)
            </p>
          </div>
          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-2">Most Harmless Ghost</h3>
            <p className="text-2xl font-bold text-green-400">
              {mostHarmlessGhost?.ghost || "None"}
            </p>
            <p className="text-gray-400">
              ({mostHarmlessGhost?.killRate || 0}% kill rate)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Time Stats */}
          <StatCard
            label="Total Hunt Time"
            value={formatTime(stats.totalHuntTime?.value || 0)}
            rawValue={stats.totalHuntTime?.value || 0}
            isTime
          />

          {/* Formatted Number Stats */}
          <StatCard
            label="Ghost Hunts"
            value={formatNumber(stats.amountOfGhostHunts?.value || 0)}
            rawValue={stats.amountOfGhostHunts?.value || 0}
          />
          <StatCard
            label="Ghost Events"
            value={formatNumber(stats.amountOfGhostEvents?.value || 0)}
            rawValue={stats.amountOfGhostEvents?.value || 0}
          />
          <StatCard
            label="Ghost Interactions"
            value={formatNumber(stats.amountOfGhostInteractions?.value || 0)}
            rawValue={stats.amountOfGhostInteractions?.value || 0}
          />
          <StatCard
            label="Ghosts Repelled"
            value={formatNumber(stats.ghostsRepelled?.value || 0)}
            rawValue={stats.ghostsRepelled?.value || 0}
          />
          <StatCard
            label="Cursed Hunts Triggered"
            value={formatNumber(stats.amountOfCursedHuntsTriggered?.value || 0)}
            rawValue={stats.amountOfCursedHuntsTriggered?.value || 0}
          />
          <StatCard
            label="Ghost Distance Travelled"
            value={`${formatNumber(
              (stats.ghostDistanceTravelled?.value || 0) / 1000
            )}km`}
            rawValue={(stats.ghostDistanceTravelled?.value || 0) / 1000}
          />
          <StatCard
            label="Room Changes"
            value={formatNumber(stats.roomChanged?.value || 0)}
            rawValue={stats.roomChanged?.value || 0}
          />
          <StatCard
            label="Doors Moved"
            value={formatNumber(stats.doorsMoved?.value || 0)}
            rawValue={stats.doorsMoved?.value || 0}
          />
          <StatCard
            label="Lights Switched"
            value={formatNumber(stats.lightsSwitched?.value || 0)}
            rawValue={stats.lightsSwitched?.value || 0}
          />
          <StatCard
            label="Fusebox Toggles"
            value={formatNumber(stats.fuseboxToggles?.value || 0)}
            rawValue={stats.fuseboxToggles?.value || 0}
          />
          <StatCard
            label="Objects Used"
            value={formatNumber(stats.objectsUsed?.value || 0)}
            rawValue={stats.objectsUsed?.value || 0}
          />
        </div>

        {/* Bar Charts */}
        {ghostData.length > 0 && (
          <BarChart
            title="Most Common Ghosts"
            data={ghostData}
            dataKey="count"
            xAxisKey="ghost"
            seriesName="Encounters"
            gradientFrom="#2c3e50"
            gradientTo="#3498db"
          />
        )}

        {ghostKillsData.length > 0 && (
          <BarChart
            title="Ghost Kills"
            data={ghostKillsData}
            dataKey="kills"
            xAxisKey="ghost"
            seriesName="Kills"
            gradientFrom="#e74c3c"
            gradientTo="#000000"
          />
        )}
      </div>

      {/* Time and Movement Statistics */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">
          Time & Movement Statistics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Time Stats */}
          <StatCard
            label="Time Being Chased"
            value={formatTime(stats.timeSpentBeingChased?.value || 0)}
            rawValue={stats.timeSpentBeingChased?.value || 0}
            isTime
          />
          <StatCard
            label="Time in Ghost Room"
            value={formatTime(stats.timeSpentInGhostsRoom?.value || 0)}
            rawValue={stats.timeSpentInGhostsRoom?.value || 0}
            isTime
          />
          <StatCard
            label="Time in Favorite Room"
            value={formatTime(stats.timeInFavouriteRoom?.value || 0)}
            rawValue={stats.timeInFavouriteRoom?.value || 0}
            isTime
          />
          <StatCard
            label="Time in Truck"
            value={formatTime(stats.timeSpentInTruck?.value || 0)}
            rawValue={stats.timeSpentInTruck?.value || 0}
            isTime
          />
          <StatCard
            label="Time in Light"
            value={formatTime(stats.timeSpentInLight?.value || 0)}
            rawValue={stats.timeSpentInLight?.value || 0}
            isTime
          />
          <StatCard
            label="Time in Dark"
            value={formatTime(stats.timeSpentInDark?.value || 0)}
            rawValue={stats.timeSpentInDark?.value || 0}
            isTime
          />
          <StatCard
            label="Time Investigating"
            value={formatTime(stats.timeSpentInvestigating?.value || 0)}
            rawValue={stats.timeSpentInvestigating?.value || 0}
            isTime
          />
          <StatCard
            label="Distance Travelled"
            value={`${formatNumber(
              (stats.distanceTravelled?.value || 0) / 1000
            )}km`}
            rawValue={(stats.distanceTravelled?.value || 0) / 1000}
          />
        </div>
      </div>

      {/* Sanity and Interaction Statistics */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">
          Sanity & Interaction Statistics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            label="Sanity Gained"
            value={`${formatNumber(stats.sanityGained?.value || 0)}%`}
            rawValue={stats.sanityGained?.value || 0}
          />
          <StatCard
            label="Sanity Lost"
            value={`${formatNumber(stats.sanityLost?.value || 0)}%`}
            rawValue={stats.sanityLost?.value || 0}
          />
          <StatCard
            label="Phrases Recognized"
            value={formatNumber(stats.phrasesRecognized?.value || 0)}
            rawValue={stats.phrasesRecognized?.value || 0}
          />
        </div>
      </div>

      {/* Maps Statistics Section */}
      {mapsData.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6 ">
          <h2 className="text-xl font-semibold mb-4">Maps Statistics</h2>

          {/* Maps Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {mostPlayedMap && (
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="text-lg font-medium mb-2">Most Played Map</h3>
                <p className="text-2xl font-bold text-green-400">
                  {mostPlayedMap.name}
                </p>
                <p className="text-gray-400">
                  ({formatNumber(mostPlayedMap.count)} times)
                </p>
              </div>
            )}
            {leastPlayedMap && (
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="text-lg font-medium mb-2">Least Played Map</h3>
                <p className="text-2xl font-bold text-blue-400">
                  {leastPlayedMap.name}
                </p>
                <p className="text-gray-400">
                  ({formatNumber(leastPlayedMap.count)} times)
                </p>
              </div>
            )}
          </div>

          {/* Maps Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {mapsData.map((map) => (
              <div
                key={map.id}
                className="bg-gray-700 rounded-lg overflow-hidden group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <div className="relative aspect-video">
                  <img
                    src={map.imageUrl}
                    alt={map.name}
                    className="w-full h-full object-cover transition-all duration-300 filter brightness-75 group-hover:brightness-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = "none";
                      target.nextElementSibling?.classList.remove("hidden");
                    }}
                  />
                  <div className="hidden absolute inset-0 bg-gray-600">
                    <div className="flex items-center justify-center h-full">
                      <span className="text-gray-400 text-sm">No Image</span>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-all duration-300 group-hover:from-black/60">
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h4 className="text-white font-semibold text-sm mb-2 leading-tight line-clamp-2">
                        {map.name}
                      </h4>
                      <div className="flex justify-between items-end">
                        <div className="flex flex-col">
                          <span
                            className="text-blue-300 font-bold text-lg leading-none relative"
                            onMouseEnter={() =>
                              setHoveredElement({
                                mapId: map.id,
                                type: "count",
                              })
                            }
                            onMouseLeave={() => setHoveredElement(null)}
                            onTouchStart={() =>
                              setHoveredElement({
                                mapId: map.id,
                                type: "count",
                              })
                            }
                            onTouchEnd={() => setHoveredElement(null)}
                          >
                            {formatNumber(map.count)}
                            {hoveredElement?.mapId === map.id &&
                              hoveredElement?.type === "count" && (
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-md shadow-lg z-10 whitespace-nowrap">
                                  {map.count.toLocaleString()}
                                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                                </div>
                              )}
                          </span>
                          <span className="text-gray-300 text-xs">
                            contracts
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-yellow-300 font-semibold text-sm">
                            {((map.count / totalMapsPlayed) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Donut Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        {/* Bones Collection Donut Chart */}
        {boneData.length > 0 && (
          <DonutChart
            title="Bones Collection"
            data={boneData}
            totalLabel="Total Bones"
            totalValue={formatNumber(stats.amountOfBonesCollected?.value || 0)}
          />
        )}

        {/* Cursed Items Donut Chart */}
        {cursedItemsData.length > 0 && (
          <DonutChart
            title="Cursed Items Found"
            data={cursedItemsData}
            totalLabel="Total Found"
            totalValue={formatNumber(
              cursedItemsData.reduce((sum, item) => sum + item.value, 0)
            )}
          />
        )}

        {/* Tarot Cards Donut Chart */}
        {tarotData.length > 0 && (
          <DonutChart
            title="Tarot Cards Drawn"
            data={tarotData}
            totalLabel="Total Drawn"
            totalValue={formatNumber(
              tarotData.reduce((sum, card) => sum + card.value, 0)
            )}
          />
        )}

        {/* Monkey Paw Wishes Donut Chart */}
        {monkeyPawData.length > 0 && (
          <DonutChart
            title="Monkey Paw Wishes"
            data={monkeyPawData}
            totalLabel="Total Wishes"
            totalValue={formatNumber(
              monkeyPawData.reduce((sum, wish) => sum + wish.value, 0)
            )}
          />
        )}
      </div>
    </div>
  );
}

interface StatPillProps {
  label: string;
  value: string | number;
}

function StatPill({ label, value }: StatPillProps): JSX.Element {
  return (
    <div
      className={`flex items-center px-3 py-1 rounded-full bg-gray-700 text-white`}
    >
      <span className="text-xs font-medium mr-1">{label}</span>
      <span className="text-sm font-bold">{value}</span>
    </div>
  );
}
