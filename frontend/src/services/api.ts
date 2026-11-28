import {
  AirQualityData,
  AlertSettings,
  AssistantResponse,
  CityOption,
  CityPreviewItem,
  CommunityPost,
  DailyRoutineResponse,
  ImpactSummary,
  IndoorSolution,
  NearbyCityAqi,
  PollutionAlert,
  SavedChatMessage,
  SavedLocation,
  SeasonalInfo,
  TransportOption,
  UserPreferences,
  UserProfile,
  WeatherData,
} from "@/types";

const API_BASE = "/api/v1";
const TOKEN_KEY = "clearair_jwt_token";

/** Read the persisted JWT bearer token from browser storage. */
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

/** Persist or clear the JWT bearer token in browser storage. */
export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

/** Perform an authenticated JSON request against the ClearAir FastAPI backend. */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody.detail === "string") {
        message = errBody.detail;
      } else if (Array.isArray(errBody.detail) && errBody.detail[0]?.msg) {
        message = errBody.detail[0].msg;
      }
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const api = {
  // Locations
  getMeta: () => request<{ states_uts: string[] }>("/locations/meta"),
  getCities: (params?: { state?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.state) sp.set("state", params.state);
    if (params?.q) sp.set("q", params.q);
    const qs = sp.toString();
    return request<{ count: number; cities: CityOption[] }>(`/locations/cities${qs ? `?${qs}` : ""}`);
  },
  geolocate: (lat: number, lon: number) =>
    request<{ city_id: string; city: string; state: string; distance_km: number; outside_india_bounds: boolean }>(
      `/locations/geolocate?lat=${lat}&lon=${lon}`
    ),
  getSavedLocations: () => request<SavedLocation[]>("/locations/saved"),
  addSavedLocation: (body: { city_id: string; label: string; pincode?: string }) =>
    request<SavedLocation>("/locations/saved", { method: "POST", body: JSON.stringify(body) }),
  deleteSavedLocation: (id: number) =>
    request<{ deleted: boolean }>(`/locations/saved/${id}`, { method: "DELETE" }),

  // AQI & Weather
  getCityAqi: (cityId: string, refresh = false) =>
    request<{ air_quality: AirQualityData; weather: WeatherData; nearby_cities: NearbyCityAqi[] }>(
      `/aqi/city/${encodeURIComponent(cityId)}?refresh=${refresh}`
    ),
  getLandingPreview: () => request<{ cities: CityPreviewItem[] }>("/aqi/preview"),
  getSeasonalAwareness: () => request<{ seasons: SeasonalInfo[] }>("/aqi/seasonal"),

  // Auth & Privacy
  register: (body: {
    email: string;
    full_name: string;
    password: string;
    consent_dpdp: boolean;
    preferred_city_id: string;
    preferred_language: string;
  }) => request<{ access_token: string; user: UserProfile }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ access_token: string; user: UserProfile }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  getMe: () => request<UserProfile>("/auth/me"),
  updatePreferences: (prefs: UserPreferences) =>
    request<UserProfile>("/auth/preferences", { method: "PUT", body: JSON.stringify(prefs) }),
  exportPrivacyData: () => request<Record<string, unknown>>("/auth/privacy/export"),
  deleteAccount: () => request<{ deleted: boolean; message: string }>("/auth/privacy/account", { method: "DELETE" }),

  // Gemini AI Assistant
  getAssistantExamples: () => request<{ examples: string[] }>("/assistant/examples"),
  askAssistant: (body: {
    message: string;
    city_id: string;
    language: string;
    preferences?: Partial<UserPreferences>;
  }) => request<AssistantResponse>("/assistant/ask", { method: "POST", body: JSON.stringify(body) }),
  getDailyInsight: (cityId: string, language: string) =>
    request<AssistantResponse>(
      `/assistant/insights/${encodeURIComponent(cityId)}?language=${encodeURIComponent(language)}`
    ),
  getAssistantHistory: () => request<{ messages: SavedChatMessage[] }>("/assistant/history"),
  clearAssistantHistory: () => request<{ cleared: boolean }>("/assistant/history", { method: "DELETE" }),

  // Daily Planner
  getDailyRoutine: (cityId: string, lifestyle: string) =>
    request<DailyRoutineResponse>(
      `/planner/daily/${encodeURIComponent(cityId)}?lifestyle=${encodeURIComponent(lifestyle)}`
    ),
  toggleRoutineItem: (body: { item_key: string; period: string; completed: boolean; date_ist?: string }) =>
    request<{ item_key: string; completed: boolean }>("/planner/toggle", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // Indoor & Transport
  getIndoorSolutions: (tier = "all") =>
    request<{
      cost_disclaimer: string;
      plants_scientific_note: string;
      solutions: IndoorSolution[];
    }>(`/indoor/solutions?tier=${encodeURIComponent(tier)}`),
  getCityTransport: (cityId: string, distanceKm: number) =>
    request<{
      city: string;
      aqi: number | null;
      baseline_assumptions: { availability_note: string; solo_petrol_car_g_per_km: number };
      options: TransportOption[];
    }>(`/transport/city/${encodeURIComponent(cityId)}?distance_km=${distanceKm}`),

  // Impact Tracker
  getImpactSummary: () => request<ImpactSummary>("/impact/summary"),
  logImpactAction: (body: { action_type: string; quantity: number; description?: string }) =>
    request<{ id: number; co2_avoided_kg: number }>("/impact/actions", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteImpactAction: (id: number) =>
    request<{ deleted: boolean }>(`/impact/actions/${id}`, { method: "DELETE" }),

  // Community
  getCommunityPosts: (cityId = "all", category = "all") =>
    request<{ posts: CommunityPost[] }>(
      `/community/posts?city_id=${encodeURIComponent(cityId)}&category=${encodeURIComponent(category)}`
    ),
  createCommunityPost: (body: {
    city_id: string;
    category: string;
    title: string;
    content: string;
    author_name?: string;
  }) => request<CommunityPost>("/community/posts", { method: "POST", body: JSON.stringify(body) }),
  likeCommunityPost: (id: number) =>
    request<{ id: number; likes_count: number }>(`/community/posts/${id}/like`, { method: "POST" }),
  reportCommunityPost: (id: number, reason: string) =>
    request<{ reported: boolean; message: string }>(`/community/posts/${id}/report`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),

  // Alerts
  evaluateAlerts: (cityId: string) =>
    request<{ alerts: PollutionAlert[]; settings: AlertSettings }>(`/alerts/evaluate/${encodeURIComponent(cityId)}`),
  getAlertSettings: () => request<AlertSettings>("/alerts/settings"),
  updateAlertSettings: (body: AlertSettings) =>
    request<AlertSettings>("/alerts/settings", { method: "PUT", body: JSON.stringify(body) }),
};
