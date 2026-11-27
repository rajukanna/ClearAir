import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Bot,
  CalendarCheck2,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Droplets,
  Info,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Thermometer,
  TrendingUp,
  Wind,
} from "lucide-react";
import { CpcbBlockChartCard } from "@/components/CpcbBlockChartCard";
import { CityComparisonCard } from "@/components/CityComparisonCard";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useDashboardData } from "@/hooks/useDashboardData";
import { formatIndianNumber, getCpcbVisualMeta } from "@/utils/formatIndia";
import { requestBrowserNotificationPermission, sendLocalPollutionNotification } from "@/utils/notifications";

const CPCB_LEGEND = [
  { range: "0–50", category: "Good", status: "Healthy", token: "good" },
  { range: "51–100", category: "Satisfactory", status: "Acceptable", token: "satisfactory" },
  { range: "101–200", category: "Moderate", status: "Caution", token: "moderate" },
  { range: "201–300", category: "Poor", status: "Unhealthy", token: "poor" },
  { range: "301–400", category: "Very Poor", status: "Highly Unhealthy", token: "very_poor" },
  { range: "401–500", category: "Severe", status: "Hazardous", token: "severe" },
];

export function DashboardPage() {
  const { selectedCityId, setSelectedCityId, cities, savedLocations } = useLocationContext();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const {
    airQuality,
    weather,
    nearby,
    alerts,
    insight,
    routine,
    impact,
    loading,
    error,
    reload: loadDashboard,
  } = useDashboardData(selectedCityId, language, user);

  const [selectedState, setSelectedState] = useState<string>("All");
  const [showLegend, setShowLegend] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string | null>(null);

  const uniqueStates = Array.from(new Set(cities.map((c) => c.state))).sort();
  const stateFilteredCities =
    selectedState === "All" ? cities : cities.filter((c) => c.state === selectedState);

  const handleStateChange = (stateName: string) => {
    setSelectedState(stateName);
    if (stateName !== "All") {
      const firstInState = cities.find((c) => c.state === stateName);
      if (firstInState) {
        setSelectedCityId(firstInState.id);
      }
    }
  };

  const handleEnableBrowserAlerts = async () => {
    const perm = await requestBrowserNotificationPermission();
    if (perm === "granted") {
      setNotifStatus("Browser alerts enabled for high-AQI warnings.");
      if (alerts.length > 0) {
        sendLocalPollutionNotification(alerts[0].title, alerts[0].message);
      }
    } else if (perm === "denied") {
      setNotifStatus("Browser notification permission was denied in browser settings.");
    } else {
      setNotifStatus("Browser notifications are not supported in this browser.");
    }
  };

  if (loading && !airQuality) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-full" />
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-5" />
          <Skeleton className="h-72 lg:col-span-7" />
        </div>
      </div>
    );
  }

  if (error || !airQuality || !weather) {
    return (
      <Card className="p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-600 mb-2" />
        <h1 className="text-lg font-bold">Unable to load air quality data</h1>
        <p className="text-sm text-slate-600 mt-1 mb-4">{error}</p>
        <Button onClick={() => loadDashboard(true)}>Retry</Button>
      </Card>
    );
  }

  const meta = getCpcbVisualMeta(airQuality.color_token);
  const pollutantItems = [
    { label: "PM2.5", data: airQuality.pollutants.pm25 },
    { label: "PM10", data: airQuality.pollutants.pm10 },
    { label: "NO2", data: airQuality.pollutants.no2 },
    { label: "SO2", data: airQuality.pollutants.so2 },
    { label: "CO", data: airQuality.pollutants.co },
    { label: "O3", data: airQuality.pollutants.o3 },
    { label: "NH3", data: airQuality.pollutants.nh3 },
  ];

  return (
    <div className="space-y-5">
      {/* Live vs Demo Mode Banner */}
      <div
        role="status"
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-medium ${
          airQuality.is_demo
            ? "border-amber-300 bg-amber-50 text-amber-950"
            : "border-emerald-300 bg-emerald-50 text-emerald-950"
        }`}
      >
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>[{airQuality.data_mode}]</strong>{" "}
            {airQuality.is_demo ? t.demoBanner : t.liveBanner} • Source: {airQuality.source} • Freshness:{" "}
            <span className="uppercase font-semibold">{airQuality.freshness}</span> ({airQuality.updated_display_ist})
          </span>
        </div>
        <button
          type="button"
          onClick={() => loadDashboard(true)}
          className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 font-semibold hover:bg-white"
        >
          <RefreshCw className="h-3 w-3" /> Refresh
        </button>
      </div>

      {/* Manual State -> City Selector + Saved Locations Quick Switcher */}
      <Card className="p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700 flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-forest" /> State &amp; City Selector:
          </span>
          <label htmlFor="manual-state-select" className="sr-only">
            Filter by Indian State or Union Territory
          </label>
          <select
            id="manual-state-select"
            value={selectedState}
            onChange={(e) => handleStateChange(e.target.value)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800"
          >
            <option value="All">All States / UTs</option>
            {uniqueStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <label htmlFor="manual-city-select" className="sr-only">
            Select city in chosen state
          </label>
          <select
            id="manual-city-select"
            value={selectedCityId}
            onChange={(e) => setSelectedCityId(e.target.value)}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900"
          >
            {stateFilteredCities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.city} ({c.district})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowLegend((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          CPCB Scale Reference {showLegend ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </Card>

      {showLegend && (
        <Card className="p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
            India CPCB National Air Quality Index Standards
          </h2>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {CPCB_LEGEND.map((item) => {
              const v = getCpcbVisualMeta(item.token);
              return (
                <div key={item.category} className={`rounded-2xl border p-2.5 text-xs ${v.badgeClass}`}>
                  <div className="font-bold">
                    {v.symbol} {item.range}
                  </div>
                  <div className="font-semibold">{item.category}</div>
                  <div className="text-[11px] opacity-85">{item.status}</div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {savedLocations.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Saved Family Locations:</span>
          {savedLocations.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setSelectedCityId(loc.city_id)}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                selectedCityId === loc.city_id
                  ? "bg-forest text-white border-forest"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {loc.label}: {loc.city_name}
            </button>
          ))}
        </div>
      )}

      {/* Active Pollution Alerts */}
      {alerts.length > 0 && (
        <section aria-label="Pollution Alerts" className="space-y-2">
          {alerts.slice(0, 2).map((al, i) => (
            <div
              key={i}
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-950"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="h-5 w-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-sm font-bold">{al.title}</div>
                  <div className="text-xs text-red-900">{al.message}</div>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={handleEnableBrowserAlerts}>
                <BellRing className="h-3.5 w-3.5" /> Browser Alerts
              </Button>
            </div>
          ))}
          {notifStatus && <p className="text-xs text-slate-600 px-1">{notifStatus}</p>}
        </section>
      )}

      {/* Main Bento Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  {airQuality.city}, {airQuality.state}
                </h1>
                <p className="text-xs text-slate-500">Station: {airQuality.station_name}</p>
              </div>
              <Badge className={meta.badgeClass}>
                <span>{meta.symbol}</span>
                <span>
                  {airQuality.category} ({airQuality.status})
                </span>
              </Badge>
            </div>

            <div className="my-4 flex items-baseline gap-4 rounded-2xl bg-slate-50 p-4 border border-slate-100">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.cpcbIndex}
                </div>
                <div className="text-5xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                  {airQuality.aqi ?? "N/A"}
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{airQuality.advisory}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
                <span>Pollutant</span>
                <span>Concentration</span>
              </div>
              {pollutantItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-sm even:bg-slate-50"
                >
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {item.data.value !== null ? (
                      `${item.data.value} ${item.data.unit}`
                    ) : (
                      <span className="text-xs font-normal text-slate-500">Unavailable</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {airQuality.unavailable_pollutants.length > 0 && (
            <p className="mt-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
              Unavailable sensors from current provider: {airQuality.unavailable_pollutants.join(", ")}.
            </p>
          )}
        </Card>

        <div className="lg:col-span-7 space-y-5">
          <CpcbBlockChartCard airQuality={airQuality} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <CloudSun className="h-4 w-4 text-skyaccent" /> Local Weather (IST)
                </h2>
                <span className="text-[11px] text-slate-500">{weather.is_demo ? "DEMO" : "LIVE"}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-slate-50 p-2.5">
                  <Thermometer className="mx-auto h-4 w-4 text-amber-600 mb-1" />
                  <div className="text-base font-bold tabular-nums">{weather.temp_c}°C</div>
                  <div className="text-[11px] text-slate-500">Temp</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-2.5">
                  <Droplets className="mx-auto h-4 w-4 text-skyaccent mb-1" />
                  <div className="text-base font-bold tabular-nums">{weather.humidity}%</div>
                  <div className="text-[11px] text-slate-500">Humidity</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-2.5">
                  <Wind className="mx-auto h-4 w-4 text-forest mb-1" />
                  <div className="text-base font-bold tabular-nums">{weather.wind_kph}</div>
                  <div className="text-[11px] text-slate-500">km/h {weather.wind_dir}</div>
                </div>
              </div>
              <div className="mt-2.5 text-xs text-slate-600">
                Condition: <strong>{weather.condition}</strong> • Source: {weather.source}
              </div>
            </Card>

            <Card className="p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Bot className="h-4 w-4 text-forest" /> Gemini Daily Insight
                  </h2>
                  {insight && (
                    <span className="text-[10px] rounded-full bg-mint-soft px-2 py-0.5 font-semibold text-forest">
                      {insight.is_fallback ? "Offline Guide" : insight.model_used}
                    </span>
                  )}
                </div>
                {insight ? (
                  <p className="text-xs text-slate-700 leading-relaxed line-clamp-4">
                    {insight.summary} {insight.outdoor_advice}
                  </p>
                ) : (
                  <Skeleton className="h-16 w-full" />
                )}
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => navigate("/assistant")}>
                  Ask AI <ArrowRight className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => navigate("/indoor")}>
                  Indoor Solutions (₹)
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Recommended Activities & Sustainability Progress Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarCheck2 className="h-4 w-4 text-forest" /> Recommended Activities Today
              </h2>
              {routine && (
                <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-forest">
                  {routine.completed_items}/{routine.total_items} done
                </span>
              )}
            </div>
            {routine ? (
              <ul className="space-y-2 text-xs text-slate-700">
                {routine.items.slice(0, 3).map((it) => (
                  <li key={it.item_key} className="rounded-xl bg-slate-50 px-3 py-2 border border-slate-100">
                    <strong className="text-slate-900">{it.period}:</strong> {it.title} — {it.detail}
                  </li>
                ))}
              </ul>
            ) : (
              <Skeleton className="h-28 w-full" />
            )}
          </div>
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={() => navigate("/planner")}>
              Open Full Daily Planner <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-forest" /> Sustainability Progress
              </h2>
              <span className="text-xs text-slate-500">Transparent CO2 Estimates</span>
            </div>
            {impact ? (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl bg-[#C5EE63]/40 p-3">
                  <div className="text-xl font-extrabold text-slate-950 tabular-nums">
                    {formatIndianNumber(impact.weekly_co2_avoided_kg)} kg
                  </div>
                  <div className="text-[11px] text-slate-700">This Week</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <div className="text-xl font-extrabold text-forest tabular-nums">
                    {formatIndianNumber(impact.monthly_co2_avoided_kg)} kg
                  </div>
                  <div className="text-[11px] text-slate-600">This Month</div>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <div className="text-xl font-extrabold text-skyaccent tabular-nums">
                    {impact.total_actions}
                  </div>
                  <div className="text-[11px] text-slate-600">Actions Logged</div>
                </div>
              </div>
            ) : (
              <Skeleton className="h-24 w-full" />
            )}
            <p className="mt-3 text-[11px] text-slate-500">
              Note: CO2 avoided tracks greenhouse gas savings, distinct from local ambient PM2.5/PM10 levels.
            </p>
          </div>
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={() => navigate("/impact")}>
              Log Eco Action <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Nearby Indian Cities Comparison Cards */}
      <section aria-label="Nearby Indian Cities Air Quality">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900">Nearby Indian Cities Comparison</h2>
          <span className="text-xs text-slate-500">Click any city card to switch station</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {nearby.map((city) => (
            <CityComparisonCard key={city.city_id} city={city} onSelect={setSelectedCityId} />
          ))}
        </div>
      </section>
    </div>
  );
}
