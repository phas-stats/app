export interface User {
  steamId: bigint;
  personaName: string;
  communityVisibilityState: number;
  profileUrl: string;
  avatarFull: string;
  countryCode?: string | null;
  stateCode?: string | null;
  cityId?: number | null;
  timeCreated?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface GetUserProfileResponse {
  response: {
    players: {
      player: Omit<User, "created_at" | "updated_at">[];
    };
  };
}
