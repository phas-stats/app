import { useState } from "react";
import { OverallPhasmophobiaStats } from "@/interfaces";
import { formatNumber } from "../utils/formatNumber";
import { getBoneName } from "../utils/mapping/bones";
import { processMapData } from "../utils/mapping/maps";
import StatCard from "./StatCard";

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

interface OverviewTabProps {
  stats: OverallPhasmophobiaStats;
}

export default function OverviewTab({ stats }: OverviewTabProps) {
    const [hoveredElement, setHoveredElement] = useState<{
      mapId: string;
      type: "count";
    } | null>(null);

  // Prepare ghost data for histogram
  const ghostData = Object.entries(stats.ghosts).map(([ghost, count]) => ({
    ghost: parseCamelCase(ghost),
    count,
  }));

  // Prepare ghost kills data
  const ghostKillsData = Object.entries(stats.ghostsKills).map(
    ([ghost, kills]) => ({
      ghost: parseCamelCase(ghost),
      kills,
    })
  );

  // Prepare maps data from overall stats
  const mapsData = stats.maps ? processMapData(stats.maps) : [];

  // Calculate total maps played
  const totalMapsPlayed = mapsData.reduce((sum, map) => sum + map.count, 0);

  // Top 3 maps for overview
  const top3Maps = mapsData.slice(0, 3);

  const contractsPlayed = stats.ghostsIdentified + stats.ghostsMisidentified;
  const survivabilityRate =
    contractsPlayed > 0 ? (1 - stats.deaths / contractsPlayed) * 100 : 100;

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

  // Find most common ghost
  const mostCommonGhost = ghostData.length
    ? ghostData.reduce((max, current) =>
        current.count > max.count ? current : max
      )
    : null;

  // Calculate average stats per contract
  const avgMoneyPerContract =
    contractsPlayed > 0 ? stats.moneyEarned / contractsPlayed : 0;
  const avgDeathsPerContract =
    contractsPlayed > 0 ? stats.deaths / contractsPlayed : 0;
  const avgItemsLostPerContract =
    contractsPlayed > 0 ? stats.itemsLost / contractsPlayed : 0;

  // Top 5 ghosts by encounter rate
  const topGhosts = [...ghostData]
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Top 5 deadly ghosts (by kill rate)
  const topDeadlyGhosts = [...killRates]
    .sort((a, b) => parseFloat(b.killRate) - parseFloat(a.killRate))
    .slice(0, 5);
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Community Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Contracts"
            value={formatNumber(contractsPlayed)}
            rawValue={contractsPlayed}
          />
          <StatCard
            label="Survival Rate"
            value={`${survivabilityRate.toFixed(2)}%`}
          />
          <StatCard
            label="Total Earnings"
            value={`$${formatNumber(stats.moneyEarned)}`}
            rawValue={stats.moneyEarned}
            isMoney={true}
          />
          <StatCard
            label="Total Deaths"
            value={formatNumber(stats.deaths)}
            rawValue={stats.deaths}
          />
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Performance Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            label="Avg. $ Per Contract"
            value={`$${avgMoneyPerContract.toFixed(0)}`}
          />
          <StatCard
            label="Identification Accuracy"
            value={`${
              stats.ghostsIdentified + stats.ghostsMisidentified > 0
                ? (
                    (stats.ghostsIdentified /
                      (stats.ghostsIdentified + stats.ghostsMisidentified)) *
                    100
                  ).toFixed(1)
                : 0
            }%`}
          />
          <StatCard
            label="Avg. Deaths Per Contract"
            value={avgDeathsPerContract.toFixed(2)}
          />
          <StatCard
            label="Avg. Items Lost"
            value={avgItemsLostPerContract.toFixed(2)}
          />
          <StatCard
            label="Revival Rate"
            value={`${(
              (stats.timesRevived / Math.max(1, stats.deaths)) *
              100
            ).toFixed(1)}%`}
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4">Top 5 Ghosts Encountered</h3>
          <div className="space-y-3">
            {topGhosts.map((ghost, index) => (
              <div key={ghost.ghost} className="flex items-center">
                <span className="w-8 h-8 flex items-center justify-center bg-blue-500 rounded-full mr-3">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span>{ghost.ghost}</span>
                    <span className="font-medium">
                      {formatNumber(ghost.count)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{
                        width: `${
                          (ghost.count / (mostCommonGhost?.count || 1)) * 100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4">Top 5 Deadliest Ghosts</h3>
          <div className="space-y-3">
            {topDeadlyGhosts.map((ghost, index) => (
              <div key={ghost.ghost} className="flex items-center">
                <span className="w-8 h-8 flex items-center justify-center bg-red-500 rounded-full mr-3">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span>{ghost.ghost}</span>
                    <span className="font-medium">{ghost.killRate}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                    <div
                      className="bg-red-500 h-2 rounded-full"
                      style={{
                        width: `${ghost.killRate}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top 3 Maps */}
      {top3Maps.length > 0 && (
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-medium mb-4">Top 3 Most Played Maps</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {top3Maps.map((map, index) => (
              <div
                key={map.id}
                className="bg-gray-700 rounded-lg overflow-hidden group cursor-pointer transform transition-all duration-300 hover:scale-105"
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
                  <div className="absolute top-2 left-2">
                    <span className="w-8 h-8 flex items-center justify-center bg-yellow-500 rounded-full text-black font-bold">
                      {index + 1}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h4 className="text-white font-semibold text-sm mb-1 leading-tight">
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
                            {totalMapsPlayed > 0
                              ? ((map.count / totalMapsPlayed) * 100).toFixed(1)
                              : 0}
                            %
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
    </div>
  );
}
