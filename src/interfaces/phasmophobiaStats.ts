export interface PhasmophobiaStats {
  id?: number;
  steamId: bigint;
  data: Record<string, any>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PhasmophobiaStatsData {
  steamId: bigint;
  data: Record<string, any>;
}
