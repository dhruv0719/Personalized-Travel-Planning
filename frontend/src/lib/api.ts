import {
  UserProfile,
  City,
  Activity,
  Trip,
  TripStop,
  ItineraryItem,
  TripItineraryResponse,
  BudgetSummary,
  TripExpense,
  CommunityPost,
  AdminAnalytics,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export class ApiClient {
  private static token: string = "dev-token";

  public static setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("gt_auth_token", token);
    }
  }

  public static getToken(): string {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("gt_auth_token");
      if (stored) return stored;
    }
    return this.token;
  }

  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const url = `${API_BASE_URL}${endpoint}`;
    try {
      const res = await fetch(url, {
        ...options,
        headers,
      });

      if (!res.ok) {
        // Handle 401 Token Expiry on protected routes (Edge Case 6.5)
        if (res.status === 401 && typeof window !== "undefined") {
          localStorage.removeItem("gt_auth_token");
          const pathname = window.location.pathname;
          if (
            pathname !== "/login" && 
            pathname !== "/signup" && 
            !pathname.startsWith("/shared/") && 
            pathname !== "/"
          ) {
            window.location.href = `/login?session_expired=true`;
          }
        }

        const errorData = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(errorData.detail || `Request failed with status ${res.status}`);
      }

      if (res.status === 204) {
        return {} as T;
      }

      return await res.json();
    } catch (err: any) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        console.warn(`[API] Network error fetching ${endpoint}`);
        throw new Error("Network connection error. Please check your connection or backend server status.");
      }
      console.warn(`[API] Failed to fetch ${endpoint}:`, err.message);
      throw err;
    }
  }

  // --- Auth / Profile ---
  public static async getProfile(): Promise<UserProfile> {
    return this.request<UserProfile>("/profiles/me");
  }

  public static async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    return this.request<UserProfile>("/profiles/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  public static async getCities(params?: {
    search?: string;
    country?: string;
    region?: string;
    sort_by?: string;
  }): Promise<City[]> {
    const query = new URLSearchParams(
      Object.entries(params || {})
        .filter(([_, v]) => v !== undefined && v !== "" && v !== "undefined" && v !== "null")
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return this.request<City[]>(`/cities?${query}`);
  }

  public static async getCity(cityId: string): Promise<City> {
    return this.request<City>(`/cities/${cityId}`);
  }

  public static async getCityActivities(cityId: string, category?: string): Promise<Activity[]> {
    const q = category ? `?category=${encodeURIComponent(category)}` : "";
    return this.request<Activity[]>(`/cities/${cityId}/activities${q}`);
  }

  // --- Activities ---
  public static async getActivities(params?: {
    search?: string;
    city_id?: string;
    category?: string;
    min_cost?: number;
    max_cost?: number;
    max_duration?: number;
    sort_by?: string;
  }): Promise<Activity[]> {
    const query = new URLSearchParams(
      Object.entries(params || {})
        .filter(([_, v]) => v !== undefined && v !== "")
        .map(([k, v]) => [k, String(v)])
    ).toString();
    return this.request<Activity[]>(`/activities?${query}`);
  }

  // --- Trips ---
  public static async getTrips(params?: {
    status?: string;
    search?: string;
    sort_by?: string;
    sort_order?: string;
  }): Promise<Trip[]> {
    const query = new URLSearchParams(params as any).toString();
    return this.request<Trip[]>(`/trips?${query}`);
  }

  public static async getTrip(tripId: string): Promise<Trip & { stops: TripStop[]; expenses: TripExpense[] }> {
    return this.request<any>(`/trips/${tripId}`);
  }

  public static async createTrip(data: {
    name: string;
    description?: string;
    cover_image_url?: string;
    start_date: string;
    end_date: string;
    status?: string;
    is_public?: boolean;
  }): Promise<Trip> {
    return this.request<Trip>("/trips", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  public static async updateTrip(tripId: string, data: Partial<Trip>): Promise<Trip> {
    return this.request<Trip>(`/trips/${tripId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  public static async deleteTrip(tripId: string): Promise<void> {
    return this.request<void>(`/trips/${tripId}`, {
      method: "DELETE",
    });
  }

  public static async getTripItinerary(tripId: string): Promise<TripItineraryResponse> {
    return this.request<TripItineraryResponse>(`/trips/${tripId}/itinerary`);
  }

  public static async getTripBudget(tripId: string): Promise<BudgetSummary> {
    return this.request<BudgetSummary>(`/trips/${tripId}/budget`);
  }

  public static async getTripCalendar(tripId: string): Promise<Record<string, any[]>> {
    return this.request<Record<string, any[]>>(`/trips/${tripId}/calendar`);
  }

  // --- Stops ---
  public static async addStop(
    tripId: string,
    data: {
      city_id: string;
      arrival_date: string;
      departure_date: string;
      order_index?: number;
      budget?: number;
      notes?: string;
    }
  ): Promise<TripStop> {
    return this.request<TripStop>(`/trips/${tripId}/stops`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  public static async deleteStop(stopId: string): Promise<void> {
    return this.request<void>(`/stops/${stopId}`, {
      method: "DELETE",
    });
  }

  public static async reorderStops(tripId: string, stopIds: string[]): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/trips/${tripId}/stops/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ stop_ids: stopIds }),
    });
  }

  // --- Itinerary Items ---
  public static async addItineraryItem(
    stopId: string,
    data: {
      activity_id?: string;
      item_type: string;
      title: string;
      description?: string;
      date: string;
      start_time?: string;
      end_time?: string;
      estimated_cost?: number;
      notes?: string;
      order_index?: number;
    }
  ): Promise<ItineraryItem> {
    return this.request<ItineraryItem>(`/stops/${stopId}/itinerary-items`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  public static async deleteItineraryItem(itemId: string): Promise<void> {
    return this.request<void>(`/itinerary-items/${itemId}`, {
      method: "DELETE",
    });
  }

  // --- Budget / Expenses ---
  public static async addExpense(data: {
    trip_id: string;
    category: string;
    description?: string;
    amount: number;
    expense_date?: string;
  }): Promise<TripExpense> {
    return this.request<TripExpense>("/budget/expenses", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  public static async deleteExpense(expenseId: string): Promise<void> {
    return this.request<void>(`/budget/expenses/${expenseId}`, {
      method: "DELETE",
    });
  }

  // --- Sharing & Cloning ---
  public static async createShareLink(tripId: string): Promise<{ share_token: string; public_url: string }> {
    return this.request<{ share_token: string; public_url: string }>(`/trips/${tripId}/share`, {
      method: "POST",
    });
  }

  public static async revokeShareLink(tripId: string): Promise<{ message: string; is_active: boolean }> {
    return this.request<{ message: string; is_active: boolean }>(`/trips/${tripId}/share`, {
      method: "DELETE",
    });
  }

  public static async getSharedTrip(shareToken: string): Promise<any> {
    return this.request<any>(`/shared/${shareToken}`);
  }

  public static async cloneSharedTrip(shareToken: string): Promise<Trip> {
    return this.request<Trip>(`/shared/${shareToken}/clone`, {
      method: "POST",
    });
  }

  public static async cloneTrip(tripId: string): Promise<Trip> {
    return this.request<Trip>(`/trips/${tripId}/clone`, {
      method: "POST",
    });
  }

  // --- Community ---
  public static async getCommunityPosts(params?: { search?: string; sort_by?: string }): Promise<CommunityPost[]> {
    const query = new URLSearchParams(params as any).toString();
    return this.request<CommunityPost[]>(`/community/posts?${query}`);
  }

  public static async createCommunityPost(data: {
    title: string;
    content: string;
    trip_id?: string;
    image_url?: string;
  }): Promise<CommunityPost> {
    return this.request<CommunityPost>("/community/posts", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  public static async likeCommunityPost(postId: string): Promise<{ likes_count: number }> {
    return this.request<{ likes_count: number }>(`/community/posts/${postId}/like`, {
      method: "POST",
    });
  }

  // --- Admin ---
  public static async getAdminAnalytics(): Promise<AdminAnalytics> {
    return this.request<AdminAnalytics>("/admin/analytics");
  }
}
