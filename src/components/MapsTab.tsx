import { useState } from "react";
import { formatNumber } from "../utils/formatNumber";

interface MapsTabProps {
  mapsData: any[];
  totalMapsPlayed: number;
}

export default function MapsTab({ mapsData, totalMapsPlayed }: MapsTabProps) {
  const [hoveredElement, setHoveredElement] = useState<{
    mapId: string;
    type: "count";
  } | null>(null);

  return (
    <div className="space-y-6">
      {mapsData.length > 0 ? (
        <>
          {/* Maps Statistics */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Maps Statistics</h2>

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
                            <span className="text-yellow-300 font-semibold text-sm relative">
                              {((map.count / totalMapsPlayed) * 100).toFixed(1)}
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
        </>
      ) : (
        <div className="bg-gray-800 rounded-lg p-6 text-center">
          <h2 className="text-xl font-semibold mb-4">No Maps Data Available</h2>
          <p className="text-gray-400">
            No map statistics have been recorded yet.
          </p>
        </div>
      )}
    </div>
  );
}
