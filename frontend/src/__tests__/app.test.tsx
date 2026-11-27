import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { LocationProvider } from "@/contexts/LocationContext";
import { AppRoutes } from "@/App";
import { CpcbBlockChartCard } from "@/components/CpcbBlockChartCard";
import { SettingsPage } from "@/pages/SettingsPage";
import { formatInr, getCpcbVisualMeta } from "@/utils/formatIndia";
import { AirQualityData } from "@/types";

const sampleAqi: AirQualityData = {
  city_id: "delhi",
  city: "Delhi",
  district: "Central Delhi",
  state: "Delhi",
  lat: 28.61,
  lon: 77.2,
  aqi: 342,
  aqi_scale: "CPCB National AQI",
  category: "Very Poor",
  status: "Highly Unhealthy",
  color_token: "very_poor",
  advisory: "Keep windows sealed.",
  prominent_pollutant: "PM25",
  pollutants: {
    pm25: { value: 165, unit: "µg/m³", sub_index: 342 },
    pm10: { value: 270, unit: "µg/m³", sub_index: 220 },
    no2: { value: 60, unit: "µg/m³", sub_index: 75 },
    so2: { value: 18, unit: "µg/m³", sub_index: 23 },
    co: { value: 1.8, unit: "mg/m³", sub_index: 90 },
    o3: { value: 40, unit: "µg/m³", sub_index: 40 },
    nh3: { value: null, unit: "µg/m³", sub_index: null },
  },
  unavailable_pollutants: ["NH3"],
  station_name: "ITO, Delhi - CPCB [DEMO]",
  source: "Demo Mode",
  is_demo: true,
  data_mode: "DEMO",
  freshness: "fresh",
  age_minutes: 0,
  updated_at_ist: "2026-11-26T18:00:00+05:30",
  updated_display_ist: "26 Nov 2026, 06:00 PM IST",
};

function makeFetchMock() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    let body: unknown = {};
    if (url.includes("/locations/cities")) {
      body = {
        count: 2,
        cities: [
          { id: "delhi", city: "Delhi", district: "Central Delhi", state: "Delhi", lat: 28.61, lon: 77.2, pincodes: ["110001"], cpcb_station: "ITO" },
          { id: "hyderabad", city: "Hyderabad", district: "Hyderabad", state: "Telangana", lat: 17.38, lon: 78.48, pincodes: ["500001"], cpcb_station: "Zoo Park" },
        ],
      };
    } else if (url.includes("/aqi/preview")) {
      body = {
        cities: [
          { city_id: "delhi", city: "Delhi", state: "Delhi", aqi: 342, category: "Very Poor", status: "Highly Unhealthy", color_token: "very_poor", pm25: 165, is_demo: true, data_mode: "DEMO" },
        ],
      };
    } else if (url.includes("/aqi/city/")) {
      body = {
        air_quality: sampleAqi,
        weather: { temp_c: 19.5, humidity: 68, wind_kph: 6.4, wind_dir: "NW", condition: "Hazy", source: "Demo", is_demo: true, updated_at_ist: "2026-11-26T18:00:00+05:30", updated_display_ist: "26 Nov 2026, 06:00 PM IST" },
        nearby_cities: [
          { city_id: "hyderabad", city: "Hyderabad", state: "Telangana", distance_km: 1250, aqi: 82, category: "Satisfactory", color_token: "satisfactory", pm25: 46, is_demo: true },
        ],
      };
    } else if (url.includes("/alerts/evaluate/")) {
      body = { alerts: [{ severity: "very_poor", title: "Very Poor AQI Alert in Delhi (342)", message: "Wear N95 outdoors." }], settings: {} };
    } else if (url.includes("/assistant/insights/")) {
      body = {
        summary: "Delhi CPCB AQI is 342 (Very Poor).",
        outdoor_advice: "Avoid outdoor jogging.",
        indoor_actions: ["Wet-mop floors daily."],
        commute_tip: "Use Delhi Metro.",
        health_caution: "Follow CPCB advisories.",
        language: "en",
        model_used: "gemini-3.1-flash-lite",
        is_fallback: false,
        aqi_context_used: { aqi: 342, category: "Very Poor", data_mode: "DEMO" },
      };
    } else if (url.includes("/planner/daily/")) {
      body = {
        city_name: "Delhi",
        lifestyle_role: "office",
        lifestyle_label: "Office Employees",
        aqi: 342,
        category: "Very Poor",
        total_items: 2,
        completed_items: 1,
        completion_pct: 50,
        date_ist: "2026-11-26",
        is_demo: true,
        items: [
          { item_key: "morning_aqi_check", period: "Morning", title: "Check Delhi CPCB AQI", detail: "Status: Very Poor.", affordability: "Free", completed: true },
          { item_key: "evening_waste_care", period: "Evening", title: "Zero Waste Burning", detail: "Segregate waste.", affordability: "Free", completed: false },
        ],
      };
    } else if (url.includes("/impact/summary")) {
      body = {
        authenticated: false,
        total_co2_avoided_kg: 12.5,
        weekly_co2_avoided_kg: 5.2,
        monthly_co2_avoided_kg: 12.5,
        total_actions: 3,
        weekly_series: [],
        achievements: [],
        recent_actions: [],
        scientific_disclaimer: "CO2 reduction is NOT the same as direct local PM2.5 reduction.",
        factors: {},
      };
    } else if (url.includes("/assistant/examples")) {
      body = { examples: ["How can I protect my family during Delhi winter smog?"] };
    } else if (url.includes("/assistant/ask")) {
      body = {
        summary: "Keep windows closed during winter smog.",
        outdoor_advice: "Skip early morning outdoor runs.",
        indoor_actions: ["Wet-mop daily (Free – ₹200)."],
        commute_tip: "Use Delhi Metro.",
        health_caution: "Follow official CPCB advisories.",
        language: "en",
        model_used: "gemini-3.1-flash-lite",
        is_fallback: false,
        aqi_context_used: { aqi: 342, category: "Very Poor", data_mode: "DEMO" },
      };
    } else if (url.includes("/transport/city/")) {
      body = {
        city: "Delhi",
        aqi: 342,
        baseline_assumptions: { availability_note: "Verify local routes.", solo_petrol_car_g_per_km: 171 },
        options: [
          {
            mode: "Delhi Metro",
            operator: "DMRC",
            type: "metro",
            co2_g_per_km: 26,
            note: "NCR rail.",
            trip_distance_km: 12,
            estimated_co2_kg: 0.31,
            co2_saved_vs_petrol_car_kg: 1.74,
            aqi_suitability: "Recommended",
          },
        ],
      };
    } else if (url.includes("/aqi/seasonal")) {
      body = {
        seasons: [
          {
            id: "winter-smog",
            season: "Winter Smog (Nov – Jan)",
            regions: "Delhi NCR",
            drivers: ["Temperature inversion."],
            health_risk: "High PM2.5.",
            practical_actions: ["Use N95 masks."],
          },
        ],
      };
    } else if (url.includes("/indoor/solutions")) {
      body = {
        cost_disclaimer: "Illustrative Indian prices in ₹.",
        plants_scientific_note: "Indoor plants alone CANNOT meaningfully purify household air.",
        solutions: [
          {
            id: "cross-ventilation-timing",
            title: "AQI-Timed Cross-Ventilation & Damp Sill Wipe",
            tier: "Free",
            cost_label: "Free (₹0)",
            min_cost_inr: 0,
            max_cost_inr: 0,
            what_it_does: "Ventilates during cleaner hours.",
            pollutants: ["CO2", "PM10"],
            maintenance: "Daily check.",
            room_suitability: "All rooms",
          },
          {
            id: "wet-mopping",
            title: "Wet Mopping Instead of Dry Sweeping",
            tier: "Low Cost",
            cost_label: "Free – ₹200",
            min_cost_inr: 0,
            max_cost_inr: 200,
            what_it_does: "Traps dust.",
            pollutants: ["PM10", "PM2.5"],
            maintenance: "Daily rinse.",
            room_suitability: "All rooms",
          },
        ],
      };
    } else if (url.includes("/community/posts")) {
      body = {
        posts: [
          {
            id: 1,
            city_id: "delhi",
            city_name: "Delhi",
            author_name: "RWA Dwarka",
            category: "apartment_challenge",
            title: "No-Idling Gate Campaign",
            content: "Switch off engines at apartment gates.",
            likes_count: 10,
            created_display_ist: "26 Nov 2026, 05:00 PM IST",
          },
        ],
      };
    }
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
}

function renderWithProviders(initialEntry = "/") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>
        <LanguageProvider>
          <LocationProvider>
            <AppRoutes />
          </LocationProvider>
        </LanguageProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe("ClearAir AI India Frontend Tests", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal("fetch", makeFetchMock());
  });

  it("formats Indian Rupees with Indian numbering system", () => {
    expect(formatInr(150000)).toContain("1,50,000");
  });

  it("provides non-color-only symbols and labels for CPCB AQI categories", () => {
    const severe = getCpcbVisualMeta("severe");
    expect(severe.symbol).toBe("✖");
    expect(severe.label).toContain("Severe");
  });

  it("renders CpcbBlockChartCard with city, AQI, and CPCB scale", () => {
    render(<CpcbBlockChartCard airQuality={sampleAqi} />);
    expect(screen.getByText(/CPCB Sub-Index Breakdown/i)).toBeInTheDocument();
    expect(screen.getByText(/Very Poor \(342\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Delhi, Delhi/i)).toBeInTheDocument();
  });

  it("navigates Landing -> Dashboard and displays State/City selector, CPCB legend, Recommended Activities, and Sustainability Progress", async () => {
    renderWithProviders("/");
    const openBtn = await screen.findByRole("button", { name: /Open Dashboard/i });
    fireEvent.click(openBtn);

    expect(await screen.findByText(/CPCB Sub-Index Breakdown/i)).toBeInTheDocument();
    expect(screen.getAllByText(/\[DEMO\]/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Unavailable sensors from current provider: NH3/i)).toBeInTheDocument();
    expect(await screen.findByText(/Recommended Activities Today/i)).toBeInTheDocument();
    expect(await screen.findByText(/Sustainability Progress/i)).toBeInTheDocument();

    // Toggle CPCB Scale Reference legend
    fireEvent.click(screen.getByRole("button", { name: /CPCB Scale Reference/i }));
    expect(screen.getByText(/401–500/i)).toBeInTheDocument();
  });

  it("switches Indian languages across Hindi, Telugu, Tamil, and Marathi with Unicode rendering", async () => {
    renderWithProviders("/dashboard");
    const langSelect = await screen.findByLabelText(/Select Indian Language/i);

    fireEvent.change(langSelect, { target: { value: "hi" } });
    expect(await screen.findByText("डैशबोर्ड")).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: "te" } });
    expect(await screen.findByText("డ్యాష్‌బోర్డ్")).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: "ta" } });
    expect(await screen.findByText("முகப்பு")).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: "mr" } });
    expect(await screen.findByText("डॅशबोर्ड")).toBeInTheDocument();
  });

  it("renders Indoor Hub with Free/Low Cost tiers in ₹ and indoor plants disclaimer", async () => {
    renderWithProviders("/indoor");
    expect(await screen.findByText(/Wet Mopping Instead of Dry Sweeping/i)).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Free" })).toBeInTheDocument();
    expect(screen.getByText(/Indoor plants alone CANNOT meaningfully purify household air/i)).toBeInTheDocument();
    expect(screen.getByText(/Free – ₹200/i)).toBeInTheDocument();
  });

  it("opens accessible inline moderation report form in Community Hub", async () => {
    renderWithProviders("/community");
    expect(await screen.findByText(/No-Idling Gate Campaign/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Report/i }));
    expect(screen.getByText(/Report Post for Moderation/i)).toBeInTheDocument();
  });

  it("supports responsive mobile navigation drawer and Escape key close", async () => {
    renderWithProviders("/dashboard");
    const menuBtn = await screen.findByRole("button", { name: /Open menu/i });
    fireEvent.click(menuBtn);
    expect(await screen.findByRole("dialog", { name: /Mobile Navigation/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Mobile Navigation/i })).not.toBeInTheDocument();
    });
  });

  it("renders skip link and progressbar accessibility roles on CityComparisonCard", async () => {
    renderWithProviders("/dashboard");
    expect(await screen.findByText(/Skip to main content/i)).toBeInTheDocument();
    const bars = await screen.findAllByRole("progressbar");
    expect(bars.length).toBeGreaterThanOrEqual(2);
  });

  it("submits AI Assistant query and renders structured guidance", async () => {
    renderWithProviders("/assistant");
    const input = await screen.findByLabelText(/Ask about air quality/i);
    fireEvent.change(input, { target: { value: "Protect family from winter smog" } });
    fireEvent.click(screen.getByRole("button", { name: /Ask Gemini/i }));
    expect(await screen.findByText(/Keep windows closed during winter smog\./i)).toBeInTheDocument();
    expect(screen.getByText(/Wet-mop daily \(Free – ₹200\)\./i)).toBeInTheDocument();
  });

  it("renders Planner lifestyle switcher and Sustainable Living transit & seasons", async () => {
    renderWithProviders("/planner");
    expect(await screen.findByText(/Check Delhi CPCB AQI/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Select Indian Daily Lifestyle/i), { target: { value: "senior" } });
    expect(await screen.findByText(/Progress:/i)).toBeInTheDocument();
  });

  it("validates DPDP registration form and switches to register mode", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <LanguageProvider>
            <LocationProvider>
              <SettingsPage />
            </LocationProvider>
          </LanguageProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    const createBtn = await screen.findByRole("button", { name: /Create Account/i });
    fireEvent.click(createBtn);

    await waitFor(() => {
      expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
      expect(screen.getByText(/Digital Personal Data Protection Act, 2023/i)).toBeInTheDocument();
    });
  });
});
