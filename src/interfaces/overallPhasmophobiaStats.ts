export interface OverallPhasmophobiaStats {
  id?: number;
  moneyEarned: number;
  moneySpent: number;
  ghostsIdentified: number;
  ghostsMisidentified: number;
  deaths: number;
  ghosts: Record<string, number>;
  ghostsKills: Record<string, number>;
  cursedItems: Record<string, number>;
  bones: Record<string, number>;
  monkeyPawWishes: Record<string, number>;
  tarotCards: Record<string, number>;
  timesRevived: number;
  itemsBought: number;
  itemsLost: number;
  maps: Record<string, number>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OverallPhasmophobiaStatsData {
  moneyEarned: number;
  moneySpent: number;
  ghostsIdentified: number;
  ghostsMisidentified: number;
  deaths: number;
  ghosts: Record<string, number>;
  ghostsKills: Record<string, number>;
  cursedItems: Record<string, number>;
  bones: Record<string, number>;
  monkeyPawWishes: Record<string, number>;
  tarotCards: Record<string, number>;
  timesRevived: number;
  itemsBought: number;
  itemsLost: number;
  maps: Record<string, number>;
}
