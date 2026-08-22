export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface City {
  id: string;
  name: string;
  country: string;
  region?: string;
  description?: string;
  image_url?: string;
  cost_index?: number;
  popularity_score?: number;
  created_at: string;
}

export interface Activity {
  id: string;
  city_id: string;
  name: string;
  description?: string;
  category: string;
  image_url?: string;
  duration_minutes?: number;
  estimated_cost: number;
  popularity_score?: number;
  created_at: string;
}

export interface Trip {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  cover_image_url?: string;
  start_date: string;
  end_date: string;
  status: "draft" | "upcoming" | "ongoing" | "completed";
  is_public: boolean;
  stop_count?: number;
  total_budget?: number;
  created_at: string;
  updated_at: string;
}

export interface TripStop {
  id: string;
  trip_id: string;
  city_id: string;
  arrival_date: string;
  departure_date: string;
  order_index: number;
  budget: number;
  notes?: string;
  city?: City;
  itinerary_items?: ItineraryItem[];
  created_at: string;
}

export interface ItineraryItem {
  id: string;
  trip_stop_id: string;
  activity_id?: string;
  item_type: "activity" | "transport" | "hotel" | "meal" | "other";
  title: string;
  description?: string;
  date: string;
  start_time?: string;
  end_time?: string;
  estimated_cost: number;
  notes?: string;
  order_index: number;
  activity?: Activity;
  created_at: string;
  updated_at: string;
}

export interface DayItinerary {
  date: string;
  day_number: number;
  city_name: string;
  items: ItineraryItem[];
  total_cost: number;
}

export interface TripItineraryResponse {
  trip_id: string;
  trip_name: string;
  days: DayItinerary[];
  total_estimated_cost: number;
}

export interface BudgetSummary {
  total: number;
  allocated_budget: number;
  total_itinerary_cost: number;
  total_expenses_cost: number;
  remaining_budget: number;
  is_over_budget: boolean;
  over_budget_amount: number;
  budget_usage_percentage: number;
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  shopping: number;
  other: number;
  average_per_day: number;
  days: number;
  category_percentages: Record<string, number>;
}

export interface TripExpense {
  id: string;
  trip_id: string;
  category: string;
  description?: string;
  amount: number;
  expense_date?: string;
  created_at: string;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  trip_id?: string;
  title: string;
  content: string;
  image_url?: string;
  likes_count: number;
  created_at: string;
  updated_at: string;
  author?: UserProfile;
}

export interface AdminAnalytics {
  total_users: number;
  total_trips: number;
  total_stops: number;
  total_activities_planned: number;
  popular_cities: Array<{ name: string; country: string; score: number }>;
  popular_activities: Array<{ name: string; category: string; score: number }>;
  trip_status_distribution: Record<string, number>;
  monthly_trend: Array<{ month: string; trips: number; users: number }>;
}
