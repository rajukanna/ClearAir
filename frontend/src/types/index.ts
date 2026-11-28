export type SupportedLanguageCode =
  | "en"
  | "hi"
  | "te"
  | "ta"
  | "kn"
  | "ml"
  | "mr"
  | "bn"
  | "gu"
  | "pa";

export interface CityOption {
  id: string;
  city: string;
  district: string;
  state: string;
  lat: number;
  lon: number;
  pincodes: string[];
  cpcb_station: string;
}

export interface PollutantReading {
  value: number | null;
  unit: string;
  sub_index: number | null;
}

export interface AirQualityData {
  city_id: string;
  city: string;
  district: string;
  state: string;
  lat: number;
  lon: number;
  aqi: number | null;
  aqi_scale: string;
  category: string;
  status: string;
  color_token: string;
  advisory: string;
  prominent_pollutant: string | null;
  pollutants: {
    pm25: PollutantReading;
    pm10: PollutantReading;
    no2: PollutantReading;
    so2: PollutantReading;
    co: PollutantReading;
    o3: PollutantReading;
    nh3: PollutantReading;
  };
  unavailable_pollutants: string[];
  station_name: string;
  source: string;
  is_demo: boolean;
  data_mode: "LIVE" | "DEMO";
  freshness: "fresh" | "recent" | "stale";
  age_minutes: number;
  updated_at_ist: string;
  updated_display_ist: string;
}

export interface WeatherData {
  temp_c: number;
  humidity: number;
  wind_kph: number;
  wind_dir: string;
  condition: string;
  source: string;
  is_demo: boolean;
  updated_at_ist: string;
  updated_display_ist: string;
}

export interface NearbyCityAqi {
  city_id: string;
  city: string;
  state: string;
  distance_km: number;
  aqi: number | null;
  category: string;
  color_token: string;
  pm25: number | null;
  is_demo: boolean;
}

export interface CityPreviewItem {
  city_id: string;
  city: string;
  state: string;
  aqi: number | null;
  category: string;
  status: string;
  color_token: string;
  pm25: number | null;
  is_demo: boolean;
  data_mode: "LIVE" | "DEMO";
}

export interface UserPreferences {
  city_id: string;
  locality: string;
  household_size: number;
  preferred_language: SupportedLanguageCode;
  commute_method: string;
  work_schedule: string;
  lifestyle_mode: "indoor" | "outdoor" | "mixed";
  lifestyle_role: "office" | "school" | "college" | "wfh" | "senior" | "homemaker" | "outdoor_worker";
  monthly_budget_inr: number;
  sustainability_goals: string;
  priority: "affordability" | "convenience" | "impact";
}

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  consent_dpdp: boolean;
  created_at_ist: string;
  preferences: UserPreferences;
}

export interface SavedLocation {
  id: number;
  city_id: string;
  city_name: string;
  state: string;
  label: string;
  pincode: string;
}

export interface AssistantResponse {
  summary: string;
  outdoor_advice: string;
  indoor_actions: string[];
  commute_tip: string;
  health_caution: string;
  language: string;
  model_used: string;
  is_fallback: boolean;
  aqi_context_used: {
    aqi: number | null;
    category: string;
    data_mode: string;
  };
}

export interface RoutineItem {
  item_key: string;
  period: "Morning" | "Afternoon" | "Evening" | "Night";
  title: string;
  detail: string;
  affordability: string;
  completed: boolean;
}

export interface DailyRoutineResponse {
  city_name: string;
  lifestyle_role: string;
  lifestyle_label: string;
  aqi: number | null;
  category: string;
  total_items: number;
  completed_items: number;
  completion_pct: number;
  date_ist: string;
  is_demo: boolean;
  items: RoutineItem[];
}

export interface IndoorSolution {
  id: string;
  title: string;
  tier: "Free" | "Low Cost" | "Moderate Cost" | "Premium";
  cost_label: string;
  min_cost_inr: number;
  max_cost_inr: number;
  what_it_does: string;
  pollutants: string[];
  maintenance: string;
  room_suitability: string;
}

export interface TransportOption {
  mode: string;
  operator: string;
  type: string;
  co2_g_per_km: number;
  note: string;
  trip_distance_km: number;
  estimated_co2_kg: number;
  co2_saved_vs_petrol_car_kg: number;
  aqi_suitability: string;
}

export interface SeasonalInfo {
  id: string;
  season: string;
  regions: string;
  drivers: string[];
  health_risk: string;
  practical_actions: string[];
}

export interface ImpactSummary {
  authenticated: boolean;
  total_co2_avoided_kg: number;
  weekly_co2_avoided_kg: number;
  monthly_co2_avoided_kg: number;
  total_actions: number;
  weekly_series: Array<{ date_ist: string; co2_kg: number }>;
  achievements: Array<{ id: string; title: string; target: string; unlocked: boolean }>;
  recent_actions: Array<{
    id: number;
    action_type: string;
    label: string;
    description: string;
    quantity: number;
    unit: string;
    co2_avoided_kg: number;
    date_ist: string;
  }>;
  scientific_disclaimer: string;
  factors: Record<string, { label: string; unit: string; co2_kg_per_unit: number; assumption: string }>;
}

export interface CommunityPost {
  id: number;
  city_id: string;
  city_name: string;
  author_name: string;
  category: "cleanliness" | "plantation" | "school" | "apartment_challenge" | "awareness";
  title: string;
  content: string;
  likes_count: number;
  created_display_ist: string;
}

export interface PollutionAlert {
  severity: string;
  title: string;
  message: string;
}

export interface AlertSettings {
  aqi_threshold: number;
  pm25_threshold: number;
  notify_poor: boolean;
  notify_very_poor: boolean;
  notify_severe: boolean;
  notify_seasonal: boolean;
  notify_community: boolean;
  browser_notifications_enabled: boolean;
}

export interface SavedChatMessage {
  id: number;
  city_id: string;
  language: string;
  role: string;
  content: string;
  created_display_ist: string;
}
