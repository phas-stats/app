import { AppError, HttpCode } from "../../types";
import {
  UserData,
  PhasmophobiaStatsData,
  OverallPhasmophobiaStatsData,
  UserDataWithDetailedAchievements,
  LeaderboardResponse,
  UserCountResponse,
  User,
  UploadStats,
} from "../../interfaces";

export const APIWrapper = {
  baseURI:
    typeof window === "undefined"
      ? `http://${process.env.API_HOST}:${process.env.API_PORT}/api`
      : "/api",

  async getSteamUser(steamId: string, appId: number) {
    const queryParams = new URLSearchParams({
      steamId: steamId,
      appId: appId.toString(),
    });
    return this._fetchWrapper<UserData>(
      `${this.baseURI}/user/steam?${queryParams}`
    );
  },

  async getUser(steamId: bigint, appId: number) {
    const queryParams = new URLSearchParams({
      steamId: steamId.toString(),
      appId: appId.toString(),
    });
    return this._fetchWrapper<UserDataWithDetailedAchievements>(
      `${this.baseURI}/user?${queryParams}`
    );
  },

  async createUser(userData: UserData): Promise<User> {
    return this._fetchWrapper<User>(`${this.baseURI}/user/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });
  },

  async getLeaderboard(appId = 739630, page = 1, pageSize = 3) {
    const queryParams = new URLSearchParams({
      appId: appId.toString(),
      page: page.toString(),
      pageSize: pageSize.toString(),
    });
    return this._fetchWrapper<LeaderboardResponse>(
      `${this.baseURI}/user/leaderboard?${queryParams}`
    );
  },

  async verifyTokens() {
    return await this._fetchWrapper<{
      success: boolean;
      user?: { steamId: bigint };
    }>(`${this.baseURI}/auth/verify`, {
      credentials: "include",
      method: "POST",
    });
  },

  async logout() {
    return await this._fetchWrapper<{ success: boolean }>(
      `${this.baseURI}/auth/logout`,
      {
        credentials: "include",
      }
    );
  },

  async decryptFile(file: File) {
    const url = `${this.baseURI}/user/decrypt`;
    const formData = new FormData();
    formData.append("file", file);

    return this._fetchWrapper<PhasmophobiaStatsData>(url, {
      method: "POST",
      body: formData,
      credentials: "include",
    });
  },

  async getPhasmophobiaStats(steamId: bigint) {
    return this._fetchWrapper<PhasmophobiaStatsData>(
      `${this.baseURI}/user/phasmophobia-stats/${steamId.toString()}`
    );
  },

  async savePhasmophobiaStats(statsData: PhasmophobiaStatsData) {
    return this._fetchWrapper<PhasmophobiaStatsData>(
      `${this.baseURI}/user/phasmophobia-stats`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        // do not know how to serialize BigInt
        body: JSON.stringify({
          steamId: statsData.steamId.toString(),
          data: statsData.data,
        }),
        credentials: "include",
      }
    );
  },

  async getOverallPhasmophobiaStats() {
    return this._fetchWrapper<OverallPhasmophobiaStatsData>(
      `${this.baseURI}/overall-phasmophobia-stats`
    );
  },

  async updateOverallPhasmophobiaStats(
    statsData: OverallPhasmophobiaStatsData
  ) {
    return this._fetchWrapper<OverallPhasmophobiaStatsData>(
      `${this.baseURI}/overall-phasmophobia-stats`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(statsData),
        credentials: "include",
      }
    );
  },

  async getUserCount() {
    return this._fetchWrapper<UserCountResponse>(`${this.baseURI}/user/count`);
  },

  async getUserIds() {
    return this._fetchWrapper<string[]>(`${this.baseURI}/user/ids`);
  },

  async createUploadStats(uploadStats: UploadStats) {
    return this._fetchWrapper<UploadStats>(`${this.baseURI}/upload-stats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(uploadStats),
    });
  },

  async getUploadStats() {
    return this._fetchWrapper<UploadStats[]>(`${this.baseURI}/upload-stats`);
  },

  async getUploadStatsCount() {
    return this._fetchWrapper<{ count: number }>(
      `${this.baseURI}/upload-stats/count`
    );
  },

  async saveFileToBackendCookies(statsData: any) {
    return this._fetchWrapper<{ success: boolean }>(
      `${this.baseURI}/cookies/save-file`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ statsData }),
        credentials: "include",
      }
    );
  },

  async getFileFromBackendCookies() {
    return this._fetchWrapper<{ statsData: any }>(
      `${this.baseURI}/cookies/save-file`,
      {
        credentials: "include",
      }
    );
  },

  async _fetchWrapper<T>(url: string, options: RequestInit = {}): Promise<T> {
    let response: Response;

    try {
      response = await fetch(url, options);
    } catch (error) {
      console.error("Network error:", error);
      throw new AppError(
        "An unexpected network error occurred",
        HttpCode.INTERNAL_SERVER_ERROR
      );
    }
    if (response.ok) {
      return response.json() as Promise<T>;
    } else {
      const errorResponse = (await response.json()) as { error?: string };
      throw new AppError(
        errorResponse.error || `An error occurred while fetching data`,
        response.status
      );
    }
  },
};
