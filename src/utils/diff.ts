import { OverallPhasmophobiaStatsData } from "../interfaces/overallPhasmophobiaStats";

export function diffOverallStats(
  obj1: OverallPhasmophobiaStatsData,
  obj2: OverallPhasmophobiaStatsData
): OverallPhasmophobiaStatsData {
  const result: OverallPhasmophobiaStatsData = {
    moneyEarned: 0,
    moneySpent: 0,
    ghostsIdentified: 0,
    ghostsMisidentified: 0,
    deaths: 0,
    ghosts: {},
    ghostsKills: {},
    cursedItems: {},
    bones: {},
    monkeyPawWishes: {},
    tarotCards: {},
    timesRevived: 0,
    itemsBought: 0,
    itemsLost: 0,
    maps: {}
  };

  // Compare simple numeric values
  const numericKeys = [
    'moneyEarned', 'moneySpent', 'ghostsIdentified', 'ghostsMisidentified',
    'deaths', 'timesRevived', 'itemsBought', 'itemsLost'
  ] as const;

  for (const key of numericKeys) {
    if (obj2[key] !== obj1[key]) {
      (result as any)[key] = obj2[key] - obj1[key];
    }
  }

  // Compare record values
  const recordKeys = [
    'ghosts', 'ghostsKills', 'cursedItems', 'bones', 
    'monkeyPawWishes', 'tarotCards', 'maps'
  ] as const;

  for (const key of recordKeys) {
    result[key] = diffRecordValues(obj1[key], obj2[key]);
  }

  return result;
}

function diffRecordValues(
  record1: Record<string, number>,
  record2: Record<string, number>
): Record<string, number> {
  const result: Record<string, number> = {};

  // Check all keys in record2 (new values)
  for (const key in record2) {
    const val1 = record1[key] || 0;
    const val2 = record2[key] || 0;
    
    if (val2 !== val1) {
      result[key] = val2 - val1;
    }
  }

  // Check for keys that exist in record1 but not in record2
  for (const key in record1) {
    if (!(key in record2)) {
      result[key] = -record1[key]; // Negative value indicates removal
    }
  }

  return result;
}