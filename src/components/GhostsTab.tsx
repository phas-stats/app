import { useState } from "react";
import BarChart from "./BarChart";
import { OverallPhasmophobiaStats } from "../interfaces/overallPhasmophobiaStats";
import { getBoneName } from "../utils/mapping/bones";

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

interface GhostsTabProps {
  stats: OverallPhasmophobiaStats;
}

export default function GhostsTab({ stats }: GhostsTabProps) {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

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

  return (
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
  );
}