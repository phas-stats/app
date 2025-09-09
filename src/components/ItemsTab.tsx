import DonutChart from "./DonutChart";
import { OverallPhasmophobiaStats } from "../interfaces/overallPhasmophobiaStats";
import { getBoneName } from "../utils/mapping/bones";
import { formatNumber } from "../utils/formatNumber";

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

interface ItemsTabProps {
  stats: OverallPhasmophobiaStats;
}

export default function ItemsTab({ stats }: ItemsTabProps) {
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

  return (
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
  );
}