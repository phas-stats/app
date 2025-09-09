import { useState } from "react";
import { OverallPhasmophobiaStats } from "../interfaces/overallPhasmophobiaStats";
import { processMapData } from "../utils/mapping/maps";
import OverviewTab from "./OverviewTab";
import GhostsTab from "./GhostsTab";
import ItemsTab from "./ItemsTab";
import MapsTab from "./MapsTab";


interface OverallStatsSectionProps {
  stats: OverallPhasmophobiaStats;
}

export default function OverallStatsSection({
  stats,
}: OverallStatsSectionProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "ghosts" | "items" | "maps">(
    "overview"
  );

  // Prepare maps data from overall stats
  const mapsData = stats.maps ? processMapData(stats.maps) : [];

  // Calculate total maps played
  const totalMapsPlayed = mapsData.reduce((sum, map) => sum + map.count, 0);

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
        <button
          className={`px-4 py-2 font-medium ${
            activeTab === "maps"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400"
          }`}
          onClick={() => setActiveTab("maps")}
        >
          Maps
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && <OverviewTab stats={stats} />}

      {/* Ghosts Tab */}
      {activeTab === "ghosts" && <GhostsTab stats={stats} />}

      {/* Items Tab */}
      {activeTab === "items" && <ItemsTab stats={stats} />}

      {/* Maps Tab */}
      {activeTab === "maps" && (
        <MapsTab mapsData={mapsData} totalMapsPlayed={totalMapsPlayed} />
      )}
    </div>
  );
}
