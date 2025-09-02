export interface UserGame {
  appId: number;
  steamId: bigint;
  playtimeHours: number;
  lastPlayed?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetGamesResponse {
  response: {
    gameCount: number;
    games: Omit<UserGame, "createdAt" | "updatedAt">[];
  };
}
