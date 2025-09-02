export interface LeaderboardUser {
  steam_id: bigint;
  persona_name: string;
  profile_url: string;
  country_code: string | null;
  playtime_hours: number;
  achievement_count: number;
  place: number;
  has_stats: boolean;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface LeaderboardResponse {
  data: LeaderboardUser[];
  pagination: Pagination;
}
