import { useState } from "react";
import BarChart from "./BarChart";
import DonutChart from "./DonutChart";
import StatCard from "./StatCard";
import { OverallPhasmophobiaStats } from "../interfaces/overallPhasmophobiaStats";

// Parse camelCase strings to readable format
const parseCamelCase = (str: string): string => {
  if (str.startsWith("Bone")) {
    const boneMapping: Record<string, string> = {
      Bone0: "Femur",
      Bone1: "Foot",
      Bone2: "Fibula",
      Bone3: "Hand",
      Bone4: "Humerus",
      Bone5: "Jaw",
      Bone6: "Pelvis",
      Bone7: "Radius",
      Bone8: "Ribcage",
      Bone9: "Scapula",
      Bone10: "Skull",
      Bone11: "Spine",
      Bone12: "Ulna",
    };

    return boneMapping[str] || `Bone #${str.replace("Bone", "")}`;
  }

  return str
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

interface OverallStatsSectionProps {
  stats: OverallPhasmophobiaStats;
}

export default function OverallStatsSection({
  stats,
}: OverallStatsSectionProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "ghosts" | "items">(
    "overview"
  );
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  // Helper function to format large numbers
  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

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

  // Prepare cursed items data for pie chart
  const cursedItemsData = Object.entries(stats.cursedItems).map(
    ([item, count]) => ({
      name: parseCamelCase(item),
      value: count,
    })
  );

  // Prepare bone data for pie chart
  const boneData = Object.entries(stats.bones).map(([bone, count]) => ({
    name: parseCamelCase(bone),
    value: count,
  }));

  // Prepare tarot cards data
  const tarotData = Object.entries(stats.tarotCards).map(([key, value]) => ({
    name: parseCamelCase(key),
    value: value,
  }));

  // Prepare Monkey Paw wishes data
  const monkeyPawData = Object.entries(stats.monkeyPawWishes).map(
    ([key, value]) => ({
      name: parseCamelCase(key),
      value: value,
    })
  );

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

  // Find ghost with highest kill rate
  const mostDeadlyGhost = killRates.length
    ? killRates.reduce((max, current) =>
        parseFloat(current.killRate) > parseFloat(max.killRate) ? current : max
      )
    : null;

  // Find most common ghost
  const mostCommonGhost = ghostData.length
    ? ghostData.reduce((max, current) =>
        current.count > max.count ? current : max
      )
    : null;

  // Find least common ghost
  const leastCommonGhost = ghostData.length
    ? ghostData.reduce((min, current) =>
        current.count < min.count ? current : min
      )
    : null;

  // Find most harmless ghost (lowest kill rate)
  const mostHarmlessGhost = killRates.length
    ? killRates.reduce((min, current) =>
        parseFloat(current.killRate) < parseFloat(min.killRate) ? current : min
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
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-700">
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "overview"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400"
          }`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "ghosts"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400"
          }`}
          onClick={() => setActiveTab("ghosts")}
        >
          Ghosts
        </button>
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "items"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400"
          }`}
          onClick={() => setActiveTab("items")}
        >
          Items & Collections
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">
              Key Community Metrics
            </h2>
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
                          (stats.ghostsIdentified +
                            stats.ghostsMisidentified)) *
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
              <h3 className="text-lg font-medium mb-4">
                Top 5 Ghosts Encountered
              </h3>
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
                              (ghost.count / (mostCommonGhost?.count || 1)) *
                              100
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
              <h3 className="text-lg font-medium mb-4">
                Top 5 Deadliest Ghosts
              </h3>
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
        </div>
      )}

      {/* Ghosts Tab */}
      {activeTab === "ghosts" && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Ghost Statistics</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div
                className="bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors"
                onClick={() =>
                  setExpandedCard(expandedCard === "common" ? null : "common")
                }
              >
                <h3 className="text-lg font-medium mb-2">Most Common Ghost</h3>
                <p className="text-2xl font-bold text-blue-400">
                  {mostCommonGhost?.ghost || "None"}
                </p>
                <p className="text-gray-400">
                  ({mostCommonGhost?.count || 0} encounters)
                </p>
              </div>
              <div
                className="bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors"
                onClick={() =>
                  setExpandedCard(expandedCard === "rare" ? null : "rare")
                }
              >
                <h3 className="text-lg font-medium mb-2">Least Common Ghost</h3>
                <p className="text-2xl font-bold text-yellow-400">
                  {leastCommonGhost?.ghost || "None"}
                </p>
                <p className="text-gray-400">
                  ({leastCommonGhost?.count || 0} encounters)
                </p>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
                <h3 className="text-lg font-medium mb-2">Deadliest Ghost</h3>
                <p className="text-2xl font-bold text-red-400">
                  {mostDeadlyGhost?.ghost || "None"}
                </p>
                <p className="text-gray-400">
                  ({mostDeadlyGhost?.killRate || 0}% kill rate)
                </p>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg cursor-pointer hover:bg-gray-600 transition-colors">
                <h3 className="text-lg font-medium mb-2">
                  Most Harmless Ghost
                </h3>
                <p className="text-2xl font-bold text-green-400">
                  {mostHarmlessGhost?.ghost || "None"}
                </p>
                <p className="text-gray-400">
                  ({mostHarmlessGhost?.killRate || 0}% kill rate)
                </p>
              </div>
            </div>

            {/* Most Common Ghosts Bar Chart */}
            {ghostData.length > 0 && (
              <BarChart
                title="Ghost Encounter Frequency"
                data={ghostData}
                dataKey="count"
                xAxisKey="ghost"
                seriesName="Encounters"
                gradientFrom="#2c3e50"
                gradientTo="#3498db"
              />
            )}

            {/* Ghost Kills Bar Chart */}
            {ghostKillsData.length > 0 && (
              <BarChart
                title="Ghost Kill Count"
                data={ghostKillsData}
                dataKey="kills"
                xAxisKey="ghost"
                seriesName="Kills"
                gradientFrom="#e74c3c"
                gradientTo="#000000"
              />
            )}
          </div>
        </div>
      )}

      {/* Items Tab */}
      {activeTab === "items" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {/* Cursed Items Collection */}
            {cursedItemsData.length > 0 && (
              <DonutChart
                title="Cursed Items Found"
                data={cursedItemsData}
                totalLabel="Total Items"
                totalValue={formatNumber(
                  cursedItemsData.reduce((sum, item) => sum + item.value, 0)
                )}
              />
            )}

            {/* Bones Collection */}
            {boneData.length > 0 && (
              <DonutChart
                title="Bones Collection"
                data={boneData}
                totalLabel="Bones Collected"
                totalValue={formatNumber(
                  boneData.reduce((sum, bone) => sum + bone.value, 0)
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
      )}
    </div>
  );
}
