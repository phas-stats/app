import { OverallPhasmophobiaStatsData } from "../interfaces/overallPhasmophobiaStats";

export function processUserStatsForOverallStats(
  userData: Record<string, any>
): OverallPhasmophobiaStatsData {
  // Extract basic stats
  const moneyEarned = userData.moneyEarned?.value || 0;
  const moneySpent = userData.moneySpent?.value || 0;
  const ghostsIdentified = userData.ghostsIdentifiedAmount?.value || 0;
  const ghostsMisidentified = userData.ghostsMisidentifiedAmount?.value || 0;
  const deaths = userData.diedAmount?.value || 0;

  // Extract ghost encounters
  const ghosts: Record<string, number> = {};
  if (userData.mostCommonGhosts?.value) {
    Object.entries(userData.mostCommonGhosts.value).forEach(
      ([ghost, count]) => {
        ghosts[ghost] = count as number;
      }
    );
  }

  // Extract ghost kills
  const ghostsKills: Record<string, number> = {};
  if (userData.ghostKills?.value) {
    Object.entries(userData.ghostKills.value).forEach(([ghost, kills]) => {
      ghostsKills[ghost] = kills as number;
    });
  }

  // Extract cursed items
  const cursedItems: Record<string, number> = {};
  const cursedItemKeys = [
    "OuijasFound",
    "VoodoosFound",
    "MusicBoxesFound",
    "MirrorsFound",
    "MonkeyPawFound",
    "SummoningCirclesUsed",
  ];

  cursedItemKeys.forEach((key) => {
    if (userData[key]?.value) {
      const itemName = key.replace("Found", "").replace("Used", "");
      cursedItems[itemName] = userData[key].value;
    }
  });

  // Extract bones
  const bones: Record<string, number> = {};
  Object.entries(userData).forEach(([key, value]) => {
    if (key.startsWith("Bone") && (value as any)?.value) {
      bones[key] = (value as any).value;
    }
  });

  const monkeyPawWishes: Record<string, number> = {};
  const tarotCards: Record<string, number> = {};

  Object.entries(userData).forEach(([key, data]) => {
    if (key.startsWith("FoundMonkeyWish")) {
      const wishName = key.replace("FoundMonkeyWish", "");
      monkeyPawWishes[wishName] = data.value || 0;
    } else if (key.startsWith("Tarot")) {
      const cardName = key.replace("Tarot", "");
      tarotCards[cardName] = data.value || 0;
    }
  });

  const timesRevived = userData.revivedAmount?.value || 0;
  const itemsBought = userData.itemsBought?.value || 0;
  const itemsLost = userData.itemsLost?.value || 0;

  // Extract maps data
  const maps: Record<string, number> = {};
  if (userData.playedMaps?.value) {
    Object.entries(userData.playedMaps.value).forEach(([mapId, count]) => {
      maps[mapId] = count as number;
    });
  }

  return {
    moneyEarned,
    moneySpent,
    ghostsIdentified,
    ghostsMisidentified,
    deaths,
    ghosts,
    ghostsKills,
    cursedItems,
    bones,
    monkeyPawWishes,
    tarotCards,
    timesRevived,
    itemsBought,
    itemsLost,
    maps,
  };
}
