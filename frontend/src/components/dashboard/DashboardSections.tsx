import {
  ArrowRight,
  BellRing,
  Bot,
  CalendarCheck2,
  CloudSun,
  Droplets,
  Info,
  RefreshCw,
  ShieldAlert,
  Thermometer,
  TrendingUp,
  Wind,
} from "lucide-react";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
import {
  AirQualityData,
  AssistantResponse,
  DailyRoutineResponse,
  ImpactSummary,
  PollutionAlert,
  WeatherData,
} from "@/types";
import { formatIndianNumber, getCpcbVisualMeta } from "@/utils/formatIndia";

const CPCB_LEGEND = [
  { range: "0–50", category: "Good", status: "Healthy", token: "good" },
  { range: "51–100", category: "Satisfactory", status: "Acceptable", token: "satisfactory" },
  { range: "101–200", category: "Moderate", status: "Caution", token: "moderate" },
  { range: "201–300", category: "Poor", status: "Unhealthy", token: "poor" },
  { range: "301–400", category: "Very Poor", status: "Highly Unhealthy", token: "very_poor" },
  { range: "401–500", category: "Severe", status: "Hazardous", token: "severe" },
];

export function DashboardStatusBanner({
  airQuality,
  demoText,
  liveText,
  onRefresh,
}: {
  airQuality: AirQualityData;
  demoText: string;
  liveText: string;
  onRefresh: () => void;
}) {
  return (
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
          {airQuality.is_demo ? demoText : liveText} • Source: {airQuality.source} • Freshness:{" "}
          <span className="uppercase font-semibold">{airQuality.freshness}</span> ({airQuality.updated_display_ist})
        </span>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1 font-semibold hover:bg-white"
      >
        <RefreshCw className="h-3 w-3" /> Refresh
      </button>
    </div>
  );
}

export function CpcbLegendCard() {
  return (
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
  );
}

export function AlertsBannerList({
  alerts,
  notifStatus,
  onEnableBrowserAlerts,
}: {
  alerts: PollutionAlert[];
  notifStatus: string | null;
  onEnableBrowserAlerts: () => void;
}) {
  if (alerts.length === 0) return null;
  return (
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
          <Button size="sm" variant="outline" onClick={onEnableBrowserAlerts}>
            <BellRing className="h-3.5 w-3.5" /> Browser Alerts
          </Button>
        </div>
      ))}
      {notifStatus && <p className="text-xs text-slate-600 px-1">{notifStatus}</p>}
    </section>
  );
}

export function AqiOverviewCard({
  airQuality,
  cpcbIndexLabel,
}: {
  airQuality: AirQualityData;
  cpcbIndexLabel: string;
}) {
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
              {cpcbIndexLabel}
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
  );
}

export function WeatherAndInsightGrid({
  weather,
  insight,
  onAskAi,
  onOpenIndoor,
}: {
  weather: WeatherData;
  insight: AssistantResponse | null;
  onAskAi: () => void;
  onOpenIndoor: () => void;
}) {
  return (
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
          <Button size="sm" onClick={onAskAi}>
            Ask AI <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="outline" onClick={onOpenIndoor}>
            Indoor Solutions (₹)
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function ActivitiesAndImpactGrid({
  routine,
  impact,
  onOpenPlanner,
  onOpenImpact,
}: {
  routine: DailyRoutineResponse | null;
  impact: ImpactSummary | null;
  onOpenPlanner: () => void;
  onOpenImpact: () => void;
}) {
  return (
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
          <Button size="sm" variant="outline" onClick={onOpenPlanner}>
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
          <Button size="sm" variant="outline" onClick={onOpenImpact}>
            Log Eco Action <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
